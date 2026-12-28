// Sine Wave
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, PI = Math.PI;
  var pTime = new SB.Plot("time", { title: "Time domain", xLabel: "Time (s)", yLabel: "Amplitude (V)", xUnit: "s", yUnit: "V", height: 270, legend: true });
  var pFreq = new SB.Plot("spec", { title: "Frequency domain", xLabel: "Frequency (Hz)", yLabel: "Power (W)", xUnit: "Hz", height: 270 });

  function update() {
    var A = num("amp"), f = num("freq"), deg = num("phase"), ph = deg * PI / 180;
    var spc = Math.round(num("spc")), dur = Math.round(num("dur")), fs = f * spc, unit = $("unit").value;
    var x = function (t) { return A * Math.sin(2 * PI * f * t + ph); };
    var shown = dur * num("tspan") / 100, n = Math.min(40000, Math.max(800, Math.ceil(shown * f * 40)));
    var curve = SB.signal.sample(x, n + 1, shown / n), smp = SB.signal.sample(x, fs * dur, 1 / fs);

    var s = [{ type: "line", name: "Signal", color: "#0a5fb4", x: curve.t, y: curve.y }];
    if ($("ref").checked) s.push({ type: "line", name: "Zero phase", color: "#767676", dash: true, width: 1.5, x: curve.t, y: curve.t.map(function (t) { return A * Math.sin(2 * PI * f * t); }) });
    if ($("dots").checked) s.push({ type: "dots", name: "Samples", color: "#c8321e", x: smp.t, y: smp.y });
    var lim = SB.Plot.limit(A);
    pTime.draw({ x: [0, shown], y: [-lim, lim], series: s });

    var two = $("sides").value === "two", sp = two ? SB.signal.twoSided(smp.y, fs) : SB.signal.spectrum(smp.y, fs);
    var y = sp[unit], top = fs / 2 * num("span") / 100;
    pFreq.draw({ x: [two ? -top : 0, top], y: [0, SB.Plot.limit(y.reduce(function (a, b) { return Math.max(a, b); }, 0))],
      yLabel: unit === "power" ? "Power (W)" : "Amplitude (V)", yUnit: unit === "power" ? "W" : "V",
      series: [{ type: "stem", color: "#c8321e", x: sp.f, y: y }], snap: "peak" });

    SB.math.live("s(t) = " + SB.math.wave(A, f, deg));
    ui.readout([["Period", fmt(1000 / f) + " ms"], ["Time shift from phase", fmt(deg / 360 * 1000 / f) + " ms earlier"], ["RMS", fmt(A / Math.SQRT2) + " V"],
      ["Average power (1 \u03A9)", fmt(A * A / 2) + " W"], ["Sampling rate", fmt(fs) + " Hz"]]);
    ui.warn(spc <= 2 ? "With " + spc + " sample" + (spc > 1 ? "s" : "") + " per cycle, the sampling rate is not more than twice the frequency, so the spectrum is not reliable." : "");
  }
  ui.init(update);
})();
