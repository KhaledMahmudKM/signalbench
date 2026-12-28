// math.js: equations. Any element with class "tex" holds LaTeX, drawn by KaTeX
// (assets/katex) when the page loads. Add class "big" for a displayed equation.
window.SB = window.SB || {};

SB.math = (function () {
  "use strict";
  function show(el, tex, big) {
    if (el.dataset.tex === tex) return;      // unchanged, so leave it alone
    el.dataset.tex = tex;
    el.textContent = "";
    // \qquad separates equations on one line; each is its own piece so they can wrap on a phone
    (big ? tex.split("\\qquad") : [tex]).forEach(function (part) {
      var s = document.createElement("span"); el.appendChild(s);
      window.katex.render((big ? "\\displaystyle " : "") + part, s, { throwOnError: false });
    });
  }
  // The equation for the current settings, in the element with id "live"
  function live(tex) { show(document.getElementById("live"), "\\displaystyle " + tex); }

  // A sin(2 pi f t + phase) with the numbers filled in
  function wave(a, f, deg) {
    if (a === 0) return "0";
    var F = SB.Plot.fmt, arg = f === 0 ? "0" : "2\\pi" + (f === 1 ? "" : " \\cdot " + F(f)) + "\\,t";
    if (deg) arg += (deg > 0 ? " + " : " - ") + F(Math.abs(deg)) + "^\\circ";
    return (a === 1 ? "" : F(a)) + "\\sin(" + arg + ")";
  }
  Array.prototype.forEach.call(document.querySelectorAll(".tex"), function (e) { show(e, e.textContent, e.classList.contains("big")); });
  return { show: show, live: live, wave: wave };
})();
