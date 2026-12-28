// Frequency Hopping: a shared key decides which channel comes next
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, TOTAL = 4000, SHOWN = 100, BLOCK = 100;
  var BLUE = "#0a5fb4", RED = "#c8321e", BUSY = "#b9c2cd", GRAY = "#8994a3";
  var pMap = new SB.Plot("map", { title: "Channel used at each hop", xLabel: "Hop number", yLabel: "Channel", height: 380, legend: true });
  var pLoss = new SB.Plot("loss", { title: "Packets lost as time goes on", xLabel: "Hop number", yLabel: "Packets lost (%)", yUnit: "%", height: 230, legend: true });
  var pUse = new SB.Plot("use", { title: "How often each channel is used", xLabel: "Channel", yLabel: "Packets", height: 230, legend: true });

  function update() {
    var N = +$("ch").value, key = num("key"), jam = $("jam").value, width = Math.min(num("width"), N), other = num("other"), adapt = $("adapt").checked, rx = $("rx").value, rate = num("rate");
    $("width").disabled = jam === "none"; $("widthRow").style.opacity = jam === "none" ? 0.45 : 1;
    var hop = SB.signal.random(key * 7919 + 1), guess = SB.signal.random(key * 7919 + 5000), world = SB.signal.random(99), start = Math.round((N - width) * 0.6);
    for (var i = 0; i < 5; i++) { hop(); guess(); world(); }                       // the first values of nearby keys are alike
    var good = []; for (i = 0; i < N; i++) good.push(i);
    var from = num("from"), ok = [[], []], bad = [[], []], busyX = [], busyY = [], used = new Array(N).fill(0), lost = new Array(N).fill(0), curve = [[], []], run = 0, missed = 0, clash = 0, least = Math.max(4, Math.ceil(N / 4));

    for (var t = 0; t < TOTAL; t++) {
      var c = good[Math.floor(hop() * good.length)], busy = new Set(), k;
      if (jam === "band") for (k = 0; k < width; k++) busy.add(start + k);
      else if (jam === "sweep") for (k = 0; k < width; k++) busy.add((Math.floor(t / 2) + k) % N);
      else if (jam === "random") while (busy.size < width) busy.add(Math.floor(world() * N));
      for (k = 0; k < other; k++) busy.add(Math.floor(world() * N));
      var heard = rx === "same" ? c : rx === "wrong" ? good[Math.floor(guess() * good.length)] : Math.floor(N / 2), hit = busy.has(c), miss = hit || heard !== c;
      used[c]++; if (hit) { clash++; } if (miss) { lost[c]++; missed++; run++; }
      if (t >= from && t < from + SHOWN) { var q = miss ? bad : ok; q[0].push(t); q[1].push(c); busy.forEach(function (b) { busyX.push(t); busyY.push(b); }); }
      if ((t + 1) % BLOCK === 0) { curve[0].push(t + 1 - BLOCK / 2); curve[1].push(run / BLOCK * 100); run = 0; }
      // the sender gets no reply after a clash, so it can stop using that channel
      if (adapt && hit && good.length > least) good.splice(good.indexOf(c), 1);
    }

    var r = Math.max(1.5, Math.min(4, 170 / N));
    pMap.draw({ x: [from - 1, from + SHOWN], y: [-1, N], noHover: true, series: [{ type: "scatter", name: "Busy with other signals", color: BUSY, r: r * 0.8, x: busyX, y: busyY },
      { type: "scatter", name: "Packet received", color: BLUE, r: r, x: ok[0], y: ok[1] }, { type: "scatter", name: "Packet lost", color: RED, r: r, x: bad[0], y: bad[1] }] });
    // expected loss when the sender uses all channels equally
    var free = (jam === "none" ? 1 : 1 - width / N) * Math.pow(1 - 1 / N, other), theory = (1 - (rx === "same" ? free : free / N)) * 100;
    var S = [{ type: "line", name: "Lost, per " + BLOCK + " hops", color: RED, x: curve[0], y: curve[1] }];
    S.push({ type: "line", name: "Expected without avoiding channels", color: GRAY, dash: true, x: [0, TOTAL], y: [theory, theory], noTip: true });
    pLoss.draw({ x: [0, TOTAL], y: [0, Math.max(20, Math.min(100, Math.ceil(Math.max(theory, Math.max.apply(null, curve[1])) / 20) * 20))], series: S });
    var idx = used.map(function (v, i) { return i; });
    pUse.draw({ x: [-1, N], y: [0, SB.Plot.limit(Math.max.apply(null, used))], series: [{ type: "stem", name: "Sent", color: BLUE, x: idx, y: used }, { type: "stem", name: "Lost", color: RED, x: idx, y: lost }] });

    var share = 100 - missed / TOTAL * 100;
    ui.readout([["Packets received", share.toFixed(1) + "%"], ["Expected without avoiding channels", (100 - theory).toFixed(1) + "%"], ["Clashes with other signals", (clash / TOTAL * 100).toFixed(1) + "%"], ["Channels still in use", good.length + " of " + N], ["Time per hop", fmt(+(1000 / rate).toPrecision(3)) + " ms"], ["Bandwidth covered", N + " MHz"]]);
    ui.warn(rx === "wrong" ? "The receiver has the wrong key, so it is usually on another channel. It gets a packet only by luck." : rx === "one" ? "This receiver stays on channel " + Math.floor(N / 2) + " and hears only the packets that happen to land there." :
      adapt && good.length === least && jam !== "none" ? "Avoiding channels has reached its limit: " + least + " channels must stay in use." : "");
    SB.math.live("P(\\text{lost}) = 1 - \\left(1 - \\frac{w}{N}\\right)\\left(1 - \\frac{1}{N}\\right)^{m}" + (rx === "same" ? "" : "\\frac{1}{N}") + " = " + theory.toFixed(1) + "\\%, \\quad N = " + N + ",\\ w = " + (jam === "none" ? 0 : width) + ",\\ m = " + other);
  }
  ui.init(update);
})();
