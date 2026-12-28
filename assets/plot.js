// plot.js: canvas plots with axes, hover read-out, and PNG, SVG and CSV export.
// Usage:  var p = new SB.Plot("elementId", { title, xLabel, yLabel });
// Add legend: true to always keep a legend line, so the page never shifts.
//         p.draw({ x:[min,max], y:[min,max], series:[{ type, name, x, y, color }] });
// Series types: "line", "stem", "dots".
window.SB = window.SB || {};

SB.Plot = (function () {
  "use strict";
  var FONT = "'IBM Plex Sans', system-ui, sans-serif";
  var INK = "#3d4753", GRID = "#e1e5ea", AXIS = "#8994a3";

  function niceStep(span, target) {
    var raw = span / target, p = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / p;
    return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * p;
  }
  function fmt(v) {
    if (Math.abs(v) < 1e-9) return "0";
    var a = Math.abs(v);
    return String(+v.toFixed(a >= 1000 ? 1 : a >= 100 ? 2 : a >= 1 ? 3 : 4));
  }
  function nearest(xs, v) {
    var lo = 0, hi = xs.length - 1;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (xs[m] < v) lo = m; else hi = m; }
    return v - xs[lo] < xs[hi] - v ? lo : hi;
  }

  // snap: "peak" makes the hover jump to the tallest point close by
  function peakNear(s, at, reach) {
    var best = at, h = 0, i;
    for (i = 0; i < s.y.length; i++) h = Math.max(h, s.y[i]);
    h *= 1e-3;
    for (i = 0; i < s.x.length; i++) if (Math.abs(s.x[i] - at) <= reach && s.y[i] > h) { h = s.y[i]; best = s.x[i]; }
    return best;
  }

  // Stands in for a canvas context and writes SVG instead, so the saved SVG comes
  // from exactly the same drawing code as the screen. It covers only what is used here.
  function SvgContext(w, h) {
    var body = [], defs = [], stack = [], path = [], rect = null, meter = document.createElement("canvas").getContext("2d");
    var st = { move: "", clip: "", dash: "" };
    function r(v) { return Math.round(v * 100) / 100; }
    function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    var c = this;
    c.globalAlpha = 1; c.lineWidth = 1; c.textAlign = "left"; c.textBaseline = "alphabetic";
    function extra() { return (st.move ? ' transform="' + st.move + '"' : "") + (st.clip ? ' clip-path="url(#' + st.clip + ')"' : "") + (c.globalAlpha < 1 ? ' opacity="' + c.globalAlpha + '"' : ""); }
    c.save = function () { stack.push({ move: st.move, clip: st.clip, dash: st.dash }); };
    c.restore = function () { st = stack.pop(); };
    c.translate = function (x, y) { st.move += "translate(" + r(x) + " " + r(y) + ")"; };
    c.rotate = function (a) { st.move += "rotate(" + r(a * 180 / Math.PI) + ")"; };
    c.setLineDash = function (d) { st.dash = d.join(" "); };
    c.beginPath = function () { path = []; rect = null; };
    c.moveTo = function (x, y) { path.push(["M", r(x), r(y)]); };
    c.lineTo = function (x, y) {
      // Dense waves put many points on one pixel column: keep only the turning points.
      var p = [ "L", Math.round(x * 10) / 10, r(y)], a = path[path.length - 1], b = path[path.length - 2];
      if (a && b && a[0] === "L" && a[1] === p[1] && b[1] === p[1] && (a[2] - b[2]) * (p[2] - a[2]) >= 0) path.pop();
      path.push(p);
    };
    c.arc = function (x, y, rad) { path.push(["O", r(x), r(y), r(rad)]); };
    c.rect = function (x, y, w2, h2) { rect = 'x="' + r(x) + '" y="' + r(y) + '" width="' + r(w2) + '" height="' + r(h2) + '"'; };
    c.clip = function () { st.clip = "clip" + (defs.length + 1); defs.push('<clipPath id="' + st.clip + '"><rect ' + rect + "/></clipPath>"); };
    function d() { return path.map(function (p) { return p[0] + p[1] + " " + p[2]; }).join(""); }
    c.stroke = function () {
      body.push('<path d="' + d() + '" fill="none" stroke="' + c.strokeStyle + '" stroke-width="' + c.lineWidth + '" stroke-linejoin="round"' + (st.dash ? ' stroke-dasharray="' + st.dash + '"' : "") + extra() + "/>");
    };
    c.fill = function () { path.forEach(function (p) { if (p[0] === "O") body.push('<circle cx="' + p[1] + '" cy="' + p[2] + '" r="' + p[3] + '" fill="' + c.fillStyle + '"' + extra() + "/>"); }); };
    c.fillRect = function (x, y, w2, h2) { body.push('<rect x="' + r(x) + '" y="' + r(y) + '" width="' + r(w2) + '" height="' + r(h2) + '" fill="' + c.fillStyle + '"' + extra() + "/>"); };
    c.measureText = function (t) { meter.font = c.font; return meter.measureText(t); };
    c.fillText = function (t, x, y) {
      var size = parseFloat(c.font.match(/([\d.]+)px/)[1]);
      // shift by hand: Word and some editors ignore SVG baseline settings
      y += { top: 0.8, middle: 0.35, bottom: -0.2 }[c.textBaseline] * size || 0;
      body.push('<text x="' + r(x) + '" y="' + r(y) + '" font-size="' + size + '"' + (/600/.test(c.font) ? ' font-weight="600"' : "") +
        ' text-anchor="' + ({ center: "middle", right: "end" }[c.textAlign] || "start") + '" fill="' + c.fillStyle + '"' + extra() + ">" + esc(t) + "</text>");
    };
    c.toString = function () {
      return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" font-family="\'IBM Plex Sans\', \'Segoe UI\', Arial, sans-serif">' +
        "<defs>" + defs.join("") + "</defs>\n" + body.join("\n") + "\n</svg>\n";
    };
  }

  function Plot(id, opts) {
    var self = this, root = document.getElementById(id);
    this.o = opts; this.spec = null; this.hover = null;
    root.className = "scope-block";
    root.innerHTML =
      '<div class="scope-label"><span></span><div class="tools"><button type="button" class="mini-btn">Copy</button><button type="button" class="mini-btn">PNG</button><button type="button" class="mini-btn">SVG</button><button type="button" class="mini-btn">CSV</button></div></div>' +
      '<div class="legend"></div>' +
      '<div class="screen-wrap"><canvas role="img"></canvas><div class="tip" hidden></div></div>';
    root.querySelector(".scope-label span").textContent = opts.title;
    this.cv = root.querySelector("canvas");
    this.cv.style.height = (opts.height || 220) + "px";
    this.cv.setAttribute("aria-label", opts.title);
    this.legend = root.querySelector(".legend");
    this.tip = root.querySelector(".tip");
    var b = root.querySelectorAll("button");
    [["Copy graph as an image", "copy"], ["Save graph as a PNG image", "png"], ["Save graph as an SVG drawing", "svg"], ["Save data as a CSV file", "csv"]].forEach(function (d, i) {
      b[i].title = d[0]; b[i].setAttribute("aria-label", d[0] + ": " + opts.title);
      b[i].addEventListener("click", function () { self[d[1]](b[i]); });
    });
    this.cv.addEventListener("pointermove", function (e) {
      var r = self.cv.getBoundingClientRect(); self.hover = e.clientX - r.left; self.hoverY = e.clientY - r.top; self.paint();
    });
    this.cv.addEventListener("pointerleave", function () { self.hover = null; self.paint(); });
    new ResizeObserver(function () { self.paint(); }).observe(this.cv);
    if (document.fonts) document.fonts.ready.then(function () { self.paint(); });
  }

  Plot.prototype.draw = function (spec) {
    this.spec = spec;
    var named = spec.series.filter(function (s) { return s.name && !s.noLegend; });
    this.legend.textContent = "";
    var show = this.o.legend || named.length > 1;
    this.legend.hidden = !show;
    if (show) named.forEach(function (s) {
      var i = document.createElement("span"), k = document.createElement("i");
      k.style.background = s.color; if (s.type === "dots") k.className = "dot"; if (s.dash) { k.style.background = "none"; k.style.borderTop = "2px dashed " + s.color; }
      i.appendChild(k); i.appendChild(document.createTextNode(s.name)); this.appendChild(i);
    }, this.legend);
    this.paint();
  };

  Plot.prototype.paint = function () {
    var sp = this.spec; if (!sp) return;
    var cv = this.cv, d = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    if (!W) return;
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    var c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    this.render(c, W, H, this.hover, this.tip);
  };

  // Draw axes and series into any canvas context (screen or saved image).
  Plot.prototype.render = function (c, W, H, hx, tip) {
    var sp = this.spec;
    var L = 58, R = 20, T = 12, B = 38, x0 = sp.x[0], x1 = sp.x[1], y0 = sp.y[0], y1 = sp.y[1];
    function X(v) { return L + (v - x0) / (x1 - x0) * (W - L - R); }
    function Y(v) { return H - B - (v - y0) / (y1 - y0) * (H - T - B); }

    c.font = "12px " + FONT; c.lineWidth = 1; c.fillStyle = INK;
    if (this.o.polar) return this.renderPolar(c, W, H, hx, tip);
    var s = niceStep(x1 - x0, Math.max(3, W / 85)), v;
    c.textAlign = "center"; c.textBaseline = "top";
    for (v = Math.ceil(x0 / s - 1e-9) * s; v <= x1 + s * 1e-6; v += s) {
      c.strokeStyle = GRID; c.beginPath(); c.moveTo(X(v), T); c.lineTo(X(v), H - B); c.stroke();
      c.fillText(fmt(v), X(v), H - B + 5);
    }
    s = niceStep(y1 - y0, H / 48);
    c.textAlign = "right"; c.textBaseline = "middle";
    for (v = Math.ceil(y0 / s - 1e-9) * s; v <= y1 + s * 1e-6; v += s) {
      c.strokeStyle = Math.abs(v) < s * 1e-6 ? AXIS : GRID;
      c.beginPath(); c.moveTo(L, Y(v)); c.lineTo(W - R, Y(v)); c.stroke();
      c.fillText(fmt(v), L - 6, Y(v));
    }
    c.textAlign = "center"; c.textBaseline = "bottom"; c.fillText(this.o.xLabel, (L + W - R) / 2, H - 3);
    c.save(); c.translate(11, (T + H - B) / 2); c.rotate(-Math.PI / 2); c.textBaseline = "middle";
    c.fillText(sp.yLabel || this.o.yLabel, 0, 0); c.restore();

    // marks: { step, text: [...] } labels each bit or symbol along the top
    if (sp.marks) {
      var mk = sp.marks, w = X(x0 + mk.step) - X(x0);
      c.textAlign = "center"; c.textBaseline = "top"; c.fillStyle = INK; c.strokeStyle = GRID;
      mk.text.forEach(function (t, i) {
        var a = i * mk.step, b = a + mk.step;
        if (b > x1 * 1.0001 || w < 7 * t.length + 2) return;
        c.beginPath(); c.moveTo(X(b), T); c.lineTo(X(b), H - B); c.stroke();
        c.fillText(t, (X(a) + X(b)) / 2, T + 2);
      });
    }

    c.save(); c.beginPath(); c.rect(L, T - 6, W - L - R + 6, H - T - B + 12); c.clip();
    sp.series.forEach(function (q) {
      c.strokeStyle = c.fillStyle = q.color; c.globalAlpha = q.alpha || 1; c.lineWidth = q.width || 2;
      c.lineJoin = "round"; c.setLineDash(q.dash ? [5, 4] : []);
      var i, n = q.x.length, a, b;
      if (q.type === "line") {
        c.beginPath();
        for (i = 0; i < n; i++) { if (i && q.x[i - 1] > x1) break; a = X(q.x[i]); b = Y(q.y[i]); i ? c.lineTo(a, b) : c.moveTo(a, b); }
        c.stroke();
      } else {
        var gap = n > 1 ? X(q.x[1]) - X(q.x[0]) : 20, r = Math.max(q.type === "dots" ? 2 : 1.2, Math.min(q.type === "stem" ? 4 : 3, gap / 2.5));
        for (i = 0; i < n && q.x[i] <= x1 + 1e-9; i++) {
          var tiny = Math.abs(q.y[i]) < (y1 - y0) * 1e-4;
          if (q.x[i] < x0 - 1e-9 || (tiny && q.type === "stem" && gap < 3)) continue;
          a = X(q.x[i]); b = Y(q.y[i]);
          if (q.type === "stem") {
            if (!tiny) { c.beginPath(); c.moveTo(a, Y(0)); c.lineTo(a, b); c.stroke(); }
            c.beginPath(); c.arc(a, b, tiny ? Math.min(1.5, r) : Math.max(2.5, r), 0, 7); c.fill();
          } else { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); }
        }
      }
    });
    c.restore(); c.globalAlpha = 1; c.setLineDash([]);

    // hover: snap to the nearest point of the first series, read them all there
    if (!tip) return;
    if (hx === null || hx < L - 8 || hx > W - R + 8) { tip.hidden = true; return; }
    var at = x0 + (hx - L) / (W - L - R) * (x1 - x0), ref = sp.series[0];
    if (!ref || !ref.x.length) { tip.hidden = true; return; }
    if (sp.snap === "peak") at = peakNear(ref, at, 14 / (W - L - R) * (x1 - x0));
    else if (sp.snap) at = sp.snap(at, 14 / (W - L - R) * (x1 - x0));
    at = ref.x[nearest(ref.x, Math.max(x0, Math.min(x1, at)))];
    c.strokeStyle = "#8994a3"; c.lineWidth = 1;
    c.beginPath(); c.moveTo(X(at), T); c.lineTo(X(at), H - B); c.stroke();
    tip.textContent = "";
    function row(t, col) { var e = document.createElement("div"); if (col) { var k = document.createElement("i"); k.style.background = col; e.appendChild(k); } e.appendChild(document.createTextNode(t)); tip.appendChild(e); }
    row(fmt(at) + " " + (this.o.xUnit || ""));
    var unit = sp.yUnit || this.o.yUnit || "";
    sp.series.slice(0, 7).forEach(function (q) {
      if (!q.x.length || q.noTip) return;
      var i = nearest(q.x, at);
      c.fillStyle = q.color; c.beginPath(); c.arc(X(q.x[i]), Y(q.y[i]), 4, 0, 7); c.fill();
      row((q.name ? q.name + ": " : "") + fmt(q.y[i]) + " " + unit, q.color);
    });
    tip.hidden = false;
    var tw = tip.offsetWidth, px = X(at);
    tip.style.left = Math.max(2, px + 12 + tw > W ? px - 12 - tw : px + 12) + "px";
  };

  // Polar graph: series x is the angle in degrees, y is r. NaN breaks the line.
  // base is added to the ring labels, so a dB scale can start at -40 in the center.
  Plot.prototype.renderPolar = function (c, W, H, hx, tip) {
    var sp = this.spec, lim = sp.limit, R = Math.min(W / 2 - 46, H / 2 - 28), cx = W / 2, cy = H / 2, s = niceStep(lim, 4), v, a;
    function px(q, i) { return cx + q.y[i] / lim * R * Math.cos(q.x[i] * Math.PI / 180); }
    function py(q, i) { return cy - q.y[i] / lim * R * Math.sin(q.x[i] * Math.PI / 180); }
    function ring(r, col) { c.strokeStyle = col; c.beginPath(); for (var d = 0; d <= 360; d += 3) { var u = cx + r * Math.cos(d * Math.PI / 180), w = cy - r * Math.sin(d * Math.PI / 180); d ? c.lineTo(u, w) : c.moveTo(u, w); } c.stroke(); }
    c.textAlign = "center"; c.textBaseline = "middle";
    for (a = 0; a < 360; a += 30) {
      var ux = Math.cos(a * Math.PI / 180), uy = -Math.sin(a * Math.PI / 180);
      c.strokeStyle = GRID; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + ux * R, cy + uy * R); c.stroke();
      c.fillText(a + "\u00B0", cx + ux * (R + 20), cy + uy * (R + 14));
    }
    for (v = s; v < lim * 0.999; v += s) ring(v / lim * R, GRID);
    ring(R, AXIS);
    sp.series.forEach(function (q) {
      c.strokeStyle = q.color; c.lineWidth = q.width || 2; c.beginPath();
      var open = false;
      for (var i = 0; i < q.x.length; i++) {
        if (!(Math.abs(q.y[i]) <= lim * 1.0001)) { open = false; continue; }
        open ? c.lineTo(px(q, i), py(q, i)) : c.moveTo(px(q, i), py(q, i)); open = true;
      }
      c.stroke();
    });
    c.fillStyle = INK; c.textAlign = "left"; c.lineWidth = 1;
    for (v = s; v <= lim * 1.001; v += s) c.fillText(fmt(v + (sp.base || 0)), cx + v / lim * R * Math.cos(1.31) + 3, cy - v / lim * R * Math.sin(1.31));
    if (!tip) return;
    var best = 900, hit = null, hy = this.hoverY;
    if (hx !== null) sp.series.forEach(function (q) {
      for (var i = 0; i < q.x.length; i++) if (Math.abs(q.y[i]) <= lim) { var d = Math.pow(px(q, i) - hx, 2) + Math.pow(py(q, i) - hy, 2); if (d < best) { best = d; hit = [q, i]; } }
    });
    tip.hidden = !hit; if (!hit) return;
    var X = px(hit[0], hit[1]), Y = py(hit[0], hit[1]);
    c.fillStyle = hit[0].color; c.beginPath(); c.arc(X, Y, 4, 0, 7); c.fill();
    tip.textContent = "angle " + fmt(hit[0].x[hit[1]]) + "\u00B0, " + (sp.tipName == null ? "r = " : sp.tipName) + fmt(hit[0].y[hit[1]] + (sp.base || 0)) + (sp.tipUnit || "");
    tip.style.left = Math.max(2, Math.min(W - tip.offsetWidth - 2, X + 12)) + "px";
  };

  // The graph with its title and legend. The size is fixed, whatever the
  // screen, so the text stays readable at the width of a Word page.
  // open(width, height) must return the context to draw on.
  Plot.prototype.page = function (open) {
    var W = 600, H = Math.max(230, this.o.height || 220), x = 14, y = 44, items = [];
    var c = document.createElement("canvas").getContext("2d");
    c.font = "12px " + FONT;
    if (!this.legend.hidden) this.spec.series.forEach(function (s) {
      if (!s.name || s.noLegend) return;
      var w = 20 + c.measureText(s.name).width;
      if (x > 14 && x + w > W - 14) { x = 14; y += 17; }
      items.push({ s: s, x: x, y: y }); x += w + 16;
    });
    var top = items.length ? y + 12 : 32;
    c = open(W, H + top);
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H + top);
    c.textBaseline = "middle"; c.fillStyle = "#111111"; c.font = "600 14px " + FONT; c.fillText(this.o.title, 14, 19);
    c.font = "12px " + FONT; c.lineWidth = 2;
    items.forEach(function (i) {
      c.strokeStyle = c.fillStyle = i.s.color; c.beginPath();
      if (i.s.type === "dots") { c.arc(i.x + 7, i.y, 3.5, 0, 7); c.fill(); }
      else { c.setLineDash(i.s.dash ? [4, 3] : []); c.moveTo(i.x, i.y); c.lineTo(i.x + 14, i.y); c.stroke(); c.setLineDash([]); }
      c.fillStyle = INK; c.fillText(i.s.name, i.x + 20, i.y);
    });
    c.translate(0, top); this.render(c, W, H, null, null);
    return c;
  };
  Plot.prototype.image = function () {
    var o = document.createElement("canvas"), k = 3;
    this.page(function (w, h) { o.width = w * k; o.height = h * k; var c = o.getContext("2d"); c.scale(k, k); return c; });
    return new Promise(function (ok, no) { o.toBlob(function (b) { b ? ok(b) : no(new Error("no image")); }, "image/png"); });
  };
  function save(blob, title, ext) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ext;
    a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }
  Plot.prototype.png = function () { var t = this.o.title; this.image().then(function (b) { save(b, t, ".png"); }); };
  Plot.prototype.svg = function () {
    var text = this.page(function (w, h) { return new SvgContext(w, h); }).toString();
    save(new Blob([text], { type: "image/svg+xml" }), this.o.title, ".svg");
  };
  Plot.prototype.copy = function (btn) {
    function say(t) { btn.textContent = t; setTimeout(function () { btn.textContent = "Copy"; }, 1800); }
    if (!navigator.clipboard || !window.ClipboardItem) return say("Use PNG");
    try {
      navigator.clipboard.write([new ClipboardItem({ "image/png": this.image() })]).then(function () { say("Copied"); }, function () { say("Use PNG"); });
    } catch (e) { say("Use PNG"); }
  };

  Plot.prototype.csv = function () {
    var sp = this.spec; if (!sp) return;
    var o = this.o, head = [], cols = [], n = 0;
    sp.series.forEach(function (q, i) {
      var name = (q.name || "Series " + (i + 1)).replace(/"/g, "'");
      head.push('"' + name + " - " + o.xLabel + '"', '"' + name + " - " + (sp.yLabel || o.yLabel) + '"');
      var d = q.raw ? q.raw() : q;      // full data where the graph shows a thinned version
      cols.push(d.x, d.y); n = Math.max(n, d.x.length);
    });
    var out = [head.join(",")];
    for (var i = 0; i < n; i++) out.push(cols.map(function (a) { return i < a.length && isFinite(a[i]) ? +a[i].toPrecision(8) : ""; }).join(","));
    save(new Blob([out.join("\n")], { type: "text/csv" }), o.title, ".csv");
  };
  Plot.fmt = fmt;

  // Round a peak value up to a tidy axis limit.
  Plot.limit = function (v) { if (!(v > 1e-9)) return 1; var s = niceStep(v * 1.08, 4); return Math.ceil(v * 1.08 / s) * s; };
  return Plot;
})();
