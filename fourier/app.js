// Fourier Analysis of periodic signals
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, PI = Math.PI;
  var F0 = 1, F_AUDIO = 220, sound = null;

  // For the 0 to 1 V version of each wave:
  //   b(n)   amplitude of the sin(2*pi*n*f0*t) term
  //   ideal  exact value at u, the fraction of a cycle (0 to 1)
  //   ac     average power without the DC part
  var SHAPES = {
    rect: { b: function (n) { return n % 2 ? 2 / (PI * n) : 0; }, ideal: function (u) { return u < 0.5 ? 1 : 0; }, ac: 1 / 4 },
    tri: { b: function (n) { return n % 2 ? (((n - 1) / 2) % 2 ? -4 : 4) / (PI * PI * n * n) : 0; },
      ideal: function (u) { return u < 0.25 ? 0.5 + 2 * u : u < 0.75 ? 1.5 - 2 * u : 2 * u - 1.5; }, ac: 1 / 12 },
    saw: { b: function (n) { return -1 / (PI * n); }, ideal: function (u) { return u; }, ac: 1 / 12 }
  };

  var pParts = new SB.Plot("parts", { title: "Component signals", xLabel: "Time (s)", yLabel: "Amplitude (V)", xUnit: "s", yUnit: "V", height: 210, legend: true });
  var pTime = new SB.Plot("time", { title: "Combined signal", legend: true, xLabel: "Time (s)", yLabel: "Amplitude (V)", xUnit: "s", yUnit: "V", height: 240 });
  var pFreq = new SB.Plot("freq", { title: "Frequency domain", xLabel: "Frequency (Hz)", yLabel: "Amplitude (V)", xUnit: "Hz", yUnit: "V", height: 220 });

  // Low harmonics dark, high ones lighter: one colour, ordered.
  var RAMP = ["#4a3000", "#8f5f00", "#c58200", "#dda53f", "#e8c17a"];

  function update() {
    var sh = SHAPES[ui.radio("shape")], uni = $("level").value === "uni", k = uni ? 1 : 2, dc = uni ? 0.5 : 0;
    var N = num("n"), fs = num("fs"), dur = Math.round(num("dur")), h = [], i;
    for (i = 1; i <= N; i++) { var b = sh.b(i) * k; if (b) h.push({ n: i, b: b }); }
    var sum = function (t) { var v = dc; for (var j = 0; j < h.length; j++) v += h[j].b * Math.sin(2 * PI * h[j].n * F0 * t); return v; };

    var per = Math.min(2000, Math.max(200, N * 24)), fine = Math.min(40000, Math.round(dur * per));
    var curve = SB.signal.sample(sum, fine + 1, dur / fine);

    var parts = h.map(function (c, j) {
      return { type: "line", name: "H" + c.n, noLegend: j > 4, width: j ? 1.5 : 2, color: RAMP[Math.min(j, 4)], x: curve.t,
        y: curve.t.map(function (t) { return c.b * Math.sin(2 * PI * c.n * F0 * t); }) };
    });
    if (dc) parts.push({ type: "line", name: "DC", color: "#0a5fb4", x: [0, dur], y: [dc, dc] });
    var lim = SB.Plot.limit(Math.max(dc, Math.abs(h[0].b)));
    pParts.draw({ x: [0, dur], y: [-lim, lim], series: parts });

    var s = [{ type: "line", name: "Sum of harmonics", color: "#0a5fb4", x: curve.t, y: curve.y }];
    if ($("ideal").checked) {
      // edges are listed exactly, so vertical jumps are drawn vertical
      var ix = [], iy = [], e = 1e-6;
      for (i = 0; i < dur; i++) [0, 0.25, 0.5 - e, 0.5, 0.75, 1 - e].forEach(function (u) { ix.push(i + u); iy.push(sh.ideal(u) * k - (uni ? 0 : 1)); });
      s.push({ type: "line", name: "Ideal", color: "#767676", dash: true, width: 1.5, noTip: true, x: ix, y: iy });
    }
    pTime.draw({ x: [0, dur], y: uni ? [-0.25, 1.25] : [-1.5, 1.5], series: s });

    var smp = SB.signal.sample(sum, Math.round(fs * dur), 1 / fs), sp = SB.signal.spectrum(smp.y, fs);
    // Line spectrum: draw 0 Hz and whole harmonics (every dur-th bin); the bins between are empty.
    var fx = [], fy = [];
    for (i = 0; i < sp.f.length; i += dur) { fx.push(sp.f[i]); fy.push(sp.amp[i]); }
    pFreq.draw({ x: [-0.01 * fs * num("span") / 200, fs / 2 * num("span") / 100], y: [0, SB.Plot.limit(Math.max.apply(null, fy))],
      series: [{ type: "stem", color: "#c8321e", x: fx, y: fy }] });

    var odd = "\\sum_{\\substack{n=1 \\\\ n\\ \\text{odd}}}^{" + N + "}", sine = "\\sin(2\\pi n t)";
    SB.math.live("x(t) = " + (uni ? "\\frac{1}{2} " : "") + {
      rect: (uni ? "+ \\frac{2}{\\pi}" : "\\frac{4}{\\pi}") + odd + "\\frac{1}{n}\\," + sine,
      tri: (uni ? "+ \\frac{4}{\\pi^2}" : "\\frac{8}{\\pi^2}") + odd + "\\frac{(-1)^{(n-1)/2}}{n^2}\\," + sine,
      saw: (uni ? "- \\frac{1}{\\pi}" : "-\\frac{2}{\\pi}") + "\\sum_{n=1}^{" + N + "}\\frac{1}{n}\\," + sine
    }[ui.radio("shape")]);

    var ac = h.reduce(function (a, c) { return a + c.b * c.b / 2; }, 0) / (sh.ac * k * k);
    var mx = curve.y.reduce(function (a, v) { return Math.max(a, v); }, -9);
    ui.readout([["Sine waves used", h.length], ["AC power captured", (ac * 100).toFixed(ac > 0.999 ? 3 : 1) + "%"],
      ["Overshoot (% of full swing)", Math.max(0, (mx - 1) / k * 100).toFixed(1) + "%"], ["DC level", fmt(dc) + " V"]]);
    var last = h[h.length - 1].n;
    ui.warn(last * F0 >= fs / 2 ? "Aliasing: harmonics go up to " + last + " Hz, but this sampling rate only covers frequencies below " + fmt(fs / 2) + " Hz. Raise the sampling rate." : "");
    if (sound) sound.osc.setPeriodicWave(wave(h));
  }

  function wave(h) {
    var n = h[h.length - 1].n + 1, re = new Float32Array(n), im = new Float32Array(n);
    h.forEach(function (c) { im[c.n] = c.b; });
    return SB.audio.context().createPeriodicWave(re, im);
  }
  $("listen").addEventListener("click", function () {
    if (sound) { sound.stop(); sound = null; }
    else {
      var sh = SHAPES[ui.radio("shape")], h = [];
      for (var i = 1; i <= num("n"); i++) if (sh.b(i)) h.push({ n: i, b: sh.b(i) });
      sound = SB.audio.play({ wave: wave(h), f: F_AUDIO });
    }
    this.textContent = sound ? "Stop" : "Listen"; this.classList.toggle("on", !!sound); this.setAttribute("aria-pressed", !!sound);
  });

  ui.init(update);
})();
