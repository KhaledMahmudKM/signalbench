// Multipath: a direct sine wave plus delayed copies
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, PI = Math.PI;
  var COLORS = ["#00896f", "#c98500", "#c93677"];
  var pTime = new SB.Plot("time", { title: "Paths and combined signal", xLabel: "Time (s)", yLabel: "Amplitude (V)", xUnit: "s", yUnit: "V", height: 280, legend: true });
  var pFade = new SB.Plot("fade", { title: "Combined amplitude against delay", xLabel: "Delay (degrees)", yLabel: "Amplitude (V)", xUnit: "\u00B0", yUnit: "V", height: 220, legend: true });
  var pFreq = new SB.Plot("spec", { title: "Combined signal, frequency domain", xLabel: "Frequency (Hz)", yLabel: "Power (W)", xUnit: "Hz", height: 220 });

  function paths() {
    return [1, 2, 3].map(function (i) { return { i: i, name: "s" + i + (i === 1 ? " (LOS)" : ""), on: $("on" + i).checked, a: num("a" + i), deg: i === 1 ? 0 : num("p" + i), color: COLORS[i - 1] }; })
      .filter(function (p) { return p.on; });
  }
  // Same frequency, so the paths add as arrows (phasors)
  function total(ps) {
    var re = 0, im = 0;
    ps.forEach(function (p) { re += p.a * Math.cos(p.deg * PI / 180); im -= p.a * Math.sin(p.deg * PI / 180); });
    return Math.hypot(re, im);
  }

  function update() {
    var ps = paths(), f = num("freq"), dur = Math.round(num("dur")), fs = Math.round(num("fs")), unit = $("unit").value;
    var one = function (p, t) { return p.a * Math.sin(2 * PI * f * t - p.deg * PI / 180); };
    var sum = function (t) { return ps.reduce(function (s, p) { return s + one(p, t); }, 0); };
    var n = Math.min(40000, Math.max(800, Math.ceil(dur * f * 40))), curve = SB.signal.sample(sum, n + 1, dur / n), R = total(ps);

    var s = [{ type: "line", name: "Combined", color: "#0a5fb4", width: 3.5, x: curve.t, y: curve.y }];
    ps.forEach(function (p) { s.push({ type: "line", name: p.name, color: p.color, width: 1.5, x: curve.t, y: curve.t.map(function (t) { return one(p, t); }) }); });
    var lim = SB.Plot.limit(ps.reduce(function (m, p) { return Math.max(m, p.a); }, R));
    pTime.draw({ x: [0, dur], y: [-lim, lim], series: s });

    // sweep the delay of s2 (or of s3 if s2 is off) and keep everything else as it is
    var mv = ps.filter(function (p) { return p.i === 2; })[0] || ps.filter(function (p) { return p.i === 3; })[0], fs2 = [];
    if (mv) {
      var X = [], Y = [];
      for (var d = 0; d <= 360; d += 3) { X.push(d); Y.push(total(ps.map(function (p) { return p === mv ? { a: p.a, deg: d } : p; }))); }
      fs2 = [{ type: "line", name: "Changing the delay of " + mv.name, color: mv.color, x: X, y: Y }, { type: "dots", name: "Now", color: "#0a5fb4", noTip: true, x: [mv.deg], y: [R] }];
      lim = SB.Plot.limit(Math.max.apply(null, Y));
    }
    pFade.draw({ x: [0, 360], y: [0, lim], series: fs2 });

    var smp = SB.signal.sample(sum, fs * dur, 1 / fs), sp = SB.signal.spectrum(smp.y, fs), y = sp[unit];
    var big = y.reduce(function (a, b) { return Math.max(a, b); }, 0);
    // keep the scale of all paths fully in step, so a fade is visible as a shorter line
    var best = ps.reduce(function (a, p) { return a + p.a; }, 0); best = unit === "power" ? best * best / 2 : best;
    pFreq.draw({ x: [0, fs / 2 * num("span") / 100], y: [0, SB.Plot.limit(Math.max(big, best))],
      yLabel: unit === "power" ? "Power (W)" : "Amplitude (V)", yUnit: unit === "power" ? "W" : "V",
      series: [{ type: "stem", color: "#c8321e", x: sp.f, y: y }], snap: "peak" });

    var re = 0, im = 0; ps.forEach(function (p) { re += p.a * Math.cos(p.deg * PI / 180); im += p.a * Math.sin(p.deg * PI / 180); });
    var lag = Math.round(Math.atan2(im, re) * 1800 / PI) / 10;
    SB.math.live("r(t) = " + (ps.map(function (p) { return SB.math.wave(p.a, f, -p.deg); }).join(" + ") || "0") +
      (ps.length > 1 ? " = " + (R < 1e-9 ? "0" : SB.math.wave(+R.toFixed(2), f, -lag)) : ""));

    var los = ps.length && ps[0].i === 1 && ps[0].a > 0 ? ps[0].a : 0, db = los ? 20 * Math.log10(R / los) : 0;
    ui.readout([["Combined amplitude", fmt(R) + " V"], ["Average power (1 \u03A9)", fmt(R * R / 2) + " W"],
      ["Compared with LOS alone", !los ? "no LOS" : R < 1e-6 * los ? "cancelled" : (db >= 0 ? "+" : "\u2212") + Math.abs(db).toFixed(1) + " dB"]]
      .concat(ps.filter(function (p) { return p.i > 1; }).map(function (p) { return [p.name + " arrives later by", fmt(p.deg / 360 / f * 1000) + " ms"]; })));
    ui.warn(f >= fs / 2 ? "Aliasing: the signal is at or above half the sampling rate (" + fmt(fs / 2) + " Hz), so the spectrum is not reliable." : "");
  }
  ui.init(update);
})();
