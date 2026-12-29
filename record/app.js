// Audio Recorder: microphone or file, in time and frequency. All processing is in the browser.
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, MAX_SEC = 10;
  var pTime = new SB.Plot("time", { title: "Time domain", xLabel: "Time (s)", yLabel: "Amplitude (V)", xUnit: "s", yUnit: "V", height: 260 });
  var pFreq = new SB.Plot("freq", { title: "Frequency domain", xLabel: "Frequency (Hz)", yLabel: "Power (W)", xUnit: "Hz", height: 300 });
  var pSpec = new SB.Plot("spec", { title: "Spectrogram", xLabel: "Time (s)", yLabel: "Frequency (Hz)", xUnit: "s", yUnit: "Hz", height: 320 });
  var stft = null;
  var sound = null;      // { y: Float32Array, fs }
  var rec = null, player = null, problem = "", cache = null;

  function part() {
    if (!sound) return null;
    var n = sound.y.length, a = Math.floor(n * num("from") / 100), b = Math.min(n, a + Math.max(256, Math.round(n * num("len") / 100)));
    if (b - a < 256) a = Math.max(0, b - 256);
    return { a: a, y: sound.y.subarray(a, b) };
  }
  function note(f) {
    if (f < 27 || f > 4500) return "";
    var m = Math.round(69 + 12 * Math.log2(f / 440));
    return " (near " + ["C", "C\u266F", "D", "D\u266F", "E", "F", "F\u266F", "G", "G\u266F", "A", "A\u266F", "B"][m % 12] + (Math.floor(m / 12) - 1) + ")";
  }

  function drawTime(y, fs, offset, end) {
    var x = new Float64Array(y.length), peak = 0;
    for (var i = 0; i < y.length; i++) { x[i] = (offset + i) / fs; peak = Math.max(peak, Math.abs(y[i])); }
    var q = SB.signal.thin(x, y, 1500), lim = SB.Plot.limit(Math.max(peak, 0.01));
    pTime.draw({ x: [offset / fs, end], y: [-lim, lim], series: [{ type: "line", color: "#0a5fb4", width: 1.2, x: q.x, y: q.y, raw: function () { return { x: x, y: y }; } }] });
    return peak;
  }

  function update() {
    var unit = $("unit").value, top = num("fmax"), p = part();
    var label = { power: "Power (W)", amp: "Amplitude (V)", db: "Level (dB)" }[unit], yu = { power: "W", amp: "V", db: "dB" }[unit];
    if (rec) return;
    if (!p) {
      pTime.draw({ x: [0, num("dur")], y: [-1, 1], series: [] });
      pFreq.draw({ x: [0, top], y: unit === "db" ? [-120, 0] : [0, 1], yLabel: label, series: [] });
      pSpec.draw({ x: [0, num("dur")], y: [0, top], series: [] });
      ui.readout([["Status", "Press Record, or open an audio file"]]);
      return ui.warn(problem);
    }
    var fs = sound.fs, peak = drawTime(p.y, fs, p.a, (p.a + p.y.length) / fs);

    // the spectrum only changes with the chosen part, so keep it while other settings move
    if (!cache || cache.y !== sound.y || cache.a !== p.a || cache.n !== p.y.length) {
      var m = 1024; while (m < p.y.length) m *= 2;
      cache = { y: sound.y, a: p.a, n: p.y.length, sp: SB.signal.spectrum(p.y, fs, { window: "hann", pad: m }) };
    }
    var sp = cache.sp, K = Math.min(sp.f.length, Math.ceil(top / sp.df) + 2), f = sp.f.subarray(0, K), loud = 1;
    for (var i = Math.ceil(20 / sp.df); i < sp.f.length; i++) if (sp.amp[i] > sp.amp[loud]) loud = i;
    var y = unit === "db" ? sp.amp.subarray(0, K).map(function (v) { return Math.max(-120, 20 * Math.log10(v + 1e-12)); }) : sp[unit].subarray(0, K);
    var q = SB.signal.thin(f, y, 1500), max = y.reduce(function (a, b) { return Math.max(a, b); }, unit === "db" ? -120 : 0);
    pFreq.draw({ x: [0, top], y: unit === "db" ? [-120, 0] : [0, max > 0 ? SB.Plot.limit(max * 1000) / 1000 : 1], yLabel: label, yUnit: yu, snap: unit === "db" ? null : "peak",
      series: [{ type: "line", color: "#c8321e", width: 1.2, x: q.x, y: q.y, raw: function () { return { x: f, y: y }; } }] });

    drawSpectrogram(p, fs, top);

    ui.readout([["Strongest frequency", peak < 1e-4 ? "silence" : sp.f[loud].toFixed(1) + " Hz" + note(sp.f[loud])], ["Peak level", fmt(peak)], ["Part shown", fmt(p.y.length / fs) + " s"], ["Sampling rate", fs + " Hz"]]);
    ui.warn(problem || (peak >= 0.999 ? "The sound is clipped: it was too loud for the microphone. Move back or lower the input level, or the spectrum will show extra harmonics." :
      peak < 1e-4 ? "The recording is silent. Check that the right microphone is selected and not muted." : ""));
  }

  // Level against time and frequency. Each column is the spectrum of one short piece.
  function drawSpectrogram(p, fs, top) {
    var size = +$("win").value, range = num("range"), T0 = p.a / fs, T1 = (p.a + p.y.length) / fs;
    if (!stft || stft.y !== sound.y || stft.a !== p.a || stft.n !== p.y.length || stft.size !== size) {
      var cols = SB.signal.stft(p.y, size, Math.min(480, Math.max(60, Math.round(p.y.length / size * 8)))), max = -200;
      cols.forEach(function (c) { for (var i = 1; i < c.length; i++) if (c[i] > max) max = c[i]; });
      stft = { y: sound.y, a: p.a, n: p.y.length, size: size, cols: cols, max: max };
    }
    var cols = stft.cols, df = fs / size, K = Math.min(size / 2, Math.ceil(top / df)), H = Math.min(K, 400), W = cols.length;
    var hi = Math.max(-100, Math.ceil(stft.max)), lo = hi - range, im = document.createElement("canvas"); im.width = W; im.height = H;
    var g = im.getContext("2d"), px = g.createImageData(W, H), lut = []; for (var i = 0; i < 256; i++) lut.push(SB.Plot.heatRGB(i / 255));
    for (var r = 0; r < H; r++) {
      var a = Math.floor(r * K / H), b = Math.max(a + 1, Math.floor((r + 1) * K / H));
      for (var c = 0; c < W; c++) {
        var v = -300; for (var k = a; k < b; k++) if (cols[c][k] > v) v = cols[c][k];
        var rgb = lut[Math.max(0, Math.min(255, Math.round((v - lo) / range * 255)))], o = ((H - 1 - r) * W + c) * 4;
        px.data[o] = rgb[0]; px.data[o + 1] = rgb[1]; px.data[o + 2] = rgb[2]; px.data[o + 3] = 255;
      }
    }
    g.putImageData(px, 0, 0);
    pSpec.draw({ x: [T0, T1], y: [0, K * df], series: [], heat: { image: im, x0: T0, x1: T1, y0: 0, y1: K * df, lo: lo, hi: hi, unit: "dB",
      at: function (t, f) { return cols[Math.max(0, Math.min(W - 1, Math.floor((t - T0) / (T1 - T0) * W)))][Math.max(0, Math.min(K - 1, Math.round(f / df)))]; },
      csv: function () {
        var head = ['"Frequency (Hz) / Time (s)"']; for (var c = 0; c < W; c++) head.push((T0 + (c + 0.5) / W * (T1 - T0)).toFixed(4));
        var out = [head.join(",")]; for (var k = 0; k < K; k++) out.push([(k * df).toFixed(2)].concat(cols.map(function (q) { return q[k].toFixed(1); })).join(","));
        return out.join("\n");
      } } });
  }

  function loaded(y, fs) { sound = { y: y, fs: fs }; $("from").value = 0; $("len").value = 100; $("play").disabled = $("wav").disabled = false; ui.refresh(); }

  // ---- recording: collect raw samples, not a compressed file
  var WORKLET = "registerProcessor('tap',class extends AudioWorkletProcessor{process(i){if(i[0][0])this.port.postMessage(i[0][0].slice());return true}})";
  function tap(ctx, src, onData) {
    function old() { var n = ctx.createScriptProcessor(4096, 1, 1); n.onaudioprocess = function (e) { onData(e.inputBuffer.getChannelData(0).slice()); }; return n; }
    var ready = ctx.audioWorklet ? (function () {
      var url = URL.createObjectURL(new Blob([WORKLET], { type: "text/javascript" }));
      return ctx.audioWorklet.addModule(url).then(function () { var n = new AudioWorkletNode(ctx, "tap"); n.port.onmessage = function (e) { onData(e.data); }; return n; }).catch(old);
    })() : Promise.resolve(old());
    return ready.then(function (n) { var mute = ctx.createGain(); mute.gain.value = 0; src.connect(n); n.connect(mute); mute.connect(ctx.destination); return n; });
  }

  function record() {
    if (rec) return finish();
    stopPlay(); problem = "";
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { problem = "This browser only allows the microphone on a secure (https) page. You can still open an audio file."; return update(); }
    var ctx = SB.audio.context(), me = rec = { chunks: [], n: 0, need: Math.round(num("dur") * ctx.sampleRate), fs: ctx.sampleRate, drawn: 0 };
    $("rec").textContent = "Waiting for microphone";
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (stream) {
      me.stream = stream;
      if (rec !== me) return close(me);
      me.src = ctx.createMediaStreamSource(stream);
      return tap(ctx, me.src, function (block) {
        if (rec !== me) return;
        me.chunks.push(block); me.n += block.length;
        if (me.n - me.drawn > me.fs / 8) {
          me.drawn = me.n; drawTime(join(me), me.fs, 0, me.need / me.fs);
          ui.readout([["Recording", (me.n / me.fs).toFixed(1) + " s of " + fmt(me.need / me.fs) + " s"]]);
        }
        if (me.n >= me.need) finish();
      }).then(function (n) { me.node = n; if (rec !== me) return close(me); $("rec").textContent = "Stop"; $("rec").classList.add("on"); });
    }).catch(function (e) {
      if (rec === me) rec = null;
      close(me); idle();
      problem = e.name === "NotAllowedError" ? "Microphone access was blocked. Allow it from the icon in the address bar, or open an audio file." :
        e.name === "NotFoundError" ? "No microphone was found. You can open an audio file instead." : "The microphone could not be started (" + e.name + ").";
      update();
    });
  }
  function join(r) { var y = new Float32Array(Math.min(r.n, r.need)), k = 0; r.chunks.forEach(function (c) { if (k < y.length) { y.set(c.subarray(0, y.length - k), k); k += c.length; } }); return y; }
  function close(r) { if (r.src) r.src.disconnect(); if (r.node) { r.node.disconnect(); if (r.node.port) r.node.port.onmessage = null; } if (r.stream) r.stream.getTracks().forEach(function (t) { t.stop(); }); }
  function idle() { $("rec").textContent = "Record"; $("rec").classList.remove("on"); }
  function finish() { var r = rec; rec = null; close(r); idle(); if (r.n > 512) loaded(join(r), r.fs); else update(); }

  // ---- play, save, open
  function stopPlay() { if (player) { var p = player; player = null; p.onended = null; p.stop(); } $("play").textContent = "Play"; $("play").classList.remove("on"); }
  $("play").addEventListener("click", function () {
    if (player) return stopPlay();
    var p = part(), ctx = SB.audio.context(), b = ctx.createBuffer(1, p.y.length, sound.fs);
    b.copyToChannel(p.y, 0); player = ctx.createBufferSource(); player.buffer = b; player.connect(ctx.destination); player.onended = stopPlay; player.start();
    this.textContent = "Stop"; this.classList.add("on");
  });
  $("wav").addEventListener("click", function () {
    var y = part().y, v = new DataView(new ArrayBuffer(44 + 2 * y.length)), o = 0;
    function s(t) { for (var i = 0; i < t.length; i++) v.setUint8(o++, t.charCodeAt(i)); }
    function u32(n) { v.setUint32(o, n, true); o += 4; } function u16(n) { v.setUint16(o, n, true); o += 2; }
    s("RIFF"); u32(36 + 2 * y.length); s("WAVEfmt "); u32(16); u16(1); u16(1); u32(sound.fs); u32(2 * sound.fs); u16(2); u16(16); s("data"); u32(2 * y.length);
    for (var i = 0; i < y.length; i++) { v.setInt16(o, Math.max(-1, Math.min(1, y[i])) * 32767, true); o += 2; }
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([v], { type: "audio/wav" })); a.download = "recording.wav"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  });
  $("open").addEventListener("click", function () { $("file").click(); });
  $("file").addEventListener("change", function (e) {
    e.stopPropagation();
    var f = this.files[0]; this.value = ""; if (!f) return;
    if (rec) finish(); stopPlay(); problem = "";
    f.arrayBuffer().then(function (b) { return SB.audio.context().decodeAudioData(b); }).then(function (b) {
      var n = Math.min(b.length, MAX_SEC * b.sampleRate), y = new Float32Array(n);
      for (var c = 0; c < b.numberOfChannels; c++) { var d = b.getChannelData(c); for (var i = 0; i < n; i++) y[i] += d[i] / b.numberOfChannels; }
      if (b.length > n) problem = "Only the first " + MAX_SEC + " seconds of the file are used.";
      loaded(y, b.sampleRate);
    }).catch(function () { problem = "This file could not be read as audio."; update(); });
  });
  $("rec").addEventListener("click", record);

  // the Code panel gives this to the Python program as a file
  SB.sound = function () { return sound ? { name: "recording.wav", y: part().y, fs: sound.fs } : { missing: "Record a sound or open an audio file above, then press Run." }; };
  ui.init(update);
})();
