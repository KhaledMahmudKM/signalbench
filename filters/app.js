// Filters: Butterworth filters on a test signal or an audio file
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, PI = Math.PI, SEC = 2;
  var BLUE = "#0a5fb4", RED = "#c8321e", GRAY = "#8a94a1";
  var pResp = new SB.Plot("resp", { title: "Frequency response of the filter", xLabel: "Frequency (Hz)", yLabel: "Gain (dB)", xUnit: "Hz", yUnit: "dB", height: 240, legend: true });
  var pTime = new SB.Plot("time", { title: "Time domain", xLabel: "Time (ms)", yLabel: "Amplitude (V)", xUnit: "ms", yUnit: "V", height: 260, legend: true });
  var pFreq = new SB.Plot("freq", { title: "Spectrum before and after", xLabel: "Frequency (Hz)", yLabel: "Level (dB)", xUnit: "Hz", yUnit: "dB", height: 280, legend: true });
  var file = null, problem = "", cache = {}, players = null;

  function input() {
    var src = $("src").value, f = num("f"), key = src + f;
    if (src === "file") return file || { y: new Float64Array(4096), fs: 48000 };
    if (cache.key === key) return cache;
    var fs = 48000, n = SEC * fs, y = new Float64Array(n), i, k, noise = SB.signal.gaussian(SB.signal.random(3));
    function add(a, freq, cos) { for (var i = 0; i < n; i++) y[i] += a * (cos ? Math.cos : Math.sin)(2 * PI * freq * i / fs); }
    // built from harmonics below 20 kHz, so there is no aliasing
    if (src === "square") for (k = 1; k * f < 20000; k += 2) add(0.5 * 4 / (PI * k), k * f);
    else if (src === "saw") for (k = 1; k * f < 20000; k++) add(-0.5 * 2 / (PI * k), k * f);
    else if (src === "two") { add(0.4, f); add(0.4, Math.min(20000, 10 * f)); }
    else if (src === "hiss") { add(0.4, f); for (i = 0; i < n; i++) y[i] += 0.15 * noise(); }
    else if (src === "hum") { add(0.3, f); add(0.4, 60); }
    else for (i = 0; i < n; i++) y[i] = 0.2 * noise();
    return cache = { key: key, y: y, fs: fs };
  }

  function design(fs) {
    var kind = ui.radio("kind"), n = num("order"), lim = 0.45 * fs, a = Math.min(lim * 0.9, num("fc")), b = Math.min(lim, num("fc2"));
    var band = kind === "bp" || kind === "bs"; if (band && b < a * 1.02) b = a * 1.02;
    return { kind: kind, n: n, a: a, b: b, band: band, sos: SB.signal.butter(kind, n, a, band ? b : 0, fs) };
  }
  function dB(v, lo) { return Math.max(lo, 20 * Math.log10(v + 1e-12)); }
  function hz(v) { return v >= 1000 ? fmt(+(v / 1000).toPrecision(3)) + " kHz" : fmt(+v.toPrecision(3)) + " Hz"; }

  var last = null;
  function update() {
    var x = input(), d = design(x.fs), y = SB.signal.filter(d.sos, x.y), isFile = $("src").value === "file", i;
    last = { x: x, y: y };
    $("fc2Row").hidden = !d.band; $("fcName").textContent = d.band ? "Lower cut-off" : "Cut-off frequency";
    $("fRow").hidden = isFile || $("src").value === "white"; $("startRow").hidden = !isFile;

    var F = [], G = []; for (i = 0; i <= 600; i++) { var e = Math.log10(20) + i / 200; F.push(e); G.push(Math.pow(10, e) < x.fs / 2 ? dB(SB.signal.gain(d.sos, 2 * PI * Math.pow(10, e) / x.fs), -100) : -100); }
    pResp.draw({ x: [Math.log10(20), Math.log10(20000)], y: [-80, 5], logX: true, series: [{ type: "line", name: "Gain", color: BLUE, x: F, y: G }, { type: "line", name: "\u22123 dB", color: "#767676", dash: true, width: 1.5, noTip: true, x: [F[0], F[600]], y: [-3.0103, -3.0103] }] });

    // time: test signals are shown after the filter has settled
    var span = num("span") / 1000, from = isFile ? Math.floor(num("start") / 100 * Math.max(0, x.y.length - span * x.fs)) : Math.round(0.5 * x.fs), m = Math.min(x.y.length - from, Math.ceil(span * x.fs) + 1);
    var T = [], peak = 0; for (i = 0; i < m; i++) { T.push(i / x.fs * 1000 + (isFile ? from / x.fs * 1000 : 0)); peak = Math.max(peak, Math.abs(x.y[from + i]), Math.abs(y[from + i])); }
    var lim = SB.Plot.limit(Math.max(peak, 0.01)), t0 = T[0];
    pTime.draw({ x: [t0, t0 + span * 1000], y: [-lim, lim], series: [{ type: "line", name: "Before", color: GRAY, width: 1.3, x: T, y: Array.prototype.slice.call(x.y, from, from + m) }, { type: "line", name: "After", color: BLUE, x: T, y: Array.prototype.slice.call(y, from, from + m) }] });

    // spectrum of up to 32768 samples
    var N = 32768, a = isFile ? Math.max(0, Math.min(from, x.y.length - N)) : Math.min(24000, Math.max(0, x.y.length - N));
    function spec(v) {
      var s = SB.signal.spectrum(v.slice(a, a + N), x.fs, { window: "hann", pad: N }), f = [], l = [], step = Math.pow(1000, 1 / 700), i = 1;
      for (var e = 20; e < 20000; e *= step) { var best = 0; while (i < s.f.length && s.f[i] < e * step) { if (s.amp[i] > best) best = s.amp[i]; i++; } if (!best && i < s.f.length) best = s.amp[i]; f.push(Math.log10(e * Math.sqrt(step))); l.push(dB(best, -120)); }
      return { f: f, l: l };
    }
    var A = spec(x.y), B = spec(y);
    pFreq.draw({ x: [Math.log10(20), Math.log10(20000)], y: [-120, 5], logX: true, series: [{ type: "line", name: "Before", color: GRAY, width: 1.2, x: A.f, y: A.l }, { type: "line", name: "After", color: BLUE, width: 1.5, x: B.f, y: B.l }] });

    var p = 0, q = 0; for (i = isFile ? 0 : from; i < x.y.length; i++) { p += x.y[i] * x.y[i]; q += y[i] * y[i]; }
    var rows = [["Roll-off", 6 * d.n + " dB per octave, " + 20 * d.n + " per decade"]];
    if (d.band) rows.push(["Center", hz(Math.sqrt(d.a * d.b))], ["Width between \u22123 dB points", hz(d.b - d.a)]);
    if (!$("fRow").hidden) rows.push(["Gain at " + hz(num("f")), dB(SB.signal.gain(d.sos, 2 * PI * num("f") / x.fs), -200).toFixed(1).replace("-0.0", "0.0").replace("-", "\u2212") + " dB"]);
    if (p) rows.push(["Power that gets through", fmt(+(100 * q / p).toPrecision(3)) + "%"]);
    ui.readout(rows);
    ui.warn(problem || (isFile && !file ? "Open an audio file to filter it." : d.band && num("fc2") <= num("fc") ? "The upper cut-off must be higher than the lower one, so it was moved up." : ""));
    var r = d.kind === "lp" ? "\\frac{f}{f_c}" : d.kind === "hp" ? "\\frac{f_c}{f}" : null;
    SB.math.live(r ? "|H(f)| = \\frac{1}{\\sqrt{1 + \\left(" + r + "\\right)^{" + 2 * d.n + "}}}, \\quad f_c = " + fmt(d.a) + "\\ \\text{Hz}" :
      "|H(f)| = \\frac{1}{\\sqrt{1 + u^{" + 2 * d.n + "}}}, \\quad u = " + (d.kind === "bp" ? "\\left|\\frac{f^2 - f_0^2}{f\\,W}\\right|" : "\\left|\\frac{f\\,W}{f^2 - f_0^2}\\right|") + ", \\quad f_0 = " + fmt(+Math.sqrt(d.a * d.b).toPrecision(4)) + "\\ \\text{Hz}, \\ W = " + fmt(+(d.b - d.a).toPrecision(4)) + "\\ \\text{Hz}");
    if (players) players.stop();
  }

  $("open").addEventListener("click", function () { $("file").click(); });
  $("file").addEventListener("change", function (e) {
    e.stopPropagation(); var f = this.files[0]; this.value = ""; if (!f) return;
    SB.audio.open(f, 10).then(function (s) { file = s; problem = s.cut ? "Only the first 10 seconds of the file are used." : ""; $("src").value = "file"; ui.refresh(); })
      .catch(function () { problem = "This file could not be read as audio."; ui.refresh(); problem = ""; });
  });
  players = SB.audio.players({ playIn: function () { return { y: last.x.y, fs: last.x.fs }; }, playOut: function () { return { y: last.y, fs: last.x.fs }; } });
  // the Code panel gives an opened file to the Python program
  SB.sound = function () { return $("src").value !== "file" ? null : file ? { name: "audio.wav", y: file.y, fs: file.fs } : { missing: "Open an audio file above, then press Run." }; };
  ui.init(update);
})();
