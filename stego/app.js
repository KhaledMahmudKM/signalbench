// Hidden Data in Audio: a message in the lowest bits of 16-bit samples
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, FULL = 32768, PI = Math.PI;
  var BLUE = "#0a5fb4", RED = "#c8321e", AMBER = "#c98500", GRAY = "#8994a3";
  var pTime = new SB.Plot("time", { title: "A few samples, before and after", xLabel: "Sample", yLabel: "Value (steps)", yUnit: "steps", height: 240, legend: true });
  var pDiff = new SB.Plot("diff", { title: "Change to each sample", xLabel: "Sample", yLabel: "Change (steps)", yUnit: "steps", height: 240 });
  var pFreq = new SB.Plot("freq", { title: "Spectrum", xLabel: "Frequency (kHz)", yLabel: "Level (dB)", xUnit: "kHz", yUnit: "dB", height: 240, legend: true });
  var pBit = new SB.Plot("bit", { title: "How often the lowest bit is 1", xLabel: "Time (s)", yLabel: "Share of ones (%)", xUnit: "s", yUnit: "%", height: 240, legend: true });
  var file = null, note = "", made = {}, now = null, found = null;

  function cover(kind) {              // 16-bit samples
    if (kind === "file") return file;
    if (made[kind]) return made[kind];
    var fs = 16000, n = 3 * fs, y = new Int16Array(n), gauss = SB.signal.gaussian(SB.signal.random(5));
    for (var i = 0; i < n; i++) {
      var t = i / fs, v = 0;
      if (kind === "tone") v = 0.5 * Math.sin(2 * PI * 440 * t);
      else if (kind === "noise") v = 0.12 * gauss();
      else [[0, 262], [0.45, 330], [0.9, 392], [1.8, 523]].forEach(function (k) {       // four notes, with silence between and after
        var u = t - k[0]; if (u < 0 || u > 0.4) return;
        var env = Math.min(1, u / 0.01) * Math.exp(-5 * u) * Math.min(1, (0.4 - u) / 0.05);
        v += 0.4 * env * (Math.sin(2 * PI * k[1] * u) + 0.4 * Math.sin(4 * PI * k[1] * u) + 0.2 * Math.sin(6 * PI * k[1] * u));
      });
      y[i] = Math.round(Math.max(-1, Math.min(0.9999, v)) * 32767);
    }
    return made[kind] = { y: y, fs: fs };
  }
  // the hidden block: "SB", the length in bytes, then the text
  function pack(text) {
    var t = new TextEncoder().encode(text), all = [83, 66, t.length >> 8, t.length & 255], bits = []; t.forEach(function (b) { all.push(b); });
    all.forEach(function (b) { for (var i = 7; i >= 0; i--) bits.push((b >> i) & 1); });
    return bits;
  }
  function hide(y, bits, b, repeat) {
    var out = Int16Array.from(y), at = 0, total = bits.length, mask = (1 << b) - 1;
    for (var i = 0; i < y.length; i++) {
      if (at >= total && !repeat) break;
      var v = 0; for (var j = 0; j < b; j++, at++) v = v * 2 + (repeat || at < total ? bits[at % total] : 0);
      out[i] = (y[i] & ~mask) | v;
    }
    return out;
  }
  function read(y, b) {               // the text, or null if there is no hidden block
    var at = 0, i = 0, j = b; function next() { var v = 0; for (var k = 0; k < 8; k++, at++) { i = Math.floor(at / b); j = b - 1 - at % b; v = v * 2 + (i < y.length ? (y[i] >> j) & 1 : 0); } return v; }
    if (next() !== 83 || next() !== 66) return null;
    var len = next() * 256 + next(), t = []; if ((len + 4) * 8 > y.length * b) return null;
    while (t.length < len) t.push(next());
    return new TextDecoder().decode(new Uint8Array(t));
  }
  var HARM = {
    none: function (y) { return y; },
    volume: function (y) { return y.map(function (v) { return Math.round(v * 0.891); }); },
    noise: function (y) { var g = SB.signal.gaussian(SB.signal.random(8)); return y.map(function (v) { return Math.max(-FULL, Math.min(FULL - 1, Math.round(v + g()))); }); },
    lowpass: function (y, fs) { var o = SB.signal.filter(SB.signal.butter("lp", 4, Math.min(6000, fs * 0.4), 0, fs), Float64Array.from(y)); return Int16Array.from(o, function (v) { return Math.max(-FULL, Math.min(FULL - 1, Math.round(v))); }); },
    eight: function (y) { return y.map(function (v) { return Math.min(FULL - 256, Math.round(v / 256) * 256); }); }
  };
  function db(y, fs) {                // average spectrum, 1024 samples at a time, full-scale sine = 0 dB
    var cols = SB.signal.stft(Float64Array.from(y, function (v) { return v / FULL; }), 1024, Math.min(80, Math.max(4, Math.floor(y.length / 1024)))), f = [], l = [];
    for (var k = 1; k < 512; k++) { var p = 0; cols.forEach(function (c) { p += Math.pow(10, c[k] / 10); }); f.push(k * fs / 1024 / 1000); l.push(Math.max(-140, 10 * Math.log10(p / cols.length + 1e-14))); }
    return { f: f, l: l };
  }
  function share(y, fs) {             // share of ones in the lowest bit, 40 ms at a time
    var n = Math.max(50, Math.round(fs * 0.04)), X = [], Y = [];
    for (var a = 0; a + n <= y.length; a += n) { var s = 0; for (var i = a; i < a + n; i++) s += y[i] & 1; X.push((a + n / 2) / fs); Y.push(s / n * 100); }
    return { x: X, y: Y };
  }

  function update() {
    var kind = $("cover").value, c = cover(kind), b = num("low"), text = $("txt").value;
    if (!c) { [pTime, pDiff, pFreq, pBit].forEach(function (p) { p.draw({ x: [0, 1], y: [0, 1], series: [] }); }); now = null; ui.readout([["Status", "Open an audio file to hide the message in it"]]); SB.math.live("y = 2^b \\left\\lfloor \\frac{x}{2^b} \\right\\rfloor + m"); return ui.warn(note); }
    var bits = pack(text), room = c.y.length * b, repeat = $("fill").checked, fits = bits.length <= room, sent = fits ? hide(c.y, bits, b, repeat) : c.y, got = HARM[$("harm").value](sent, c.fs), back = read(got, b);
    now = { cover: c, sent: sent, got: got };
    var from = Math.min(c.y.length - 41, Math.round(num("start") / 100 * c.y.length)), X = [], A = [], B = [], D = [];
    for (var i = Math.max(0, from); i <= from + 40; i++) { X.push(i); A.push(c.y[i]); B.push(sent[i]); D.push(sent[i] - c.y[i]); }
    var lo = Math.min.apply(null, A.concat(B)), hi = Math.max.apply(null, A.concat(B)), pad = Math.max(2, (hi - lo) * 0.12);
    pTime.draw({ x: [X[0], X[40]], y: [lo - pad, hi + pad], series: [{ type: "line", name: "Before", color: GRAY, x: X, y: A }, { type: "dots", name: "After", color: BLUE, x: X, y: B }] });
    var lim = Math.pow(2, b);
    pDiff.draw({ x: [X[0], X[40]], y: [-lim, lim], series: [{ type: "stem", name: "Change", color: RED, x: X, y: D }] });
    var change = c.y.map(function (v, i) { return sent[i] - v; }), pc = 0, pd = 0; for (i = 0; i < c.y.length; i++) { pc += c.y[i] * c.y[i]; pd += change[i] * change[i]; }
    var s0 = db(c.y, c.fs), s1 = db(change, c.fs);
    pFreq.draw({ x: [0, c.fs / 2000], y: [-140, 0], series: [{ type: "line", name: "Sound", color: BLUE, width: 1.6, x: s0.f, y: s0.l }, { type: "line", name: "Hidden data", color: RED, width: 1.6, x: s1.f, y: s1.l }] });
    var h0 = share(c.y, c.fs), h1 = share(sent, c.fs);
    pBit.draw({ x: [0, c.y.length / c.fs], y: [0, 100], series: [{ type: "line", name: "Before", color: GRAY, x: h0.x, y: h0.y }, { type: "line", name: "After", color: BLUE, x: h1.x, y: h1.y }] });

    var snr = pd ? 10 * Math.log10(pc / pd) : Infinity;
    ui.readout([["Message read back", !fits ? "nothing: too long" : back === text ? "\u201C" + text + "\u201D" : back === null ? "nothing found" : "\u201C" + back.slice(0, 60) + "\u201D"], ["Space needed", bits.length.toLocaleString("en") + " bits"], ["Space available", room.toLocaleString("en") + " bits"], ["Sound against hidden data", isFinite(snr) ? snr.toFixed(1) + " dB" : "no change"], ["Largest change", (lim - 1) + (lim === 2 ? " step" : " steps")]]
      .concat(found !== null ? [["Found in the opened WAV file", found]] : []));
    ui.warn(note || (!fits ? "The message needs more bits than this sound can hold. Use more low bits or a longer sound." : $("harm").value !== "none" && back !== text ? "The message is destroyed. Even a small change to the samples scrambles their lowest bits." : ""));
    SB.math.live("y = 2^{" + b + "} \\left\\lfloor \\frac{x}{2^{" + b + "}} \\right\\rfloor + m, \\quad 0 \\le m \\le " + (lim - 1));
  }

  // ---- files: a WAV made here is 16-bit PCM, so its samples are kept exactly
  function wav(y, fs) {
    var v = new DataView(new ArrayBuffer(44 + y.length * 2)), put = function (o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    put(0, "RIFF"); v.setUint32(4, 36 + y.length * 2, true); put(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, fs, true); v.setUint32(28, fs * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); put(36, "data"); v.setUint32(40, y.length * 2, true);
    for (var i = 0; i < y.length; i++) v.setInt16(44 + i * 2, y[i], true);
    return v;
  }
  function parse(buf) {               // one-channel 16-bit WAV, sample for sample; otherwise null
    var v = new DataView(buf); if (buf.byteLength < 44 || v.getUint32(0) !== 0x52494646 || v.getUint32(8) !== 0x57415645) return null;
    var o = 12, fs = 0, good = false;
    while (o + 8 <= buf.byteLength) {
      var id = v.getUint32(o), n = v.getUint32(o + 4, true);
      if (id === 0x666d7420) { good = v.getUint16(o + 8, true) === 1 && v.getUint16(o + 10, true) === 1 && v.getUint16(o + 22, true) === 16; fs = v.getUint32(o + 12, true); }
      if (id === 0x64617461) { if (!good) return null; var c = Math.floor(Math.min(n, buf.byteLength - o - 8) / 2), y = new Int16Array(c); for (var i = 0; i < c; i++) y[i] = v.getInt16(o + 8 + i * 2, true); return { y: y, fs: fs }; }
      o += 8 + n + (n & 1);
    }
    return null;
  }
  $("save").addEventListener("click", function () {
    if (!now) return;
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([wav(now.got, now.cover.fs)], { type: "audio/wav" })); a.download = "sound-with-message.wav"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  });
  $("reveal").addEventListener("click", function () { $("wavIn").click(); });
  $("wavIn").addEventListener("change", function () {
    var f = this.files[0]; this.value = ""; if (!f) return;
    f.arrayBuffer().then(function (buf) {
      var w = parse(buf), t = null; note = "";
      if (!w) { found = null; note = "Choose a one-channel, 16-bit WAV file, such as one saved here. Other formats do not keep the lowest bits."; return ui.refresh(); }
      for (var b = 1; b <= 8 && t === null; b++) { t = read(w.y, b); if (t !== null) t = "\u201C" + t.slice(0, 200) + "\u201D (" + b + (b === 1 ? " low bit)" : " low bits)"); }
      found = t === null ? "no message" : t; ui.refresh();
    });
  });
  $("open").addEventListener("click", function () { $("file").click(); });
  $("file").addEventListener("change", function () {
    var f = this.files[0]; this.value = ""; if (!f) return;
    SB.audio.open(f, 10).then(function (s) { note = s.cut ? "Only the first 10 seconds are used." : ""; file = { y: Int16Array.from(s.y, function (v) { return Math.round(Math.max(-1, Math.min(0.9999, v)) * 32767); }), fs: s.fs }; $("cover").value = "file"; ui.refresh(); },
      function () { note = "This file could not be read as audio. Try WAV, MP3 or M4A."; ui.refresh(); });
  });
  function float(y, k) { return { y: Float32Array.from(y, function (v) { return Math.max(-1, Math.min(1, v / FULL * k)); }), fs: now.cover.fs }; }
  var players = SB.audio.players({ playIn: function () { return now && float(now.cover.y, 1); }, playOut: function () { return now && float(now.got, 1); },
    playDiff: function () { if (!now) return null; var c = now.cover.y, top = 1, d = Array.from(now.sent, function (v, i) { var e = v - c[i]; top = Math.max(top, Math.abs(e)); return e; }); return float(d, 0.15 * FULL / top); } });
  $("controls").addEventListener("reset", function () { players.stop(); note = ""; found = null; });
  // the Code panel gives an opened file to the Python program
  SB.sound = function () { return $("cover").value !== "file" ? null : file ? { name: "audio.wav", y: file.y, fs: file.fs } : { missing: "Open an audio file above, then press Run." }; };
  ui.init(update);
})();
