// Direct Sequence Spread Spectrum. Times in ms, frequencies in kHz.
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt;
  function time(id, title, legend) { return new SB.Plot(id, { title: title, xLabel: "Time (ms)", yLabel: "Amplitude (V)", xUnit: "ms", yUnit: "V", height: 190, legend: legend }); }
  function freq(id, title, legend) { return new SB.Plot(id, { title: title, xLabel: "Frequency (kHz)", yLabel: "Amplitude (V)", xUnit: "kHz", yUnit: "V", height: 190, legend: legend }); }
  var dT = time("dt", "Data bits"), dF = freq("df", "Data spectrum"), cT = time("ct", "PN code"), cF = freq("cf", "PN code spectrum"),
    sT = time("st", "Signal on the air"), sF = freq("sf", "Spectrum on the air"), rT = time("rt", "Despread at the receiver", true), rF = freq("rf", "Despread spectrum", true);

  function clean(id, spare) { return $(id).value.replace(/[^01]/g, "") || spare; }
  function pm(bit) { return bit === "1" ? 1 : -1; }

  function update() {
    var data = clean("data", "1"), pn = clean("pn", "1"), L = pn.length, spc = num("spc"), Rb = num("rate") / 1000, Rc = Rb * L, fs = Rc * spc, jam = num("jam"), rx = $("rx").value;
    var N = data.length * L * spc, t = new Float64Array(N), d = new Float64Array(N), c = new Float64Array(N), air = new Float64Array(N), out = new Float64Array(N);
    for (var i = 0; i < N; i++) {
      var chip = Math.floor(i / spc), j = chip % L;
      t[i] = i / fs; d[i] = pm(data[Math.floor(chip / L)]); c[i] = pm(pn[j]);
      air[i] = d[i] * c[i] + jam * Math.sin(2 * Math.PI * Rc / 4 * (i + 0.5) / fs);
      // receiver's copy of the code; "other" flips every second chip
      var local = rx === "late" ? pm(pn[(j + L - 1) % L]) : rx === "other" ? c[i] * (j % 2 ? -1 : 1) : c[i];
      out[i] = air[i] * local;
    }
    // average over each bit, then decide
    var avgT = [], avg = [], got = "", per = L * spc;
    for (var b = 0; b < data.length; b++) {
      var s = 0; for (i = 0; i < per; i++) s += out[b * per + i];
      s /= per; avg.push(s); avgT.push((b + 0.5) / Rb); got += s > 0.1 ? "1" : s < -0.1 ? "0" : "?";
    }
    var errors = 0; for (b = 0; b < data.length; b++) if (got[b] !== data[b]) errors++;

    var dur = data.length / Rb, shown = dur * num("tspan") / 100, top = fs / 2 * num("span") / 100;
    function steps(y) { var X = new Float64Array(2 * N), Y = new Float64Array(2 * N); for (var i = 0; i < N; i++) { X[2 * i] = i / fs; X[2 * i + 1] = (i + 1) / fs; Y[2 * i] = Y[2 * i + 1] = y[i]; } return { x: X, y: Y }; }
    function pair(pt, pf, y, color, marks, name, extra, lines) {
      var q = steps(y), max = y.reduce(function (m, v) { return Math.max(m, Math.abs(v)); }, 1);
      pt.draw({ x: [0, shown], y: [-1.15 * max, 1.6 * max], marks: marks, series: [{ type: "line", name: name, color: color, width: 1.5, x: q.x, y: q.y }].concat(extra || []) });
      var s = lines ? SB.signal.spectrum(y, fs) : SB.signal.smooth(y, fs);
      pf.draw({ x: [0, top], y: [0, SB.Plot.limit(s.amp.reduce(function (a, v) { return Math.max(a, v); }, 0))], snap: "peak", series: [{ type: lines ? "stem" : "line", name: name, color: color, width: 1.5, x: s.f, y: s.amp }] });
    }
    var bitsM = { step: 1 / Rb, text: data.split("") }, all = ""; for (b = 0; b < data.length; b++) all += pn;
    pair(dT, dF, d, "#7a4fd6", bitsM);
    pair(cT, cF, c, "#b37a00", { step: 1 / Rc, text: all.split("") }, "", null, true);
    pair(sT, sF, air, "#c93677");
    pair(rT, rF, out, "#0a5fb4", { step: 1 / Rb, text: got.split("") }, "Despread", [{ type: "dots", name: "Average over each bit", color: "#c8321e", x: avgT, y: avg }]);

    ui.readout([["Bits received", got], ["Bit errors", errors + " of " + data.length], ["Chip rate", fmt(Rc) + " kchip/s"], ["Processing gain", L + "\u00D7 (" + (10 * Math.log10(L)).toFixed(1) + " dB)"]]);
    var w = [];
    if (!/[01]/.test($("data").value) || !/[01]/.test($("pn").value)) w.push("Data and PN code need at least one 0 or 1; a single 1 is used for now.");
    if (rx !== "same" && L < 2) w.push("With a one-chip code, every receiver code is the same.");
    ui.warn(w.join(" "));
  }
  ui.init(update);
})();
