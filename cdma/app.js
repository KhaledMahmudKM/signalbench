// CDMA: several users send at once on one frequency; each receiver uses its own code
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, COLORS = ["#0a5fb4", "#c93677", "#00896f", "#b37a00"], RED = "#c8321e";
  var pUsers = new SB.Plot("users", { title: "What each user sends", xLabel: "Time (bits)", yLabel: "User", xUnit: "bits", height: 250 });
  var pSum = new SB.Plot("sum", { title: "Everything on the air", xLabel: "Time (bits)", yLabel: "Amplitude (V)", xUnit: "bits", yUnit: "V", height: 250 });
  var pOut = new SB.Plot("out", { title: "After multiplying by the receiver's code", xLabel: "Time (bits)", yLabel: "Amplitude (V)", xUnit: "bits", yUnit: "V", height: 250, legend: true });
  var pLeak = new SB.Plot("leak", { title: "What each user adds to the bit averages", xLabel: "", yLabel: "Level (V)", yUnit: "V", height: 250 });
  var seed = 1;

  function parity(v) { var p = 0; while (v) { p ^= v & 1; v >>= 1; } return p; }
  // four codes of L chips, each +1 or -1
  function codes(kind, L) {
    // seeds chosen so that the interference between users is typical for random codes: 1 / sqrt(L)
    var rand = SB.signal.random({ 8: 1266, 16: 3605, 32: 87722 }[L]), rows = [1, 2, 4, 7], out = [];
    for (var u = 0; u < 4; u++) { var c = []; for (var i = 0; i < L; i++) c.push(kind === "walsh" ? (parity(rows[u] & i) ? -1 : 1) : (rand() < 0.5 ? -1 : 1)); out.push(c); }
    return out;
  }
  function steps(y, dt, add, scale) { var X = [], Y = []; y.forEach(function (v, i) { X.push(i * dt, (i + 1) * dt); Y.push(v * (scale || 1) + (add || 0), v * (scale || 1) + (add || 0)); }); return { x: X, y: Y }; }

  function update() {
    var L = +$("len").value, C = codes($("code").value, L), late = num("late"), rx = +ui.radio("rx"), sigma = num("noise");
    var users = [0, 1, 2, 3].map(function (i) { return { on: $("on" + (i + 1)).checked, amp: num("a" + (i + 1)), bits: $("b" + (i + 1)).value.replace(/[^01]/g, "") || "1" }; });
    var count = Math.max.apply(null, users.map(function (u) { return u.on ? u.bits.length : 1; })), n = count * L, noise = SB.signal.gaussian(SB.signal.random(seed));
    var signals = users.map(function (u, i) {
      var y = [], d = i === rx ? 0 : late;
      for (var j = 0; j < n; j++) { var p = (j - d + n) % n; y.push(u.on ? u.amp * (u.bits[Math.floor(p / L) % u.bits.length] === "1" ? 1 : -1) * C[i][p % L] : 0); }
      return y;
    });
    var sum = [], mix = [], avg = [], leak = [0, 0, 0, 0];
    for (var j = 0; j < n; j++) { sum.push(signals[0][j] + signals[1][j] + signals[2][j] + signals[3][j] + sigma * noise()); mix.push(sum[j] * C[rx][j % L]); }
    for (var b = 0; b < count; b++) {
      var a = 0, part = [0, 0, 0, 0];
      for (j = 0; j < L; j++) { a += mix[b * L + j]; for (var u = 0; u < 4; u++) part[u] += signals[u][b * L + j] * C[rx][j]; }
      avg.push(a / L); for (u = 0; u < 4; u++) leak[u] += Math.pow(part[u] / L, 2) / count;
    }
    leak = leak.map(Math.sqrt);

    var series = [];
    users.forEach(function (u, i) { var q = steps(signals[i].map(Math.sign), 1 / L, 3 - i, 0.33); series.push({ type: "line", name: "User " + (i + 1), noTip: true, color: u.on ? COLORS[i] : "#c3cbd6", width: 1.7, x: q.x, y: q.y }); });
    pUsers.draw({ x: [0, count], y: [-0.6, 3.6], noHover: true, yTicks: [0, 1, 2, 3].map(function (i) { return { at: 3 - i, text: "User " + (i + 1) }; }), series: series });
    var lim = SB.Plot.limit(Math.max(1, sum.reduce(function (m, v) { return Math.max(m, Math.abs(v)); }, 0))), q = steps(sum, 1 / L), o = steps(mix, 1 / L);
    pSum.draw({ x: [0, count], y: [-lim, lim], series: [{ type: "line", name: "Sum", color: "#7a4fd6", width: 1.6, x: q.x, y: q.y }] });
    var read = avg.map(function (v) { return v > 0 ? "1" : "0"; }), mid = avg.map(function (v, i) { return i + 0.5; }), m = steps(avg, 1);
    pOut.draw({ x: [0, count], y: [-lim, lim * 1.25], marks: { step: 1, text: read }, series: [{ type: "line", name: "Product", color: "#aeb7c2", width: 1.2, x: o.x, y: o.y },
      { type: "line", name: "Average over each bit", color: COLORS[rx], width: 3, x: m.x, y: m.y }] });
    var top = SB.Plot.limit(Math.max(0.5, Math.max.apply(null, leak)));
    pLeak.draw({ x: [0.4, 4.6], y: [0, top], xTicks: [1, 2, 3, 4].map(function (i) { return { at: i, text: "User " + i + (i - 1 === rx ? "\n(wanted)" : "") }; }),
      series: [{ type: "stem", name: "Other users", color: RED, width: 4, x: [1, 2, 3, 4], y: leak }].concat([{ type: "stem", name: "Wanted user", noTip: true, color: COLORS[rx], width: 4, x: [rx + 1], y: [leak[rx]] }]) });

    var want = users[rx], errors = read.filter(function (v, i) { return v !== want.bits[i % want.bits.length]; }).length, others = Math.sqrt(leak.reduce(function (s, v, i) { return s + (i === rx ? 0 : v * v); }, 0));
    ui.readout([["Receiver's code", C[rx].slice(0, 16).map(function (v) { return v > 0 ? "+" : "\u2212"; }).join("") + (L > 16 ? "\u2026" : "")], ["Bits read", read.join("")], ["Bit errors", want.on ? errors + " of " + count : "user is not sending"],
      ["Interference from the others", fmt(+others.toFixed(3)) + " V"], ["Processing gain", L + " (" + (10 * Math.log10(L)).toFixed(1) + " dB)"]]);
    ui.warn(!want.on ? "User " + (rx + 1) + " is switched off, so this receiver has nothing to read." : errors ? "User " + (rx + 1) + " is read wrongly. " + (others > leak[rx] ? "The other users are too strong for the codes to separate." : "Interference and noise together are too strong.") : "");
    var W = leak[rx];
    SB.math.live("\\hat b = \\operatorname{sign}\\!\\left(\\frac{1}{" + L + "}\\sum_{n=1}^{" + L + "} r[n]\\,c_" + (rx + 1) + "[n]\\right), \\quad \\text{wanted: } " + fmt(+W.toFixed(3)) + "\\text{ V}, \\quad \\text{others: } " + fmt(+others.toFixed(3)) + "\\text{ V}");
  }
  $("again").addEventListener("click", function () { seed++; ui.refresh(); });
  $("controls").addEventListener("reset", function () { seed = 1; });
  ui.init(update);
})();
