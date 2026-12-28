// OFDM: many narrow subcarriers, a cyclic prefix, an echo, and what the receiver gets
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, PI = Math.PI, N = 64, SYMBOLS = 60, TURN = 0.8;
  var BLUE = "#0a5fb4", RED = "#c8321e", AMBER = "#c98500", GRAY = "#8994a3", GREEN = "#00896f";
  var pCon = new SB.Plot("con", { title: "Received symbols, all subcarriers", xLabel: "In-phase (I)", yLabel: "Quadrature (Q)", height: 430, legend: true, square: true });
  var pChan = new SB.Plot("chan", { title: "Channel gain at each subcarrier", xLabel: "Subcarrier", yLabel: "Gain (dB)", yUnit: "dB", height: 430, legend: true });
  var pSub = new SB.Plot("sub", { title: "Eight neighboring subcarriers", xLabel: "Frequency (kHz)", yLabel: "Relative amplitude", xUnit: "kHz", height: 240, legend: true });
  var pTime = new SB.Plot("time", { title: "One OFDM symbol", xLabel: "Time (\u00B5s)", yLabel: "Amplitude (V)", xUnit: "\u00B5s", yUnit: "V", height: 240, legend: true });
  var SIDE = { qpsk: 2, qam16: 4, qam64: 8 };

  function gray(n) { return n ^ (n >> 1); }
  function ones(v) { var c = 0; while (v) { v &= v - 1; c++; } return c; }
  // time samples of one symbol with subcarrier values (re, im), each turned by phase(n)
  function toTime(re, im, phase) {
    var a = new Float64Array(N), b = new Float64Array(N);
    for (var n = 0; n < N; n++) { var p = phase(n), c = Math.cos(p), s = Math.sin(p); a[n] = re[n] * c - im[n] * s; b[n] = -(re[n] * s + im[n] * c); }
    SB.signal.fft(a, b);                                   // the inverse transform, by way of conjugates
    for (n = 0; n < N; n++) b[n] = -b[n];
    return [a, b];
  }

  function update() {
    var m = SIDE[ui.radio("mod")], k = 2 * Math.log2(m), scale = Math.sqrt(2 * (m * m - 1) / 3), df = num("df"), T = 1000 / df;   // T in microseconds
    var cp = num("cp") / 100 * T, tau = num("delay"), g = num("echo") / 100, snr = Math.pow(10, num("snr") / 10), fix = $("fix").checked;
    var rand = SB.signal.random(7), noise = SB.signal.gaussian(rand), sd = Math.sqrt(N / snr / 2), late = Math.max(0, tau - cp);
    var hr = [], hi = []; for (var n = 0; n < N; n++) { var ph = TURN - 2 * PI * n * tau / T; hr.push(1 + g * Math.cos(ph)); hi.push(g * Math.sin(ph)); }
    function level(v) { return Math.max(0, Math.min(m - 1, Math.round((v * scale + m - 1) / 2))); }

    var prev = null, errors = 0, ok = [[], []], bad = [[], []];
    for (var s = 0; s <= SYMBOLS; s++) {
      var X = { i: [], q: [], re: [], im: [] };
      for (n = 0; n < N; n++) { var i = Math.floor(rand() * m), q = Math.floor(rand() * m); X.i.push(i); X.q.push(q); X.re.push((2 * i - m + 1) / scale); X.im.push((2 * q - m + 1) / scale); }
      if (prev) {
        // direct signal, its echo, and the end of the echo of the symbol before
        var d = toTime(X.re, X.im, function () { return 0; }), e = toTime(X.re, X.im, function (n) { return TURN - 2 * PI * n * tau / T; }),
          o = toTime(prev.re, prev.im, function (n) { return TURN + 2 * PI * n * (cp - tau) / T; }), a = new Float64Array(N), b = new Float64Array(N);
        for (n = 0; n < N; n++) { var w = n * T / N < late ? o : e; a[n] = d[0][n] + g * w[0][n] + sd * noise(); b[n] = d[1][n] + g * w[1][n] + sd * noise(); }
        SB.signal.fft(a, b);
        for (n = 0; n < N; n++) {
          var x = a[n] / N, y = b[n] / N, P = hr[n] * hr[n] + hi[n] * hi[n];
          if (fix) { var u = (x * hr[n] + y * hi[n]) / P; y = (y * hr[n] - x * hi[n]) / P; x = u; }
          var I = level(x), Q = level(y), wrong = ones(gray(I) ^ gray(X.i[n])) + ones(gray(Q) ^ gray(X.q[n])); errors += wrong;
          var t = wrong ? bad : ok; t[0].push(x); t[1].push(y);
        }
      }
      prev = X;
    }

    var R = 2, pts = [[], []], edges = [];
    for (i = 0; i < m; i++) for (q = 0; q < m; q++) { pts[0].push((2 * i - m + 1) / scale); pts[1].push((2 * q - m + 1) / scale); }
    for (i = 1; i < m; i++) { var v = (2 * i - m) / scale; edges.push({ type: "line", color: "#d3d9e1", width: 1, x: [v, v], y: [-R, R] }, { type: "line", color: "#d3d9e1", width: 1, x: [-R, R], y: [v, v] }); }
    pCon.draw({ x: [-R, R], y: [-R, R], noHover: true, series: edges.concat([{ type: "scatter", name: "Received", color: BLUE, alpha: 0.35, r: 1.6, x: ok[0], y: ok[1] },
      { type: "scatter", name: "Read as the wrong symbol", color: RED, alpha: 0.7, r: 1.8, x: bad[0], y: bad[1] }, { type: "scatter", name: "Sent", color: "#1c2530", r: 3, x: pts[0], y: pts[1] }]) });

    var gx = [], gy = [], fx = [], fy = [];
    function gain(n) { var p = TURN - 2 * PI * n * tau / T; return Math.max(-40, 10 * Math.log10(1 + g * g + 2 * g * Math.cos(p) + 1e-9)); }
    for (n = 0; n < N; n++) { gx.push(n); gy.push(gain(n)); }
    for (v = 0; v <= N - 1; v += 0.1) { fx.push(v); fy.push(gain(v)); }
    pChan.draw({ x: [0, N - 1], y: [-30, 10], series: [{ type: "dots", name: "Subcarriers", color: BLUE, x: gx, y: gy }, { type: "line", name: "Channel", color: GRAY, width: 1.2, noTip: true, x: fx, y: fy }] });

    var series = [], sinc = function (u) { return Math.abs(u) < 1e-9 ? 1 : Math.sin(PI * u) / (PI * u); };
    for (n = 0; n < 8; n++) { var sx = [], sy = []; for (v = -1; v <= 8.001; v += 0.02) { sx.push(v * df); sy.push(sinc(v - n)); } series.push({ type: "line", name: n === 3 ? "One subcarrier" : "Its neighbors", noLegend: n !== 3 && n !== 0, noTip: n !== 3, color: n === 3 ? RED : "#7fa9d6", width: n === 3 ? 2.4 : 1.2, x: sx, y: sy }); }
    series.push(series.splice(3, 1)[0]); series.unshift(series.pop());
    pSub.draw({ x: [-df, 8 * df], y: [-0.4, 1.1], series: series.concat([{ type: "scatter", name: "Where the receiver measures", color: "#1c2530", r: 3, noTip: true, x: [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return n * df; }), y: [1, 1, 1, 1, 1, 1, 1, 1] }]) });

    // the last symbol, drawn smoothly; only 12 subcarriers so that the shape can be followed
    function wave(t) { var y = 0; for (var n = 1; n <= 12; n++) y += prev.re[n] * Math.cos(2 * PI * n * t / T) - prev.im[n] * Math.sin(2 * PI * n * t / T); return y / 4; }
    var A = [[], []], C = [[], []], E = [[], []], st = (T + cp) / 700;
    for (v = -cp; v <= T + 1e-9; v += st) { A[0].push(v); A[1].push(wave(v)); if (v <= 0) { C[0].push(v); C[1].push(wave(v)); } }
    C[0].push(0); C[1].push(wave(0));
    for (v = T - cp; v <= T + 1e-9; v += st) { E[0].push(v); E[1].push(wave(v)); }
    var S = [{ type: "line", name: "Symbol", color: BLUE, x: A[0], y: A[1] }];
    if (cp > 0) S.push({ type: "line", name: "Cyclic prefix (copied from the end)", color: AMBER, width: 3, noTip: true, x: C[0], y: C[1] }, { type: "line", name: "copy", noLegend: true, color: AMBER, width: 3, noTip: true, x: E[0], y: E[1] });
    if (g > 0 && tau - cp < T) S.push({ type: "line", name: "Echo of the last symbol ends", dash: true, color: RED, width: 1.6, noTip: true, x: [tau - cp, tau - cp], y: [-3, 3] });
    pTime.draw({ x: [-0.25 * T, T], y: [-2.2, 2.2], series: S });

    var bits = SYMBOLS * N * k, rate = N * k / (T + cp);
    ui.readout([["Useful symbol time", fmt(+T.toPrecision(3)) + " \u00B5s"], ["Cyclic prefix", fmt(+cp.toPrecision(3)) + " \u00B5s"], ["Bandwidth", fmt(+(N * df / 1000).toPrecision(3)) + " MHz"], ["Bit rate", fmt(+rate.toPrecision(3)) + " Mbit/s"],
      ["Bit errors", errors ? fmt(+(errors / bits * 100).toPrecision(2)) + "%" : "none in " + bits.toLocaleString("en")]]);
    ui.warn(g > 0 && late > 0 ? "The echo arrives " + fmt(+tau.toFixed(1)) + " \u00B5s late, but the cyclic prefix is only " + fmt(+cp.toPrecision(3)) + " \u00B5s. Each symbol now runs into the next one, and the equalizer cannot repair that." :
      !fix && g > 0 ? "The equalizer is off, so each subcarrier still carries the gain and phase of the channel." : "");
    SB.math.live("T = \\frac{1}{\\Delta f} = " + fmt(+T.toPrecision(3)) + "\\ \\mu\\text{s}, \\quad R_b = \\frac{N \\log_2 M}{T + T_\\text{CP}} = \\frac{64 \\cdot " + k + "}{" + fmt(+(T + cp).toPrecision(3)) + "\\ \\mu\\text{s}} = " + fmt(+rate.toPrecision(3)) + "\\ \\text{Mbit/s}");
  }
  ui.init(update);
})();
