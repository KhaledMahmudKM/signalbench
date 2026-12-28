// Digital Modulation: ASK, PSK and FSK, binary or 4-ary. Times in ms, frequencies in kHz.
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, PI = Math.PI;
  function time(id, title) { return new SB.Plot(id, { title: title, xLabel: "Time (ms)", yLabel: "Amplitude (V)", xUnit: "ms", yUnit: "V", height: 200 }); }
  function freq(id, title) { return new SB.Plot(id, { title: title, xLabel: "Frequency (kHz)", yLabel: "Amplitude (V)", xUnit: "kHz", yUnit: "V", height: 200 }); }
  var P = {
    data: [time("bt", "Binary data"), freq("bf", "Binary data spectrum"), "#7a4fd6"],
    ask: [time("at", "ASK signal"), freq("af", "ASK spectrum"), "#b37a00"],
    psk: [time("pt", "PSK signal"), freq("pf", "PSK spectrum"), "#0a5fb4"],
    fsk: [time("ft", "FSK signal"), freq("kt", "FSK spectrum"), "#c93677"]
  };
  // Neighbouring symbols differ in one bit only (Gray code).
  var SYMBOLS = { 2: ["0", "1"], 4: ["00", "01", "11", "10"] };
  var PHASE = { 2: [180, 0], 4: [45, 135, 225, 315] };

  function bits() {
    if (ui.radio("src") === "bits") return $("bits").value.replace(/[^01]/g, "");
    return Array.prototype.map.call(new TextEncoder().encode($("txt").value), function (b) { return ("0000000" + b.toString(2)).slice(-8); }).join("");
  }

  function update() {
    var M = +ui.radio("level"), k = M === 4 ? 2 : 1, text = bits(), padded = text.length % k ? text + "0" : text;
    var Rb = num("rb"), Rs = Rb / k, fc = Rs * num("cps"), A = num("amp"), low = num("low") / 100, ratio = num("ff"), fs = fc * num("spc");
    var names = SYMBOLS[M], level = names.map(function (_, i) { return A * (low + (1 - low) * i / (M - 1)); }), phase = PHASE[M],
      tone = names.map(function (_, i) { return fc * (1 + (ratio - 1) * i / (M - 1)); });
    var isText = ui.radio("src") === "text";
    $("txt").disabled = !isText; $("bits").disabled = isText;
    $("sent").textContent = text ? text.replace(isText ? /(.{8})/g : /(.{4})/g, "$1 ") : "none";

    var map = "<tr><th>Bits</th><th>ASK</th><th>PSK</th><th>FSK</th></tr>";
    names.forEach(function (s, i) { map += "<tr><td>" + s + "</td><td>" + fmt(+level[i].toFixed(2)) + " V</td><td>" + phase[i] + "\u00B0</td><td>" + fmt(+tone[i].toFixed(2)) + " kHz</td></tr>"; });
    $("map").innerHTML = map;   // built from numbers only

    var sym = []; for (var i = 0; i < padded.length; i += k) sym.push(names.indexOf(padded.substr(i, k)));
    var Ts = 1 / Rs, dur = sym.length * Ts, shown = dur * num("tspan") / 100, top = fs / 2 * num("span") / 100;
    // FSK phase carries on from one symbol to the next, so the wave has no jumps
    var start = [], acc = 0; sym.forEach(function (s) { start.push(acc); acc += tone[s] * Ts; });
    function at(t) { return Math.min(sym.length - 1, Math.floor(t * Rs + 1e-9)); }
    var wave = {
      data: function (t) { return +padded[Math.min(padded.length - 1, Math.floor(t * Rb + 1e-9))]; },
      ask: function (t) { return level[sym[at(t)]] * Math.sin(2 * PI * fc * t); },
      psk: function (t) { return A * Math.sin(2 * PI * fc * t + phase[sym[at(t)]] * PI / 180); },
      fsk: function (t) { var n = at(t); return A * Math.sin(2 * PI * (start[n] + tone[sym[n]] * (t - n * Ts))); }
    };
    var n = Math.min(40000, Math.max(1000, Math.ceil(shown * fc * ratio * 30))), N = Math.round(sym.length * num("cps") * num("spc"));

    Object.keys(P).forEach(function (key) {
      var p = P[key], data = key === "data", series = [], spec = [], max = 0;
      if (sym.length) {
        var c = data ? { t: [], y: [] } : SB.signal.sample(wave[key], n + 1, shown / n);
        if (data) for (var i = 0; i < padded.length; i++) { c.t.push(i / Rb, (i + 1) / Rb); c.y.push(+padded[i], +padded[i]); }
        series = [{ type: "line", color: p[2], width: data ? 2 : 1.5, x: c.t, y: c.y }];
        var s = SB.signal.smooth(SB.signal.sample(wave[key], N, 1 / fs).y, fs);
        max = s.amp.reduce(function (a, b) { return Math.max(a, b); }, 0);
        spec = [{ type: "line", color: p[2], width: 1.5, x: s.f, y: s.amp }];
      }
      p[0].draw({ x: [0, shown || 1], y: data ? [-0.2, 1.5] : [-1.2 * A, 1.6 * A], series: series,
        marks: data ? { step: 1 / Rb, text: padded.split("") } : { step: Ts, text: sym.map(function (v) { return names[v]; }) } });
      p[1].draw({ x: [0, top], y: [0, SB.Plot.limit(max)], series: spec, snap: "peak" });
    });

    ui.readout([["Symbol rate", fmt(Rs) + " ksymbol/s"], ["Carrier frequency", fmt(fc) + " kHz"], ["Sampling rate", fmt(fs) + " kHz"],
      ["Bandwidth, ASK and PSK (null to null)", fmt(2 * Rs) + " kHz"], ["Bandwidth, FSK (approx.)", fmt(2 * Rs + tone[M - 1] - tone[0]) + " kHz"], ["Time to send", fmt(dur) + " ms"]]);
    var w = [];
    if (!text) w.push(isText ? "Type some text to send." : "Type some bits (0 and 1) to send.");
    if (padded !== text) w.push("4-ary needs an even number of bits, so one 0 was added at the end.");
    if (tone[M - 1] + Rs >= fs / 2) w.push("Aliasing: the FSK signal reaches past half the sampling rate. Use more samples per cycle.");
    ui.warn(w.join(" "));
  }
  ui.init(update);
})();
