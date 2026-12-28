// Line Coding: the same bits as different voltage patterns. Times in ms, frequencies in kHz, levels in V.
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, SPB = 16;
  // Every code is written as two levels per bit: first half, second half.
  function each(bits, fn) { var out = []; bits.forEach(function (b, i) { var v = fn(b, i); out.push(v[0], v[1]); }); return out; }
  function ami(bits, one) { var last = -1; return each(bits, function (b) { if (b !== one) return [0, 0]; last = -last; return [last, last]; }); }
  // Swap long runs of zeros in AMI for patterns that break the alternation on purpose
  function b8zs(bits) {
    var out = [], last = -1;
    for (var i = 0; i < bits.length; i++) {
      if (bits.slice(i, i + 8).join("") === "00000000") { [0, 0, 0, last, -last, 0, -last, last].forEach(function (v) { out.push(v, v); }); i += 7; }
      else if (bits[i]) { last = -last; out.push(last, last); } else out.push(0, 0);
    }
    return out;
  }
  function hdb3(bits) {
    var out = [], last = -1, pulses = 0;
    for (var i = 0; i < bits.length; i++) {
      if (bits.slice(i, i + 4).join("") === "0000") {
        var p = pulses % 2 ? [0, 0, 0, last] : [-last, 0, 0, -last];
        p.forEach(function (v) { out.push(v, v); }); last = p[3]; pulses = 0; i += 3;
      } else if (bits[i]) { last = -last; pulses++; out.push(last, last); } else out.push(0, 0);
    }
    return out;
  }
  var CODES = [
    { id: "unrz", name: "Unipolar NRZ", rule: "1 is +V, 0 is no voltage", color: "#7a4fd6", fn: function (b) { return each(b, function (v) { return [v, v]; }); } },
    { id: "nrzl", name: "Polar NRZ-L", rule: "1 is +V, 0 is \u2212V", color: "#0a5fb4", fn: function (b) { return each(b, function (v) { v = v ? 1 : -1; return [v, v]; }); } },
    { id: "nrzi", name: "NRZI", rule: "a change means 1, no change means 0", color: "#00896f", fn: function (b) { var s = -1; return each(b, function (v) { if (v) s = -s; return [s, s]; }); } },
    { id: "rz", name: "Polar RZ", rule: "like NRZ-L, but back to zero after half a bit", color: "#b37a00", fn: function (b) { return each(b, function (v) { return [v ? 1 : -1, 0]; }); } },
    { id: "ami", name: "Bipolar AMI", rule: "0 is no voltage, 1s alternate between +V and \u2212V", color: "#c93677", fn: function (b) { return ami(b, 1); } },
    { id: "pseudo", name: "Pseudoternary", rule: "1 is no voltage, 0s alternate between +V and \u2212V", color: "#7a4fd6", fn: function (b) { return ami(b, 0); } },
    { id: "manch", name: "Manchester", rule: "1 goes up in the middle of the bit, 0 goes down", color: "#d9541e", fn: function (b) { return each(b, function (v) { return v ? [-1, 1] : [1, -1]; }); } },
    { id: "dman", name: "Differential Manchester", rule: "always changes in the middle; a change at the start means 0", color: "#00896f", fn: function (b) { var s = -1; return each(b, function (v) { if (!v) s = -s; var a = s; s = -s; return [a, s]; }); } },
    { id: "mlt3", name: "MLT-3", rule: "1 moves to the next level in 0, +V, 0, \u2212V; 0 stays", color: "#0a5fb4", fn: function (b) { var k = 0, seq = [0, 1, 0, -1]; return each(b, function (v) { if (v) k = (k + 1) % 4; return [seq[k], seq[k]]; }); } },
    { id: "b8zs", name: "B8ZS", rule: "AMI, with eight 0s replaced by 000VB0VB", color: "#b37a00", fn: b8zs },
    { id: "hdb3", name: "HDB3", rule: "AMI, with four 0s replaced by 000V or B00V", color: "#c93677", fn: hdb3 }
  ];
  CODES.forEach(function (c) {
    c.time = new SB.Plot(c.id + "T", { title: c.name, xLabel: "Time (ms)", yLabel: "Voltage (V)", xUnit: "ms", yUnit: "V", height: 170 });
    c.freq = new SB.Plot(c.id + "F", { title: c.name + " spectrum", xLabel: "Frequency (kHz)", yLabel: "Relative power density", xUnit: "kHz", height: 170 });
  });

  // Power density of long random data, averaged over many pieces. Frequency is in units of the bit rate.
  // Scaled so that polar NRZ starts at 1.
  function density(c) {
    if (c.psd) return c.psd;
    var rand = SB.signal.random(7), bits = [], i, size = 64 * SPB, f = [], p = [];
    for (i = 0; i < 16384; i++) bits.push(rand() < 0.5 ? 0 : 1);
    var h = c.fn(bits), x = new Float64Array(h.length * SPB / 2);
    for (i = 0; i < x.length; i++) x[i] = h[Math.floor(i / (SPB / 2))];
    var pieces = 0;
    for (var a = 0; a + size <= x.length; a += size / 2, pieces++) {
      var s = SB.signal.spectrum(x.subarray(a, a + size), SPB, { window: "hann" });
      for (i = 0; i <= 64 * 4; i++) { p[i] = (p[i] || 0) + s.power[i] / (i ? 2 : 1); f[i] = s.f[i]; }
    }
    // a Hann window spreads each line over 1.5 bins
    return c.psd = { f: f, p: p.map(function (v) { return v / pieces / (1.5 * SPB / size); }) };
  }
  function message(h) {
    var x = new Float64Array(h.length * SPB / 2); for (var i = 0; i < x.length; i++) x[i] = h[Math.floor(i / (SPB / 2))];
    var s = SB.signal.smooth(x, SPB), n = x.length, f = [], p = [];
    for (i = 0; s.f[i] <= 4; i++) { var A = s.amp[i] * n / (i ? 2 : 1); f.push(s.f[i]); p.push(A * A / (n * SPB)); }
    return { f: f, p: p };
  }

  function update() {
    var text = $("bits").value.replace(/[^01]/g, ""), bits = (text || "0").split("").map(Number), Rb = num("rate"), Tb = 1 / Rb, N = bits.length;
    var top = num("span"), random = $("data").value === "random", rows = "", shown = 0;
    CODES.forEach(function (c) {
      var on = $(c.id).checked; $(c.id + "T").hidden = $(c.id + "F").hidden = !on; if (!on) return;
      shown++;
      var h = c.fn(bits), x = [], y = [], i, dc = 0, run = 1, longest = 1, changes = 0;
      h.forEach(function (v, i) { x.push(i * Tb / 2, (i + 1) * Tb / 2); y.push(v, v); dc += v / h.length; if (i) { if (v === h[i - 1]) run++; else { run = 1; changes++; } longest = Math.max(longest, run); } });
      c.time.draw({ x: [0, N * Tb], y: [-1.3, 1.9], marks: { step: Tb, text: bits.map(String) }, series: [{ type: "line", color: c.color, x: x, y: y }] });
      var s = random ? density(c) : message(h), top1 = random ? 1.1 : SB.Plot.limit(s.p.reduce(function (a, b) { return Math.max(a, b); }, 0));
      c.freq.draw({ x: [0, top * Rb], y: [0, top1], series: [{ type: "line", color: c.color, x: s.f.map(function (f) { return f * Rb; }), y: s.p }] });
      rows += "<tr><td>" + c.name + "</td><td>" + c.rule + "</td><td>" + fmt(+dc.toFixed(2)) + " V</td><td>" + changes + "</td><td>" + fmt(longest / 2) + (longest === 2 ? " bit" : " bits") + "</td></tr>";
    });
    $("table").innerHTML = "<tr><th>Code</th><th>Rule</th><th>DC level</th><th>Changes</th><th>Longest time without a change</th></tr>" + rows;   // fixed text and numbers only
    var ones = bits.filter(Boolean).length;
    ui.readout([["Bits", N + " (" + ones + " ones, " + (N - ones) + " zeros)"], ["Time per bit", fmt(Tb) + " ms"], ["Time to send", fmt(N * Tb) + " ms"]]);
    ui.warn(!text ? "Type some bits (0 and 1) to send. A single 0 is used for now." : !shown ? "Choose at least one code to see its graphs." : "");
  }
  ui.init(update);
})();
