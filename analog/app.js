// Analog Modulation of a tone: AM, DSB-SC and FM
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, PI = Math.PI;
  function time(id, title) { return new SB.Plot(id, { title: title, xLabel: "Time (s)", yLabel: "Amplitude (V)", xUnit: "s", yUnit: "V", height: 210, legend: true }); }
  function freq(id, title) { return new SB.Plot(id, { title: title, xLabel: "Frequency (Hz)", yLabel: "Amplitude (V)", xUnit: "Hz", yUnit: "V", height: 210, legend: true }); }
  var mt = time("mt", "Message"), mf = freq("mf", "Message spectrum"), ct = time("ct", "Carrier"), cf = freq("cf", "Carrier spectrum"),
    st = time("st", "Modulated signal"), sf = freq("sf", "Modulated spectrum");

  function update() {
    var type = ui.radio("type"), Am = num("am"), fm = num("fm"), Ac = num("ac"), fc = num("fc"), kf = num("kf");
    var fs = Math.round(num("fs")), dur = Math.round(num("dur")), dev = kf * Am, beta = dev / fm, m = Am / Ac;
    var msg = function (t) { return Am * Math.sin(2 * PI * fm * t); }, car = function (t) { return Ac * Math.sin(2 * PI * fc * t); };
    var out = {
      am: function (t) { return (Ac + msg(t)) * Math.sin(2 * PI * fc * t); },
      dsb: function (t) { return msg(t) * car(t); },
      fm: function (t) { return Ac * Math.sin(2 * PI * fc * t + beta * (1 - Math.cos(2 * PI * fm * t))); }
    }[type];
    var env = { am: function (t) { return Math.abs(Ac + msg(t)); }, dsb: function (t) { return Math.abs(Ac * msg(t)); }, fm: function () { return Ac; } }[type];
    var peak = { am: Ac + Am, dsb: Ac * Am, fm: Ac }[type];
    var bw = type === "fm" ? 2 * (dev + fm) : 2 * fm, top = fs / 2 * num("span") / 100;

    var n = Math.min(40000, Math.ceil(dur * (fc + dev) * 24));
    function pair(pt, pf, fn, lim, color, name, extra) {
      var c = SB.signal.sample(fn, n + 1, dur / n), sp = SB.signal.spectrum(SB.signal.sample(fn, fs * dur, 1 / fs).y, fs);
      lim = SB.Plot.limit(lim);
      pt.draw({ x: [0, dur], y: [-lim, lim], series: [{ type: "line", name: name, color: color, width: 1.5, x: c.t, y: c.y }].concat(extra ? extra(c.t) : []) });
      pf.draw({ x: [0, top], y: [0, SB.Plot.limit(sp.amp.reduce(function (a, b) { return Math.max(a, b); }, 0))], snap: "peak",
        series: [{ type: "stem", name: name, color: color, x: sp.f, y: sp.amp }] });
      return sp;
    }
    pair(mt, mf, msg, Am, "#7a4fd6", "Message");
    pair(ct, cf, car, Ac, "#b37a00", "Carrier");
    var sp = pair(st, sf, out, peak, "#0a5fb4", { am: "AM", dsb: "DSB-SC", fm: "FM" }[type], function (t) {
      if (!$("env").checked) return [];
      var up = t.map(env);
      return [{ type: "line", name: "Envelope", color: "#d9541e", dash: true, x: t, y: up }, { type: "line", name: "Envelope, lower", noLegend: true, noTip: true, color: "#d9541e", dash: true, x: t, y: up.map(function (v) { return -v; }) }];
    });

    $("kf").disabled = type !== "fm"; $("kfRow").style.opacity = type === "fm" ? 1 : 0.45;
    var w1 = SB.math.wave(1, fm, 0), wc = SB.math.wave(1, fc, 0), carrier = "2\\pi \\cdot " + fmt(fc) + "\\,t";
    SB.math.live("s(t) = " + {
      am: "\\big[" + fmt(Ac) + " + " + SB.math.wave(Am, fm, 0) + "\\big]\\," + wc,
      dsb: SB.math.wave(Am, fm, 0) + "\\times " + SB.math.wave(Ac, fc, 0),
      fm: (Ac === 1 ? "" : fmt(Ac)) + "\\sin\\!\\big(" + carrier + " + " + fmt(beta) + "\\,[1 - " + w1.replace("\\sin", "\\cos") + "]\\big)"
    }[type]);
    $("law").textContent = { am: "The message is added to the carrier amplitude, so it shapes the envelope.",
      dsb: "The message multiplies the carrier.",
      fm: "The message moves the carrier frequency up and down. The amplitude stays the same." }[type];

    var P = sp.power.reduce(function (a, b) { return a + b; }, 0), rows = [];
    if (type === "am") rows = [["Modulation index", (m * 100).toFixed(0) + "%"], ["Sidebands", fmt(fc - fm) + " and " + fmt(fc + fm) + " Hz"], ["Power in the sidebands", (100 * m * m / (2 + m * m)).toFixed(1) + "%"]];
    if (type === "dsb") rows = [["Sidebands", fmt(fc - fm) + " and " + fmt(fc + fm) + " Hz"], ["Power in the sidebands", Am ? "100%" : "no signal"]];
    if (type === "fm") rows = [["Modulation index \u03B2", fmt(beta)], ["Peak deviation", fmt(dev) + " Hz"]];
    rows.push([type === "fm" ? "Bandwidth (Carson\u2019s rule)" : "Bandwidth", fmt(bw) + " Hz"], ["Average power (1 \u03A9)", fmt(P) + " W"]);
    ui.readout(rows);

    var w = [];
    if (fc + bw / 2 >= fs / 2) w.push("Aliasing: the modulated signal reaches " + fmt(fc + bw / 2) + " Hz, but this sampling rate only covers frequencies below " + fmt(fs / 2) + " Hz. Raise the sampling rate.");
    if (type === "am" && m > 1) w.push("Overmodulated: the message is larger than the carrier, so the envelope no longer follows it.");
    if (fc - bw / 2 <= 0) w.push("The lower sidebands reach 0 Hz and fold back. Raise the carrier frequency.");
    ui.warn(w.join(" "));
  }
  ui.init(update);
})();
