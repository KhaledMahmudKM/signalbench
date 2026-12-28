// Antenna Patterns: a beam built from cosine harmonics of the angle
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, N = 10, STEP = 0.25, COUNT = 1440, FLOOR = -40;
  var pPattern = new SB.Plot("pattern", { title: "Antenna pattern", xLabel: "Angle (degrees)", yLabel: "Field strength", height: 520, legend: true, polar: true });
  var pCut = new SB.Plot("cut", { title: "Pattern against angle", xLabel: "Angle (degrees)", yLabel: "Field strength", xUnit: "\u00B0", height: 230, legend: true });
  var pHarm = new SB.Plot("harm", { title: "Harmonic amplitudes", xLabel: "Harmonic number n", yLabel: "Amplitude", height: 200 });

  var EXAMPLES = {
    start: [0.44, 1.46, -0.72, -0.35, -1.16, -0.81], omni: [1], eight: [0, 1], card: [1, 1],
    narrow: [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
    taper: [1, 1.82, 1.64, 1.45, 1.27, 1.09, 0.91, 0.73, 0.55, 0.36, 0.18]
  };
  function same(a, e) { return a.every(function (v, n) { return Math.abs(v - (e[n] || 0)) < 1e-6; }); }
  function angle(d) { return fmt(+((d % 360 + 360) % 360).toFixed(1)) + "\u00B0"; }

  function update() {
    var a = [], rot = num("rot"), scale = $("scale").value, i, n;
    for (n = 0; n <= N; n++) a.push(num("a" + n));
    $("ex").value = ""; Object.keys(EXAMPLES).forEach(function (k) { if (same(a, EXAMPLES[k])) $("ex").value = k; });
    $("neg").disabled = scale !== "field";
    var opposite = scale === "field" && $("neg").value === "opp";
    function E(deg) { var t = (deg - rot) * Math.PI / 180, s = a[0]; for (var k = 1; k <= N; k++) if (a[k]) s += a[k] * Math.cos(k * t); return s; }

    var X = [], F = [], M = [], max = 0;
    for (i = 0; i <= COUNT; i++) { X.push(i * STEP); F.push(E(i * STEP)); M.push(Math.abs(F[i])); max = Math.max(max, M[i]); }
    if (max < 1e-9) max = 0;

    // the value to draw at each angle, before splitting by sign
    var top = max ? SB.Plot.limit(scale === "power" ? max * max : max) : 1, base = 0, label = "Field strength", unit = "";
    var V = scale === "db" ? M.map(function (m) { return max && m ? Math.max(FLOOR, 20 * Math.log10(m / max)) : FLOOR; }) : scale === "power" ? M.map(function (m) { return m * m; }) : M;
    if (scale === "power") label = "Power";
    if (scale === "db") { label = "Relative power (dB)"; unit = " dB"; base = FLOOR; top = -FLOOR; }
    function split(sign, y) { return y.map(function (v, i) { return (F[i] < 0) === (sign < 0) ? v : NaN; }); }
    var BLUE = "#0a5fb4", RED = "#c8321e", names = ["Positive", "Negative (opposite phase)"];
    var R = opposite ? F : V.map(function (v) { return v - base; });
    pPattern.draw({ x: [0, 1], y: [0, 1], limit: top, base: base, yLabel: label, tipName: "", tipUnit: unit, series: [1, -1].map(function (s, k) {
      return { type: "line", name: names[k], color: k ? RED : BLUE, x: X, y: split(s, R), raw: function () { return { x: X, y: split(s, opposite ? F : V) }; } };
    }) });

    // the same pattern on straight axes, with the half-power line
    var half = scale === "db" ? -3.0103 : scale === "power" ? max * max / 2 : max / Math.SQRT2;
    var cut = [{ type: "line", name: "Pattern", color: BLUE, x: X, y: V }];
    if (max) cut.push({ type: "line", name: "Half power", color: "#767676", dash: true, width: 1.5, noTip: true, x: [0, 360], y: [half, half] });
    pCut.draw({ x: [0, 360], y: scale === "db" ? [FLOOR, 5] : [0, top], yLabel: scale === "db" ? "Power (dB)" : label, yUnit: unit.trim(), series: cut });

    var big = a.reduce(function (m, v) { return Math.max(m, Math.abs(v)); }, 0), lim = SB.Plot.limit(big);
    pHarm.draw({ x: [-0.4, N + 0.4], y: [-lim, lim], series: [{ type: "stem", color: RED, x: a.map(function (_, n) { return n; }), y: a }] });

    var terms = "";
    a.forEach(function (v, n) {
      if (!v) return;
      var m = fmt(Math.abs(v)), body = n ? (m === "1" ? "" : m) + "\\cos" + (n > 1 ? " " + n : "") + "\\theta'" : m;
      terms += (terms ? (v < 0 ? " - " : " + ") : v < 0 ? "-" : "") + body;
    });
    SB.math.live("E(\\theta) = " + (terms || "0") + (a.slice(1).some(Boolean) ? ", \\quad \\theta' = \\theta" + (rot ? (rot > 0 ? " - " : " + ") + Math.abs(rot) + "^\\circ" : "") : ""));

    measure(E, M, max, a);
    ui.warn(max ? "" : "Every amplitude is zero, so nothing is sent. Raise one of the sliders.");
  }

  function measure(E, M, max, a) {
    if (!max) return ui.readout([["Strongest direction", "none"]]);
    var min = M.reduce(function (m, v) { return Math.min(m, v); }, max);
    var mean = a.reduce(function (s, v, n) { return s + (n ? v * v / 2 : v * v); }, 0), D = max * max / mean;
    var gain = ["Directivity in this plane", fmt(+D.toFixed(2)) + " (" + (10 * Math.log10(D)).toFixed(1) + " dB)"];
    if (max - min < 1e-6 * max) return ui.readout([["Strongest direction", "all the same"], ["Half-power beamwidth", "360\u00B0"], gain]);

    function at(i) { return M[(i % COUNT + COUNT) % COUNT]; }
    var peaks = [], i;
    for (i = 0; i < COUNT; i++) if (at(i) > at(i - 1) && at(i) >= at(i + 1)) peaks.push(i);
    var main = peaks.filter(function (p) { return at(p) > 0.999 * max; }), p = main[0];
    // walk out from the main peak to half power, and to the edge of the lobe
    function half(dir) {
      var k = p, h = max / Math.SQRT2; while (at(k + dir) >= h && Math.abs(k - p) < COUNT) k += dir;
      var u = at(k), v = at(k + dir); return (Math.abs(k - p) + (u - h) / (u - v)) * STEP;
    }
    function edge(dir) { var k = p; while (at(k + dir) <= at(k) && Math.abs(k - p) < COUNT) k += dir; return k; }
    var lo = edge(-1), hi = edge(1);
    var others = peaks.filter(function (q) { return ![q - COUNT, q, q + COUNT].some(function (k) { return k > lo && k < hi; }) && at(q) > 1e-4 * max; });
    var side = others.reduce(function (m, q) { return Math.max(m, at(q)); }, 0);
    var back = Math.abs(E(p * STEP + 180));
    ui.readout([["Strongest direction", main.map(function (q) { return angle(q * STEP); }).slice(0, 4).join(", ")], ["Half-power beamwidth", (half(-1) + half(1)).toFixed(1) + "\u00B0"],
      ["Next strongest lobe", side ? (20 * Math.log10(side / max)).toFixed(1).replace("-", "\u2212").replace("\u22120.0", "0.0") + " dB" : "none"],
      ["Front-to-back ratio", back < 1e-4 * max ? "over 80 dB" : (20 * Math.log10(at(p) / back)).toFixed(1).replace("-", "\u2212") + " dB"], gain]);
  }

  function apply(list) { for (var n = 0; n <= N; n++) $("a" + n).value = list[n] || 0; ui.refresh(); }
  $("ex").addEventListener("input", function (e) { e.stopPropagation(); if (this.value) apply(EXAMPLES[this.value]); });
  $("zero").addEventListener("click", function () { apply([]); });

  // rotate at 40 degrees a second
  var spinning = false, last = 0, pos = 0;
  function frame(now) {
    if (!spinning) return;
    if (last) { pos += Math.min(100, now - last) * 0.04; if (pos > 180) pos -= 360; $("rot").value = Math.round(pos); ui.refresh(true); }
    last = now; requestAnimationFrame(frame);
  }
  function spin(on) {
    spinning = on; last = 0; pos = num("rot");
    $("spin").textContent = on ? "Stop rotating" : "Start rotating"; $("spin").classList.toggle("on", on); $("spin").setAttribute("aria-pressed", on);
    if (on) requestAnimationFrame(frame); else ui.refresh();
  }
  $("spin").addEventListener("click", function () { spin(!spinning); });
  $("rot").addEventListener("pointerdown", function () { if (spinning) spin(false); });
  $("controls").addEventListener("reset", function () { if (spinning) spin(false); });

  ui.init(update);
})();
