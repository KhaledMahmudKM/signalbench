// Sampling and Quantization: from a smooth wave to bits and back. Full scale is -1 V to +1 V.
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, PI = Math.PI, OUT = 48000;
  var BLUE = "#0a5fb4", RED = "#c8321e", GRAY = "#767676";
  var pTime = new SB.Plot("time", { title: "Signal, samples and output", xLabel: "Time (ms)", yLabel: "Amplitude (V)", xUnit: "ms", yUnit: "V", height: 300, legend: true });
  var pErr = new SB.Plot("err", { title: "Quantization error at each sample", xLabel: "Time (ms)", yLabel: "Error (V)", xUnit: "ms", yUnit: "V", height: 180 });
  var pFreq = new SB.Plot("freq", { title: "Spectrum of the digital signal", xLabel: "Frequency (Hz)", yLabel: "Level (dB)", xUnit: "Hz", yUnit: "dB", height: 250 });

  function settings() {
    var f = num("f"), A = num("amp") / 100, fs = num("fs") * 1000, b = num("bits"), L = Math.pow(2, b), D = 2 / L, two = ui.radio("src") === "two";
    function x(t) { return two ? A / 2 * (Math.sin(2 * PI * f * t) + Math.sin(3 * PI * f * t)) : A * Math.sin(2 * PI * f * t); }
    function code(v) { return Math.max(0, Math.min(L - 1, Math.floor((v + 1) / D + 1e-9))); }
    return { f: f, A: A, fs: fs, b: b, L: L, D: D, two: two, x: x, code: code, q: function (v) { return -1 + D * (code(v) + 0.5); } };
  }
  // Smooth output: every sample becomes a sinc pulse (32 on each side, faded at the ends)
  function smooth(s) {
    var memo = {};
    function sample(n) { return n in memo ? memo[n] : memo[n] = s.q(s.x(n / s.fs)); }
    return function (t) {
      var u = t * s.fs, m = Math.floor(u), y = 0;
      if (Math.abs(u - m) < 1e-9) return sample(m);
      for (var k = m - 31; k <= m + 32; k++) { var d = u - k; y += sample(k) * Math.sin(PI * d) / (PI * d) * (0.5 + 0.5 * Math.cos(PI * d / 33)); }
      return y;
    };
  }
  function output(s) { var sm = smooth(s); return $("out").value === "smooth" ? sm : function (t) { return s.q(s.x(Math.floor(t * s.fs + 1e-9) / s.fs)); }; }

  function update() {
    var s = settings(), span = num("span") / 1000, n = Math.floor(span * s.fs + 1e-9), i, sm = $("out").value === "smooth";
    var fine = Math.min(6000, Math.max(1200, Math.ceil(span * s.f * 60))), c = SB.signal.sample(s.x, fine + 1, span / fine);
    var ms = function (t) { return t * 1000; }, st = [], sy = [], ex = [], ey = [], ox = [], oy = [], codes = [];
    for (i = 0; i <= n; i++) {
      var t = i / s.fs, v = s.x(t), q = s.q(v), end = Math.min(span, (i + 1) / s.fs);
      st.push(ms(t)); sy.push(v); ex.push(ms(t)); ey.push(q - v); ox.push(ms(t), ms(end)); oy.push(q, q);
      codes.push(("000000000000000" + s.code(v).toString(2)).slice(-s.b));
    }
    if (sm) { var o = SB.signal.sample(smooth(s), fine + 1, span / fine); ox = Array.from(o.t, ms); oy = o.y; }
    pTime.draw({ x: [0, ms(span)], y: [-1.15, 1.35], marks: { step: 1000 / s.fs, text: codes }, series: [
      { type: "line", name: "Output", color: BLUE, x: ox, y: oy },
      { type: "line", name: "Original", color: GRAY, dash: true, width: 1.5, x: Array.from(c.t, ms), y: c.y },
      { type: "dots", name: "Samples", color: RED, x: st, y: sy }] });
    pErr.draw({ x: [0, ms(span)], y: [-0.75 * s.D, 0.75 * s.D], series: [{ type: "stem", color: RED, x: ex, y: ey }] });

    var N = 8192, d = SB.signal.sample(function (t) { return s.q(s.x(t)); }, N, 1 / s.fs), sp = SB.signal.spectrum(d.y, s.fs, { window: "hann" });
    var db = Array.from(sp.amp, function (a) { return Math.max(-120, 20 * Math.log10(a + 1e-12)); }), th = SB.signal.thin(sp.f, db, 1500);
    pFreq.draw({ x: [0, s.fs / 2], y: [-120, 5], series: [{ type: "line", color: BLUE, width: 1.3, x: th.x, y: th.y, raw: function () { return { x: sp.f, y: db }; } }] });

    // measured over one second
    var ps = 0, pe = 0, M = Math.round(s.fs);
    for (i = 0; i < M; i++) { v = s.x(i / s.fs); q = s.q(v); ps += v * v; pe += (q - v) * (q - v); }
    var snr = 10 * Math.log10(ps / pe), theory = 6.02 * s.b + 1.76 + 20 * Math.log10(s.A) - (s.two ? 3.01 : 0);
    function fold(f) { return Math.abs(f - s.fs * Math.round(f / s.fs)); }
    var tones = s.two ? [s.f, 1.5 * s.f] : [s.f], bad = tones.filter(function (f) { return f >= s.fs / 2; });
    ui.readout([["Levels", s.L.toLocaleString("en")], ["Step size", s.D >= 0.01 ? fmt(s.D) + " V" : fmt(s.D * 1000) + " mV"], ["Bit rate", fmt(s.fs * s.b / 1000) + " kbps"],
      ["Signal-to-noise ratio", (ps < 1e-9 * M ? "no signal left" : snr.toFixed(1) + " dB (formula " + theory.toFixed(1) + ")")], ["Tones in the output", ps < 1e-9 * M ? "none" : tones.map(fold).map(function (f) { return fmt(Math.round(f)) + " Hz"; }).join(", ")]]);
    var edge = tones.some(function (f) { return Math.abs(f - s.fs / 2) < 1e-6; });
    ui.warn(edge ? "A tone at exactly half the sampling rate has two samples per cycle, and here they all land on zero, so it is lost." : bad.length ? "Aliasing: " + bad.map(function (f) { return fmt(f) + " Hz comes back as " + fmt(Math.round(fold(f))) + " Hz"; }).join(", ") + ", because the sampling rate is not more than twice the frequency." : "");

    var wave = function (f) { return SB.math.wave(s.two ? s.A / 2 : s.A, f, 0); }, r = function (f) { return wave(f).replace("\\,t", "\\,\\tfrac{n}{" + fmt(s.fs) + "}"); };
    SB.math.live("x[n] = " + r(s.f) + (s.two ? " + " + r(1.5 * s.f) : "") + ", \\quad \\Delta = \\frac{2}{2^{" + s.b + "}}\\ \\text{V}");
    if (players) players.stop();
  }

  var players = null;
  function sound(which) {
    return function () { var s = settings(), fn = which === "in" ? s.x : output(s); return { y: SB.signal.sample(fn, OUT * 1.5, 1 / OUT).y, fs: OUT }; };
  }
  players = SB.audio.players({ playIn: sound("in"), playOut: sound("out") });
  ui.init(update);
})();
