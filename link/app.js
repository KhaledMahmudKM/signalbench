// Link Budget: from transmitter power to received power, noise, range and bit rate
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, log = Math.log10;
  var BLUE = "#0a5fb4", RED = "#c8321e", AMBER = "#c98500", GRAY = "#8994a3", GREEN = "#00896f";
  var pStep = new SB.Plot("steps", { title: "Power along the link", xLabel: "", yLabel: "Power (dBm)", yUnit: "dBm", height: 280, legend: true });
  var pPow = new SB.Plot("pow", { title: "Received power against distance", xLabel: "Distance (m)", yLabel: "Power (dBm)", xUnit: "m", yUnit: "dBm", height: 280, legend: true });
  var pRate = new SB.Plot("rate", { title: "Highest possible bit rate against distance", xLabel: "Distance (m)", yLabel: "Bit rate (Mbit/s)", xUnit: "m", yUnit: "Mbit/s", height: 250 });
  var LOGS = { f: 1, d: 1, bw: 1 };
  var EXAMPLES = {
    wifi: { pt: 20, gt: 3, gr: 0, f: 5200, d: 15, n: 3, loss: 5, bw: 80, nf: 6, need: 20 },
    cell: { pt: 43, gt: 17, gr: 0, f: 1900, d: 800, n: 3.5, loss: 8, bw: 10, nf: 8, need: 5 },
    ble: { pt: 0, gt: -2, gr: -2, f: 2440, d: 10, n: 2.5, loss: 0, bw: 1, nf: 10, need: 12 },
    lora: { pt: 14, gt: 2, gr: 5, f: 915, d: 3000, n: 3, loss: 3, bw: 0.125, nf: 6, need: -15 },
    gps: { pt: 44, gt: 13, gr: 0, f: 1575, d: 20200000, n: 2, loss: 2, bw: 2, nf: 3, need: -25 },
    tv: { pt: 51, gt: 33, gr: 38, f: 12000, d: 37500000, n: 2, loss: 3, bw: 36, nf: 1, need: 7 }
  };
  function dist(m) { return m >= 1e4 ? Number((m / 1000).toPrecision(3)).toLocaleString("en") + " km" : fmt(+m.toPrecision(3)) + " m"; }
  function rateText(r) { return r >= 1000 ? fmt(+(r / 1000).toPrecision(3)) + " Gbit/s" : r >= 1 ? fmt(+r.toPrecision(3)) + " Mbit/s" : r >= 1e-3 ? fmt(+(r * 1000).toPrecision(3)) + " kbit/s" : fmt(+(r * 1e6).toPrecision(2)) + " bit/s"; }
  function s1(v) { return v.toFixed(1).replace(/^-0\.0$/, "0.0").replace("-", "\u2212"); }

  function update() {
    var pt = num("pt"), gt = num("gt"), gr = num("gr"), f = num("f"), d = num("d"), n = num("n"), loss = num("loss"), bw = num("bw"), nf = num("nf"), need = num("need");
    $("fOut").textContent = f >= 1000 ? fmt(+(f / 1000).toPrecision(3)) + " GHz" : fmt(f) + " MHz";
    $("dOut").textContent = dist(d); $("bwOut").textContent = bw >= 1 ? fmt(bw) + " MHz" : fmt(+(bw * 1000).toPrecision(3)) + " kHz";
    var first = 20 * log(4 * Math.PI * f * 1e6 / 299792458);         // free-space loss over the first meter
    function path(m, e) { return first + 10 * e * log(m); }
    function got(m, e) { return pt + gt + gr - loss - path(m, e); }
    var pr = got(d, n), floor = -174 + 10 * log(bw * 1e6) + nf, snr = pr - floor, sens = floor + need, range = Math.pow(10, (pt + gt + gr - loss - first - sens) / (10 * n));
    function shannon(db) { return bw * Math.log2(1 + Math.pow(10, db / 10)); }

    var at = [pt, pt + gt, pt + gt - path(d, n), pt + gt - path(d, n) - loss, pr], names = ["Transmitter", "TX\nantenna", "Path", "Other\nlosses", "RX\nantenna"];
    var lo = Math.floor((Math.min.apply(null, at.concat(floor, sens)) - 8) / 20) * 20, hi = Math.ceil((Math.max.apply(null, at) + 12) / 20) * 20;
    pStep.draw({ x: [-0.5, 4.5], y: [lo, hi], xTicks: names.map(function (t, i) { return { at: i, text: t }; }),
      series: [{ type: "line", name: "Signal after each step", color: BLUE, x: [0, 1, 2, 3, 4], y: at }, { type: "scatter", name: "Level", noLegend: true, noTip: true, color: BLUE, r: 4, x: [0, 1, 2, 3, 4], y: at },
        { type: "line", name: "Level the receiver needs", color: AMBER, dash: true, noTip: true, x: [-0.5, 4.5], y: [sens, sens] }, { type: "line", name: "Noise floor", color: RED, dash: true, noTip: true, x: [-0.5, 4.5], y: [floor, floor] }],
      labels: at.map(function (v, i) { return { x: i === 2 ? 2.25 : i, y: v, text: s1(v) }; }) });

    var end = Math.max(2, Math.min(9, Math.ceil(log(Math.max(d, Math.min(range, 1e9))) + 0.3))), X = [], P = [], F = [], C = [];
    for (var v = 0; v <= end + 1e-9; v += 0.02) { var m = Math.pow(10, v); X.push(v); P.push(got(m, n)); F.push(got(m, 2)); C.push(Math.max(-9, log(shannon(got(m, n) - floor)))); }
    var top = Math.ceil((P[0] + 5) / 20) * 20, low = Math.floor((Math.min(floor, pr, sens) - 10) / 20) * 20;
    var series = [{ type: "line", name: "Received power", color: BLUE, x: X, y: P }, { type: "line", name: "Level the receiver needs", color: AMBER, dash: true, x: [0, end], y: [sens, sens], noTip: true }, { type: "line", name: "Noise floor", color: RED, dash: true, x: [0, end], y: [floor, floor], noTip: true }];
    if (n > 2) series.push({ type: "line", name: "In free space", color: GRAY, width: 1.3, x: X, y: F });
    series.push({ type: "scatter", name: "Your distance", color: "#1c2530", r: 4.5, noTip: true, x: [log(d)], y: [pr] });
    pPow.draw({ x: [0, end], y: [low, top], logX: true, series: series });
    var now = shannon(snr), hiR = Math.ceil(C[0] + 0.05), loR = Math.max(-9, Math.min(hiR - 3, Math.floor(log(now)) - 1));
    pRate.draw({ x: [0, end], y: [loR, hiR], logX: true, logY: true, series: [{ type: "line", name: "Shannon limit", color: GREEN, x: X, y: C }, { type: "scatter", name: "Now", color: "#1c2530", r: 4.5, noTip: true, x: [log(d)], y: [log(now)] }] });

    var margin = pr - sens;
    ui.readout([["Received power", s1(pr) + " dBm"], ["Path loss", s1(path(d, n)) + " dB"], ["Noise floor", s1(floor) + " dBm"], ["Signal-to-noise ratio", s1(snr) + " dB"], ["Link margin", s1(margin) + " dB"], ["Range", range > 1e9 ? "over 1,000,000 km" : range < 1 ? "under 1 m" : dist(range)], ["Shannon limit", rateText(now)]]);
    ui.warn(margin < 0 ? "The link fails: the signal is " + s1(-margin) + " dB below what the receiver needs. Move closer, use more power or antenna gain, or accept a narrower bandwidth." : margin < 3 ? "The link works, but with little margin. A person or a wall in the way could break it." : "");
    var sg = function (v) { return (v < 0 ? "- " : "+ ") + fmt(Math.abs(v)); };
    SB.math.live("P_r = P_t + G_t + G_r - L_\\text{path} - L_\\text{other} = " + fmt(pt) + " " + sg(gt) + " " + sg(gr) + " - " + path(d, n).toFixed(1) + " - " + fmt(loss) + " = " + pr.toFixed(1) + "\\ \\text{dBm}");
  }
  $("ex").addEventListener("change", function (e) {
    var x = EXAMPLES[e.target.value]; if (!x) return;
    Object.keys(x).forEach(function (k) { $(k).value = LOGS[k] ? log(x[k]) : x[k]; });
    ui.refresh();
  });
  // moving a slider means that it is no longer one of the examples
  $("controls").addEventListener("input", function (e) { if (e.target.type === "range") $("ex").value = ""; });
  ui.init(update);
})();
