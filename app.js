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
    ofdm: [-3, -2, -1, 1, 2, 3, 0].map(function (n) { return [function (x) { var u = PI * ((x - 0.5) * 9 - n); return -0.55 + 1.3 * (Math.abs(u) < 1e-6 ? 1 : S(u) / u); }, n ? "#8fb3dc" : RED]; }),
    link: [[function () { return -0.72; }, RED], [function (x) { return 0.85 - 1.05 * Math.log10(1 + 14 * x); }, BLUE]],
    cdma: [[function (x) { return 0.72 + 0.17 * (2 * bit("1010101001010101", x) - 1); }, BLUE], [function (x) { return 0.24 + 0.17 * (2 * bit("1100110011001100", x) - 1); }, "#c93677"], [function (x) { return -0.5 + 0.13 * ((2 * bit("1010101001010101", x) - 1) + (2 * bit("1100110011001100", x) - 1) + (2 * bit("0110011010011001", x) - 1)); }, "#7a4fd6"]],
    stego: [[function (x) { return 0.75 * S(4 * PI * x); }, BLUE], [function (x) { return -0.82 + 0.1 * bit("0100110101100101011001010111010000100000", x); }, RED]],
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
    } else if (key === "fhss" || key === "errors") {
      out = out.replace("none", "xMidYMid meet"); var z = "", hot = ""; 
      if (key === "fhss") [3, 7, 1, 5, 0, 6, 2, 7, 4, 1, 6, 3, 0, 5, 2, 7, 4, 1, 5, 3].forEach(function (c, i) { var s = "M" + (i * 15 + 2) + " " + (94 - c * 12) + "h11"; if (c === 5) hot += s; else z += s; });
      else ["1101001", "1101101", "1101001"].forEach(function (row, j) { row.split("").forEach(function (b, i) { var x = 84 + i * 20, y = 14 + j * 28, s = "M" + x + " " + y + "h16v20h-16z" + (b === "1" ? "M" + (x + 8) + " " + (y + 5) + "v10" : "M" + (x + 6) + " " + (y + 5) + "h4v10h-4z"); if (j === 1 && i === 4) hot += s; else z += s; }); });
      path(z, BLUE); path(hot, RED);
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
  var site = window.SITE, box = document.getElementById("groups"), q = document.getElementById("q");
  function card(u) {
    var body = sketch(u.url.split("/")[0]) + "<div><h3>" + esc(u.title) + "</h3><p>" + esc(u.description) + (u.status === "online" ? "" : " Coming soon.") + "</p></div>";
    return u.status === "online" ? '<a class="card" href="' + esc(u.url) + '" target="_blank" rel="noopener">' + body + "</a>" : '<div class="card soon">' + body + "</div>";
  }
  function render() {
    // a search also matches the name of a group, which then shows all of its apps
    var word = q.value.trim().toLowerCase(), found = site.groups.map(function (g) {
      return { g: g, list: g.units.filter(function (u) { return (g.title + " " + u.title + " " + u.description).toLowerCase().indexOf(word) >= 0; }) };
    }).filter(function (f) { return f.list.length; });
    box.innerHTML = found.map(function (f) {
      return '<section class="group" id="' + esc(f.g.id) + '" aria-labelledby="' + esc(f.g.id) + '-title"><h2 id="' + esc(f.g.id) + '-title">' + esc(f.g.title) + '</h2><div class="cards">' + f.list.map(card).join("") + "</div></section>";
    }).join("");
    document.getElementById("empty").hidden = found.length > 0;
  }
  document.getElementById("foot").textContent = "\u00A9 " + site.author + ". Last update: " + site.updated + ".";
  q.addEventListener("input", render);
  render();
  document.getElementById("jump").innerHTML = site.groups.map(function (g) { return '<a href="#' + esc(g.id) + '">' + esc(g.title) + "</a>"; }).join("");
  // the groups are added by this script, so go to the one named in the address now
  function goTo() { var e = location.hash && document.getElementById(location.hash.slice(1)); if (e) e.scrollIntoView(); }
  // a group that the search has hidden comes back when its link is used
  document.getElementById("jump").addEventListener("click", function () { if (q.value) { q.value = ""; render(); } });
  goTo();
})();
