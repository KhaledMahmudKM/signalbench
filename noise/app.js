// Noise and Constellations: symbols, noise, bit errors and the Shannon limit
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, PI = Math.PI, BITS = 240000;
  var BLUE = "#0a5fb4", RED = "#c8321e", GRAY = "#767676", GREEN = "#00896f";
  var pCon = new SB.Plot("con", { title: "Constellation", xLabel: "In-phase (I)", yLabel: "Quadrature (Q)", height: 460, legend: true, square: true });
  var pBer = new SB.Plot("ber", { title: "Bit error rate", xLabel: "Eb/N0 (dB)", yLabel: "Bit error rate", xUnit: "dB", height: 460, legend: true });
  var pCap = new SB.Plot("cap", { title: "Shannon limit", xLabel: "Signal-to-noise ratio Es/N0 (dB)", yLabel: "Bits per second per Hz", xUnit: "dB", height: 260, legend: true });
  var seed = 1;

  // chance that Gaussian noise exceeds x standard deviations
  function Q(x) {
    var z = x / Math.SQRT2, t = 1 / (1 + 0.5 * z);
    return 0.5 * t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  }
  function gray(n) { return n ^ (n >> 1); }
  function psk(M, turn) { var p = []; for (var i = 0; i < M; i++) p.push({ x: Math.cos(2 * PI * i / M + turn), y: Math.sin(2 * PI * i / M + turn), code: gray(i) }); return p; }
  function qam(m) {   // m by m, scaled to an average energy of 1
    var p = [], s = Math.sqrt(2 * (m * m - 1) / 3), k = Math.log2(m);
    for (var i = 0; i < m; i++) for (var j = 0; j < m; j++) p.push({ x: (2 * i - m + 1) / s, y: (2 * j - m + 1) / s, code: (gray(i) << k) | gray(j) });
    return p;
  }
  var MODS = {
    bpsk: { name: "BPSK", k: 1, points: [{ x: -1, y: 0, code: 0 }, { x: 1, y: 0, code: 1 }], ber: function (g) { return Q(Math.sqrt(2 * g)); } },
    qpsk: { name: "QPSK", k: 2, points: qam(2), m: 2, ber: function (g) { return Q(Math.sqrt(2 * g)); } },
    psk8: { name: "8-PSK", k: 3, points: psk(8, 0), ber: function (g) { return 2 / 3 * Q(Math.sqrt(6 * g) * Math.sin(PI / 8)); } },
    qam16: { name: "16-QAM", k: 4, points: qam(4), m: 4, ber: function (g) { return 0.75 * Q(Math.sqrt(0.8 * g)); } },
    qam64: { name: "64-QAM", k: 6, points: qam(8), m: 8, ber: function (g) { return 7 / 12 * Q(Math.sqrt(2 / 7 * g)); } }
  };
  var ORDER = ["bpsk", "qpsk", "psk8", "qam16", "qam64"];
  function lin(db) { return Math.pow(10, db / 10); }
  // Eb/N0 that gives one error in 100,000 bits
  ORDER.forEach(function (id) { var m = MODS[id], a = 0, b = 30; for (var i = 0; i < 50; i++) { var c = (a + b) / 2; if (m.ber(lin(c)) > 1e-5) a = c; else b = c; } m.need = a + 10 * Math.log10(m.k); });

  function decide(m, id, x, y) {   // index of the nearest point
    if (id === "bpsk") return x > 0 ? 1 : 0;
    if (id === "psk8") return ((Math.round(Math.atan2(y, x) / (PI / 4)) % 8) + 8) % 8;
    var s = Math.sqrt(2 * (m.m * m.m - 1) / 3), c = function (v) { return Math.max(0, Math.min(m.m - 1, Math.round((v * s + m.m - 1) / 2))); };
    return c(x) * m.m + c(y);
  }
  function edges(m, id, R) {   // the lines between decision areas
    var out = [], add = function (x, y) { out.push({ type: "line", color: "#b9c2cd", width: 1, x: x, y: y, noTip: true }); };
    if (id === "bpsk") add([0, 0], [-R, R]);
    else if (id === "psk8") for (var i = 0; i < 4; i++) { var a = PI / 8 + i * PI / 4; add([-2 * R * Math.cos(a), 2 * R * Math.cos(a)], [-2 * R * Math.sin(a), 2 * R * Math.sin(a)]); }
    else for (var j = 1; j < m.m; j++) { var v = (2 * j - m.m) / Math.sqrt(2 * (m.m * m.m - 1) / 3); add([v, v], [-R, R]); add([-R, R], [v, v]); }
    return out;
  }

  function update() {
    var id = ui.radio("mod"), m = MODS[id], db = num("eb"), g = lin(db), sigma = Math.sqrt(1 / (2 * m.k * g)), show = num("show"), R = 2, M = m.points.length;
    var rand = SB.signal.random(seed), noise = SB.signal.gaussian(rand), n = Math.round(BITS / m.k), errors = 0, ok = [[], []], bad = [[], []];
    for (var i = 0; i < n; i++) {
      var s = Math.floor(rand() * M), p = m.points[s], x = p.x + sigma * noise(), y = p.y + sigma * noise(), d = decide(m, id, x, y);
      if (d !== s) for (var e = m.points[d].code ^ p.code; e; e &= e - 1) errors++;
      if (i < show) { var t = d === s ? ok : bad; t[0].push(x); t[1].push(y); }
    }
    var sent = n * m.k, ber = errors / sent, theory = m.ber(g);

    var series = $("lines").checked ? edges(m, id, R) : [];
    series.push({ type: "scatter", name: "Received", color: BLUE, alpha: 0.35, r: 1.7, x: ok[0], y: ok[1] }, { type: "scatter", name: "Read as the wrong symbol", color: RED, alpha: 0.8, r: 1.9, x: bad[0], y: bad[1] },
      { type: "scatter", name: "Sent", color: "#1c2530", r: 3.5, x: m.points.map(function (p) { return p.x; }), y: m.points.map(function (p) { return p.y; }) });
    pCon.draw({ x: [-R, R], y: [-R, R], noHover: true, series: series, labels: $("codes").checked ? m.points.map(function (p) { return { x: p.x, y: p.y, text: ("00000" + p.code.toString(2)).slice(-m.k) }; }) : null });

    // error rate curves: this modulation in blue, the others in gray
    var X = [], c = []; for (var v = -4; v <= 24.001; v += 0.1) X.push(+v.toFixed(1));
    function curve(q) { return X.map(function (v) { return Math.max(-12, Math.log10(q.ber(lin(v)))); }); }
    c.push({ type: "line", name: m.name + ", theory", color: BLUE, x: X, y: curve(m) });
    ORDER.forEach(function (o, i) { if (o !== id && !(o === "qpsk" && id === "bpsk") && !(o === "bpsk" && (id === "qpsk"))) c.push({ type: "line", name: o === "bpsk" ? "BPSK and QPSK" : MODS[o].name, noLegend: true, color: "#aeb7c2", width: 1.3, x: X, y: curve(MODS[o]) }); });
    c = c.filter(function (s) { return !(s.name === "QPSK"); });
    c.push({ type: "line", name: "The others (point at them for names)", color: "#aeb7c2", x: [], y: [] });
    if (errors) c.push({ type: "dots", name: "Measured now", color: RED, noTip: true, x: [db], y: [Math.log10(ber)] });
    pBer.draw({ x: [-4, 24], y: [-6, 0], logY: true, series: c });

    var es = db + 10 * Math.log10(m.k), S = [], C = []; for (v = -6; v <= 36.001; v += 0.25) { S.push(v); C.push(Math.log2(1 + lin(v))); }
    pCap.draw({ x: [-6, 36], y: [0, 8], series: [{ type: "line", name: "Shannon limit", color: BLUE, x: S, y: C },
      { type: "scatter", name: "What each modulation needs for 1 error in 100,000 bits", color: GREEN, r: 4, noTip: true, x: ORDER.map(function (o) { return MODS[o].need; }), y: ORDER.map(function (o) { return MODS[o].k; }) },
      { type: "scatter", name: "You are here", color: RED, r: 5, noTip: true, x: [es], y: [m.k] }],
      labels: ORDER.map(function (o) { return { x: MODS[o].need, y: MODS[o].k, text: MODS[o].name }; }) });

    var cap = Math.log2(1 + lin(es));
    function rate(v) { return v >= 0.001 ? fmt(+(v * 100).toPrecision(3)) + "%" : v > 0 ? "1 in " + Number((1 / v).toPrecision(2)).toLocaleString("en") : "0"; }
    ui.readout([["Bits per symbol", m.k], ["Es/N0", es.toFixed(1) + " dB"], ["Bit error rate, theory", rate(theory)], ["Measured", errors ? rate(ber) : "no errors"], ["Bits tested", sent.toLocaleString("en")], ["Shannon limit here", fmt(+cap.toFixed(2)) + " bit/s per Hz"]]);
    ui.warn(m.k > cap ? "This is above the Shannon limit: " + m.name + " sends " + m.k + " bit/s per Hz, but this signal-to-noise ratio allows only " + fmt(+cap.toFixed(2)) + ". No error-correcting code could make it reliable." : "");
    SB.math.live("r = s + n, \\quad \\sigma = \\sqrt{\\frac{N_0}{2}} = " + sigma.toFixed(3) + "\\sqrt{E_s}");
  }
  $("again").addEventListener("click", function () { seed++; ui.refresh(); });
  $("controls").addEventListener("reset", function () { seed = 1; });
  ui.init(update);
})();
