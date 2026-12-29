// Polar Plots: r as a function of the angle t, typed in MATLAB syntax
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt;
  var pPolar = new SB.Plot("polar", { title: "Polar plot", xLabel: "Angle (degrees)", yLabel: "r", height: 520, legend: true, polar: true });
  var pLine = new SB.Plot("line", { title: "r against angle", xLabel: "Angle (degrees)", yLabel: "r", xUnit: "\u00B0", height: 210 });

  var FN = { sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, sinh: 1, cosh: 1, tanh: 1, exp: 1, log: 1, log10: 1, log2: 1, sqrt: 1, abs: 1, sign: 1, floor: 1, ceil: 1, round: 1, mod: 2, min: 2, max: 2 };
  function mod(a, b) { return b === 0 ? a : a - b * Math.floor(a / b); }

  // Reads the equation into a function of t. The text is parsed here, never run as code.
  function parse(src) {
    var tok = [], re = /\s*(?:(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)|([A-Za-z]\w*)|(\.[*\/^]|[-+*\/^(),]))/y, m, i = 0;
    src = src.replace(/;\s*$/, "").replace(/\u2212/g, "-").replace(/\u03C0/g, "pi").trim();
    // "1.*t" is 1 .* t, as in MATLAB
    src = src.replace(/(\d)\.(?=[*\/^])/g, "$1 .");
    if (!src) throw new Error("Type an equation.");
    while (re.lastIndex < src.length) { var p = re.lastIndex; m = re.exec(src); if (!m) throw new Error("I can\u2019t read \u201C" + src.slice(p).trim()[0] + "\u201D."); tok.push(m[1] ? { n: parseFloat(m[1]) } : m[2] ? { id: m[2] } : { op: m[3].replace(".", "") }); }
    function op(s) { return tok[i] && tok[i].op === s; }
    function need(s) { if (!op(s)) throw new Error(s === ")" ? "A closing bracket ) is missing." : "Expected \u201C" + s + "\u201D."); i++; }
    // Each piece is { f: function of t, x: LaTeX, p: how tightly it binds (1 sum, 2 product, 3 power, 4 single) }
    function wrap(a, least) { return a.p < least ? "\\left(" + a.x + "\\right)" : a.x; }
    function sum() { var a = product(); while (op("+") || op("-")) { var s = tok[i++].op, b = product(); a = join(a, b, s); } return a; }
    function product() { var a = unary(); while (op("*") || op("/")) { var s = tok[i++].op, b = unary(); a = join(a, b, s); } return a; }
    // the same piece as program text for the Code panel: c[0] is Python, c[1] is MATLAB
    function code(a, least, i) { return a.p < least ? "(" + a.c[i] + ")" : a.c[i]; }
    function pair(a, b, left, right, ops) { return [0, 1].map(function (i) { return code(a, left, i) + ops[i] + code(b, right, i); }); }
    function minus(a) { return { f: function (t) { return -a.f(t); }, x: "-" + wrap(a, 2), p: 1, c: ["-" + code(a, 2, 0), "-" + code(a, 2, 1)] }; }
    function unary() { if (op("-")) { i++; return minus(unary()); } if (op("+")) { i++; return unary(); } return power(); }
    // MATLAB: -2^2 is -4, and 2^3^2 is (2^3)^2
    function power() { var a = atom(); while (op("^")) { i++; var neg = 1; while (op("-") || op("+")) { if (tok[i++].op === "-") neg = -neg; } var b = atom(); a = join(a, neg > 0 ? b : minus(b), "^"); } return a; }
    function join(a, b, s) {
      var f = a.f, g = b.f;
      if (s === "+") return { f: function (t) { return f(t) + g(t); }, x: a.x + " + " + (b.x[0] === "-" ? wrap(b, 2) : b.x), p: 1, c: pair(a, b, 1, b.x[0] === "-" ? 2 : 1, [" + ", " + "]) };
      if (s === "-") return { f: function (t) { return f(t) - g(t); }, x: a.x + " - " + wrap(b, 2), p: 1, c: pair(a, b, 1, 2, [" - ", " - "]) };
      if (s === "*") { var r = wrap(b, 2); return { f: function (t) { return f(t) * g(t); }, x: wrap(a, 2) + (/^[\d]|^\\frac|^\{/.test(r) ? " \\cdot " : "\\,") + r, p: 2, c: pair(a, b, 2, 3, [" * ", " .* "]) }; }
      if (s === "/") return { f: function (t) { return f(t) / g(t); }, x: "\\frac{" + a.x + "}{" + b.x + "}", p: 2, c: pair(a, b, 2, 3, [" / ", " ./ "]) };
      return { f: function (t) { return Math.pow(f(t), g(t)); }, x: a.trig && /^\d+$/.test(b.x) ? a.trig + "^{" + b.x + "}" + a.arg : "{" + wrap(a, 4) + "}^{" + b.x + "}", p: 3, c: pair(a, b, 4, 4, ["**", ".^"]) };
    }
    function atom() {
      var k = tok[i++];
      if (!k) throw new Error("The equation stops too early.");
      if ("n" in k) return { f: function () { return k.n; }, x: String(k.n).replace(/e\+?(-?\d+)/, " \\cdot 10^{$1}"), p: /e/.test(k.n) ? 2 : 4, c: [String(k.n), String(k.n)] };
      if (k.op === "(") { var a = sum(); need(")"); return a; }
      if (k.op) throw new Error("Something is missing before \u201C" + k.op + "\u201D.");
      if (k.id === "t" || k.id === "theta") return { f: function (t) { return t; }, x: "t", p: 4, c: ["t", "t"] };
      if (k.id === "pi") return { f: function () { return Math.PI; }, x: "\\pi", p: 4, c: ["np.pi", "pi"] };
      if (!Object.prototype.hasOwnProperty.call(FN, k.id)) throw new Error("I don\u2019t know \u201C" + k.id + "\u201D. Use t for the angle.");
      if (!op("(")) throw new Error("Write " + k.id + " with brackets, such as " + k.id + "(t).");
      i++; var x = sum(), y = null;
      if (FN[k.id] === 2) { need(","); y = sum(); }
      need(")");
      var f = k.id === "mod" ? mod : k.id === "round" ? function (v) { return Math.sign(v) * Math.round(Math.abs(v)); } : Math[k.id];
      var out = { f: y ? function (t) { return f(x.f(t), y.f(t)); } : function (t) { return f(x.f(t)); }, p: 4 }, arg = "\\left(" + x.x + (y ? ",\\, " + y.x : "") + "\\right)";
      var special = { sqrt: "\\sqrt{" + x.x + "}", abs: "\\left|" + x.x + "\\right|", exp: "e^{" + x.x + "}", floor: "\\left\\lfloor " + x.x + "\\right\\rfloor", ceil: "\\left\\lceil " + x.x + "\\right\\rceil" };
      var name = { asin: "\\arcsin", acos: "\\arccos", atan: "\\arctan", log: "\\ln", log10: "\\log_{10}", log2: "\\log_{2}", sign: "\\operatorname{sgn}", round: "\\operatorname{round}", mod: "\\operatorname{mod}" }[k.id] || "\\" + k.id;
      var np = { asin: "arcsin", acos: "arccos", atan: "arctan", min: "minimum", max: "maximum" }[k.id] || k.id;
      out.c = [k.id === "round" ? "(np.sign(" + x.c[0] + ") * np.floor(np.abs(" + x.c[0] + ") + 0.5))" : "np." + np + "(" + x.c[0] + (y ? ", " + y.c[0] : "") + ")", k.id + "(" + x.c[1] + (y ? ", " + y.c[1] : "") + ")"];
      out.x = special[k.id] || name + arg;
      if (k.id === "exp") out.p = 3; else if (!special[k.id]) { out.p = 3; if (/^(sin|cos|tan|sinh|cosh|tanh)$/.test(k.id)) { out.trig = name; out.arg = arg; } }
      return out;
    }
    var out = sum();
    if (tok[i]) throw new Error(tok[i].op === ")" ? "There is an extra closing bracket )." : tok[i].op ? "I can\u2019t read \u201C" + tok[i].op + "\u201D there." : "Use * to multiply, such as 2*t.");
    return out;
  }

  var last = null;
  function update() {
    var ex = $("ex"), eq = $("eq").value; ex.value = ""; Array.prototype.forEach.call(ex.options, function (o) { if (o.value && o.value === eq) ex.value = eq; });
    var eqn, f, err = "";
    try { eqn = last = parse(eq); } catch (e) { err = e.message; eqn = last; }   // while typing, keep the last good curve
    if (!eqn) return ui.warn(err);
    SB.equation = eqn.c;      // for the Code panel
    f = eqn.f; SB.math.live("r(t) = " + eqn.x);
    var turns = num("turns"), n = Math.ceil(1440 * turns), X = [], R = [], big = [];
    for (var i = 0; i <= n; i++) { var r = f(i / n * turns * 2 * Math.PI); X.push(i / n * turns * 360); R.push(isFinite(r) ? r : NaN); if (isFinite(r)) big.push(Math.abs(r)); }
    big.sort(function (a, b) { return a - b; });
    var max = big.length ? big[big.length - 1] : 1, p90 = big.length ? big[Math.floor(big.length * 0.9)] : 1, cut = p90 > 0 && max > 8 * p90;
    var lim = SB.Plot.limit((cut ? 2 * p90 : max) / 1.08);
    pPolar.draw({ x: [0, 1], y: [0, 1], limit: lim, series: [{ type: "line", name: "r \u2265 0", color: "#0a5fb4", x: X, y: R.map(function (v) { return v >= 0 ? v : NaN; }) },
      { type: "line", name: "r < 0 (drawn on the opposite side)", color: "#c8321e", x: X, y: R.map(function (v) { return v < 0 ? v : NaN; }) }] });
    var lo = R.reduce(function (a, v) { return v < a ? v : a; }, 0), hi = R.reduce(function (a, v) { return v > a ? v : a; }, 0), ok = X.map(function (_, i) { return i; }).filter(function (i) { return isFinite(R[i]); });
    pLine.draw({ x: [0, turns * 360], y: [lo < 0 ? -lim : 0, hi > 0 ? lim : 0.1 * lim], series: [{ type: "line", color: "#0a5fb4", x: ok.map(function (i) { return X[i]; }), y: ok.map(function (i) { return R[i]; }) }] });
    function extreme(v) { return !isFinite(v) ? "none" : cut && Math.abs(v) > lim ? (v < 0 ? "very large, negative" : "very large") : fmt(v); }
    ui.readout([["Largest r", extreme(R.reduce(function (a, v) { return v > a ? v : a; }, -Infinity))], ["Smallest r", extreme(R.reduce(function (a, v) { return v < a ? v : a; }, Infinity))], ["Range of t", "0 to " + fmt(turns * 2) + "\u03C0"]]);
    ui.warn(err ? err + " The graph shows the last equation that worked." : !big.length ? "This equation has no real values." : cut ? "r grows without limit at some angles, so the outer part is not shown." : "");
  }
  $("ex").addEventListener("input", function (e) { e.stopPropagation(); if (this.value) { $("eq").value = this.value; $("turns").value = this.options[this.selectedIndex].getAttribute("data-turns"); ui.refresh(); } });

  ui.init(update);
})();
