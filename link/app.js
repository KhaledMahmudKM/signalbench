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

  // ---- block diagram: gains and losses in boxes, the power on the lines between them
  var chain = $("chain"), parts = null;
  function drawChain() {
    if (!parts || !chain.clientWidth) return;
    var z = document.body.classList.contains("lecture") ? Math.max(1, SB.Plot.zoom / 1.25) : 1, W = chain.clientWidth / z, wide = W >= 820, out = "";
    function text(x, y, t, cls, anchor) { out += '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" class="' + cls + '" text-anchor="' + anchor + '">' + t + "</text>"; }
    function sub(s) { return s.replace(/_(\w)(.*)/, '<tspan dy="3" font-size="10">$1</tspan><tspan dy="-3">$2</tspan>'); }
    var n = parts.boxes.length, H, bw, bh = 58, i, line, at = 0;
    if (wide) { bw = Math.min(150, Math.max(94, W * 0.113)); line = (W - n * bw) / (n + 1); H = 84; }
    else { bw = Math.min(180, W * 0.56); line = 46; H = (n + 1) * line + n * bh; }
    var mid = wide ? 42 : bw / 2 + 4;
    for (i = 0; i <= n; i++) {
      var end = at + line, half = at + line / 2, p = parts.powers[i];
      if (wide) {
        out += '<path class="wire" d="M' + at.toFixed(1) + " " + mid + "H" + (end - 7).toFixed(1) + '"/><path class="tip-arrow" d="M' + end.toFixed(1) + " " + mid + 'l-9 -5v10z"/><circle class="node" cx="' + half.toFixed(1) + '" cy="' + mid + '" r="4"/>';
        text(half, mid - 11, p.value, "power", "middle"); text(half, mid + 20, sub(p.name), "what", "middle");
      } else {
        out += '<path class="wire" d="M' + mid + " " + at + "V" + (end - 7) + '"/><path class="tip-arrow" d="M' + mid + " " + end + 'l-5 -9h10z"/><circle class="node" cx="' + mid + '" cy="' + half + '" r="4"/>';
        text(mid + 13, half + 5, p.value + (p.name ? '<tspan class="what" dx="7">' + sub(p.name) + "</tspan>" : ""), "power", "start");
      }
      if (i === n) break;
      var b = parts.boxes[i], kind = Math.abs(b.db) < 0.05 ? "same" : b.db < 0 ? "loss" : "gain", x = wide ? end : 4, y = wide ? mid - bh / 2 : end;
      out += '<rect class="box ' + kind + '" x="' + x.toFixed(1) + '" y="' + y + '" width="' + bw.toFixed(1) + '" height="' + bh + '" rx="6"/>';
      text(x + bw / 2, y + 23, b.name, "name", "middle"); text(x + bw / 2, y + 44, (kind === "gain" ? "+" : "") + s1(b.db) + " dB", "change " + kind, "middle");
      at = end + (wide ? bw : bh);
    }
    chain.innerHTML = '<svg viewBox="0 0 ' + W.toFixed(1) + " " + H + '" width="' + (W * z).toFixed(1) + '" height="' + (H * z).toFixed(1) + '" role="img" aria-label="' + parts.words + '">' + out + "</svg>";      // numbers and fixed text only
  }
  new ResizeObserver(drawChain).observe(chain);

  // Copy, PNG and SVG use the same code as the graphs. The saved picture always runs from left to right.
  var picture = Object.create(SB.Plot.prototype);
  picture.o = { title: "Link budget diagram" };
  picture.page = function (open) {
    var W = 920, H = 110, m = 14, bw = 104, bh = 58, mid = 52, n = parts.boxes.length, line = (W - 2 * m - n * bw) / (n + 1), c = open(W, H), FONT = "'IBM Plex Sans', system-ui, sans-serif", INK = "#1c2530";
    function text(t, x, y, size, bold, color) { c.font = (bold ? "600 " : "") + size + "px " + FONT; c.fillStyle = color; c.fillText(t, x, y); }
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H); c.textBaseline = "alphabetic"; c.lineWidth = 1.6;
    for (var i = 0, at = m; i <= n; i++, at += line + bw) {
      var end = at + line, half = at + line / 2, p = parts.powers[i], q = /^(\w)_(\w)(.*)$/.exec(p.name);
      c.strokeStyle = c.fillStyle = INK;
      c.beginPath(); c.moveTo(at, mid); c.lineTo(end - 7, mid); c.stroke();
      c.beginPath(); c.moveTo(end, mid); c.lineTo(end - 9, mid - 5); c.lineTo(end - 9, mid + 5); c.fill();
      c.beginPath(); c.arc(half, mid, 4, 0, 7); c.fill();
      c.textAlign = "center"; text(p.value, half, mid - 11, 14, true, INK);
      if (q) {                                      // a letter with a small subscript, such as P_t (input)
        c.font = "12px " + FONT; var a = c.measureText(q[1]).width, rest = c.measureText(q[3]).width; c.font = "10px " + FONT; var s = c.measureText(q[2]).width, x = half - (a + s + rest) / 2;
        c.textAlign = "left"; text(q[1], x, mid + 20, 12, false, "#55606e"); text(q[2], x + a, mid + 23, 10, false, "#55606e"); text(q[3].trim(), x + a + s + 3, mid + 20, 12, false, "#55606e"); c.textAlign = "center";
      } else if (p.name) text(p.name, half, mid + 20, 12, false, "#55606e");
      if (i === n) break;
      var b = parts.boxes[i], look = Math.abs(b.db) < 0.05 ? ["#ffffff", "#8994a3", INK, ""] : b.db < 0 ? ["#fdf0ee", "#c8321e", "#c8321e", ""] : ["#eef7f1", "#1b7a43", "#1b6e3c", "+"];
      c.fillStyle = look[0]; c.fillRect(end, mid - bh / 2, bw, bh); c.strokeStyle = look[1];
      c.beginPath(); c.moveTo(end, mid - bh / 2); c.lineTo(end + bw, mid - bh / 2); c.lineTo(end + bw, mid + bh / 2); c.lineTo(end, mid + bh / 2); c.lineTo(end, mid - bh / 2 - 0.8); c.stroke();
      text(b.name, end + bw / 2, mid - 6, 13, false, INK); text(look[3] + s1(b.db) + " dB", end + bw / 2, mid + 15, 16, true, look[2]);
    }
    return c;
  };
  [["Copy", "Copy diagram as an image", "copy"], ["PNG", "Save diagram as a PNG image", "png"], ["SVG", "Save diagram as an SVG drawing", "svg"]].forEach(function (d) {
    var b = document.createElement("button"); b.type = "button"; b.className = "mini-btn"; b.textContent = d[0]; b.title = d[1]; b.setAttribute("aria-label", d[1]);
    b.addEventListener("click", function () { picture[d[2]](b); }); $("chainTools").appendChild(b);
  });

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

    parts = { boxes: [{ name: "TX antenna", db: gt }, { name: "Path", db: -path(d, n) }, { name: "Other losses", db: -loss }, { name: "RX antenna", db: gr }],
      powers: at.map(function (v, i) { return { value: s1(v) + " dBm", name: ["P_t (input)", "EIRP", "", "", "P_r (output)"][i] }; }) };
    parts.words = "Transmit power " + parts.powers[0].value + parts.boxes.map(function (b, i) { return ", " + b.name + " " + (b.db < 0 ? "" : "+") + s1(b.db) + " dB gives " + parts.powers[i + 1].value; }).join("");
    drawChain();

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
