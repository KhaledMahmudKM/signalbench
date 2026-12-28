// app.js: the home page. The list of apps is in units.js.
(function () {
  "use strict";
  var S = Math.sin, PI = Math.PI, W = 300, H = 104;
  var BLUE = "#0a5fb4", RED = "#c8321e", AMBER = "#c98500", GREEN = "#00896f";

  // One small sketch per app, drawn from the real formula. Each entry: [function of x from 0 to 1, colour].
  function sq(v) { return v < 0 ? -1 : 1; }
  function bit(list, x) { return +list[Math.min(list.length - 1, Math.floor(x * list.length))]; }
  var ART = {
    sine: [[function (x) { return 0.8 * S(4 * PI * x); }, BLUE]],
    combine: [[function (x) { return 0.55 * S(4 * PI * x) + 0.28 * S(16 * PI * x) + 0.1 * S(24 * PI * x); }, BLUE]],
    fourier: [[function (x) { return 0.7 * sq(S(4 * PI * x)); }, "#b9c2cd"], [function (x) { var a = 4 * PI * x; return 0.89 * (S(a) + S(3 * a) / 3 + S(5 * a) / 5); }, BLUE]],
    sampling: [[function (x) { return 0.8 * S(2 * PI * x * 1.5); }, "#b9c2cd"], [function (x) { return (Math.floor((0.8 * S(2 * PI * 1.5 * (Math.floor(x * 18) + 0.5) / 18) + 1) * 4) + 0.5) / 4 - 1; }, BLUE]],
    filters: [[function (x) { return 0.7 * sq(S(6 * PI * x)); }, "#b9c2cd"], [function (x) { var a = 6 * PI * x - 0.35; return 0.8 * S(a) + 0.06 * S(3 * a); }, BLUE]],
    linecode: [[function (x) { return 0.5 + 0.3 * (2 * bit("01001100", x) - 1); }, RED], [function (x) { return -0.45 + 0.3 * (bit("01001100", x) ? (x * 8 % 1 < 0.5 ? -1 : 1) : (x * 8 % 1 < 0.5 ? 1 : -1)); }, BLUE]],
    record: [[function (x) { return S(170 * x) * (0.75 * Math.exp(-Math.pow((x - 0.3) / 0.1, 2)) + 0.5 * Math.exp(-Math.pow((x - 0.68) / 0.15, 2))) * (0.75 + 0.25 * S(61 * x)); }, BLUE]],
    dtmf: [[function (x) { return 0.42 * (S(14 * PI * x) + S(26.8 * PI * x)); }, BLUE]],
    analog: [[function (x) { return 0.27 * (2 + S(4 * PI * x)) * S(44 * PI * x); }, BLUE], [function (x) { return 0.27 * (2 + S(4 * PI * x)); }, RED]],
    multipath: [[function (x) { return 0.6 * S(4 * PI * x); }, GREEN], [function (x) { return 0.42 * S(4 * PI * x - PI / 2); }, AMBER], [function (x) { return 0.73 * S(4 * PI * x - 0.61); }, BLUE]],
    digital: [[function (x) { return (bit("01011", x) ? 0.8 : 0.12) * S(20 * PI * x); }, BLUE]],
    dsss: [[function (x) { return 0.45 + 0.3 * (2 * bit("10", x) - 1); }, RED], [function (x) { return -0.45 + 0.3 * (2 * bit("1010110101010010", x) - 1); }, BLUE]]
  };
  function sketch(key) {
    var out = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52H300M50 0V104M100 0V104M150 0V104M200 0V104M250 0V104" stroke="#e1e5ea" vector-effect="non-scaling-stroke"/>';
    function path(d, col) { out += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'; }
    if (key === "polar" || key === "antenna") {
      out = out.replace("none", "xMidYMid meet"); var p = "", cx = key === "antenna" ? 122 : 150, cy = key === "antenna" ? 74 : 50;
      for (var i = 0; i <= 360; i++) { var t = i * PI / 180, r = 25 * (1 + Math.cos(3 * t) * S(2 * t));
        if (key === "antenna") { r = 1; for (var n = 1; n < 5; n++) r += 2 * Math.cos(n * (t - 0.6)); r = Math.abs(r) * 8.5; } p += (i ? "L" : "M") + (cx + r * Math.cos(t)).toFixed(1) + " " + (cy - r * S(t)).toFixed(1); }
      path(p, BLUE);
    } else if (key === "noise") {
      var q = "", seed = 5, rnd = function () { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
      for (var n = 0; n < 240; n++) { var rr = Math.sqrt(-2 * Math.log(rnd())) * 6, aa = 2 * PI * rnd(); q += "M" + (150 + (n % 4 < 2 ? -46 : 46) + rr * Math.cos(aa)).toFixed(1) + " " + (52 + (n % 2 ? -26 : 26) + rr * 0.8 * S(aa)).toFixed(1) + "h1.6"; }
      out = out.replace("none", "xMidYMid meet"); path(q, BLUE);
    } else (ART[key] || ART.sine).forEach(function (a) {
      var d = ""; for (var i = 0; i <= 600; i++) d += (i ? "L" : "M") + (i / 2) + " " + (H / 2 - a[0](i / 600) * H * 0.46).toFixed(1);
      path(d, a[1]);
    });
    return out + "</svg>";
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  var site = window.SITE, box = document.getElementById("cards"), q = document.getElementById("q");
  function render() {
    var word = q.value.trim().toLowerCase();
    var list = site.units.filter(function (u) { return (u.title + " " + u.description).toLowerCase().indexOf(word) >= 0; });
    box.innerHTML = list.map(function (u) {
      var body = sketch(u.url.split("/")[0]) + "<div><h2>" + esc(u.title) + "</h2><p>" + esc(u.description) + (u.status === "online" ? "" : " Coming soon.") + "</p></div>";
      return u.status === "online" ? '<a class="card" href="' + esc(u.url) + '" target="_blank" rel="noopener">' + body + "</a>" : '<div class="card soon">' + body + "</div>";
    }).join("");
    document.getElementById("empty").hidden = list.length > 0;
  }
  document.getElementById("foot").textContent = "\u00A9 " + site.author + ". Last update: " + site.updated + ".";
  q.addEventListener("input", render);
  render();
})();
