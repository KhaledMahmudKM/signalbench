// Combining Sine Waves
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt;
  var COLORS = ["#7a4fd6", "#d9541e", "#00896f", "#b37a00", "#c93677"];
  var PITCH = 110, sound = null;

  var pParts = new SB.Plot("parts", { title: "Component signals", xLabel: "Time (s)", yLabel: "Amplitude (V)", xUnit: "s", yUnit: "V", height: 190, legend: true });
  var pTime = new SB.Plot("time", { title: "Combined signal, time domain", legend: true, xLabel: "Time (s)", yLabel: "Amplitude (V)", xUnit: "s", yUnit: "V", height: 240 });
  var pFreq = new SB.Plot("freq", { title: "Combined signal, frequency domain", xLabel: "Frequency (Hz)", yLabel: "Power (W)", xUnit: "Hz", height: 240 });

  function waves() {
    var w = [];
    for (var i = 1; i <= 5; i++) if ($("on" + i).checked)
      w.push({ name: "S" + i, a: num("a" + i), f: num("f" + i), ph: num("p" + i) * Math.PI / 180, color: COLORS[i - 1] });
    return w;
  }
  function value(w, t) { return w.a * Math.sin(2 * Math.PI * w.f * t + w.ph); }

  function update() {
    var ws = waves(), fs = num("fs"), dur = num("dur"), unit = $("unit").value;
    var sum = function (t) { return ws.reduce(function (s, w) { return s + value(w, t); }, 0); };

    // fine grid for the true curves; the samples are what the FFT sees
    var fmax = ws.reduce(function (m, w) { return Math.max(m, w.f); }, 1);
    var fine = Math.min(40000, Math.max(1000, Math.ceil(dur * fmax * 24)));
    var curve = SB.signal.sample(sum, fine + 1, dur / fine);
    var smp = SB.signal.sample(sum, Math.max(2, Math.round(fs * dur)), 1 / fs);
    var sp = SB.signal.spectrum(smp.y, fs);

    var top = ws.reduce(function (m, w) { return Math.max(m, w.a); }, 0), lim = SB.Plot.limit(top);
    pParts.draw({ x: [0, dur], y: [-lim, lim], series: ws.map(function (w) {
      return { type: "line", name: w.name, color: w.color, x: curve.t, y: curve.t.map(function (t) { return value(w, t); }) };
    }) });

    var peak = curve.y.reduce(function (m, v) { return Math.max(m, Math.abs(v)); }, 0);
    lim = SB.Plot.limit(peak);
    var s = [{ type: "line", name: "Signal", color: "#0a5fb4", x: curve.t, y: curve.y }];
    if ($("dots").checked) s.push({ type: "dots", name: "Samples", color: "#c8321e", x: smp.t, y: smp.y });
    pTime.draw({ x: [0, dur], y: [-lim, lim], series: s });

    var y = unit === "power" ? sp.power : sp.amp, fTop = fs / 2 * num("span") / 100;
    pFreq.draw({ x: [0, fTop], y: [0, SB.Plot.limit(Math.max.apply(null, y))],
      yLabel: unit === "power" ? "Power (W)" : "Amplitude (V)", yUnit: unit === "power" ? "W" : "V",
      series: [{ type: "stem", color: "#c8321e", x: sp.f, y: y }],
      snap: "peak" });

    SB.math.live("s(t) = " + (ws.map(function (w) { return SB.math.wave(w.a, w.f, w.ph * 180 / Math.PI); }).join(" + ") || "0"));

    var P = sp.power.reduce(function (a, b) { return a + b; }, 0);
    ui.readout([["Average power (1 \u03A9)", fmt(P) + " W"], ["Peak", fmt(peak) + " V"], ["Highest usable frequency (fs/2)", fmt(fs / 2) + " Hz"], ["Bin spacing (1/duration)", fmt(sp.df) + " Hz"]]);

    var bad = ws.filter(function (w) { return w.a > 0 && w.f >= fs / 2; }).map(function (w) { return w.name + " (" + fmt(w.f) + " Hz)"; });
    ui.warn(bad.length ? "Aliasing: " + bad.join(", ") + " at or above half the sampling rate (" + fmt(fs / 2) + " Hz), so the spectrum shows the wrong frequency or amplitude." : "");
    if (sound) listen(true);
  }

  var lastTones = "";
  function listen(restart) {
    var tones = waves().filter(function (w) { return w.a > 0 && w.f > 0; }).map(function (w) { return { f: w.f * PITCH, a: w.a }; });
    var key = JSON.stringify(tones);
    if (restart && key === lastTones) return;
    if (sound) { sound.stop(); sound = null; if (!restart) return label(); }
    if (tones.length) { sound = SB.audio.play(tones); lastTones = key; }
    label();
  }
  function label() { var b = $("listen"); b.textContent = sound ? "Stop" : "Listen"; b.classList.toggle("on", !!sound); b.setAttribute("aria-pressed", !!sound); }
  $("listen").addEventListener("click", function () { listen(false); });

  ui.init(update);
})();
