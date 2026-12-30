// about.js: the About button and dialog, the same on every page.
// The app name comes from the page heading, the text from the page description,
// and the date and copyright name from units.js. Load units.js before this file.
(function () {
  "use strict";
  var site = window.SITE, home = document.body.classList.contains("home"), base = home ? "" : "../", repo = "https://github.com/KhaledMahmudKM/signalbench";
  var name = document.querySelector("h1").textContent, text = document.querySelector('meta[name="description"]').content;
  if (!window.HTMLDialogElement) return;      // very old browser: leave the button out

  function el(tag, cls, content) { var e = document.createElement(tag); if (cls) e.className = cls; if (content) e.textContent = content; return e; }
  function link(label, url) { var a = el("a", "", label); a.href = url; a.target = "_blank"; a.rel = "noopener"; return a; }
  var box = el("dialog", "about"), title = el("h2", "", "About " + name), list = el("dl");
  title.id = "about-title"; box.setAttribute("aria-labelledby", "about-title");
  function row(label, parts) {
    list.appendChild(el("dt", "", label)); var d = el("dd");
    parts.forEach(function (p) { d.appendChild(typeof p === "string" ? document.createTextNode(p) : p); }); list.appendChild(d);
  }
  if (!home) row("Part of", ["Signal Bench, interactive signal processing tools for students and teachers"]);
  row("Last update", [site.updated]);
  row("Privacy", ["Everything runs in your browser. Nothing you type, record or open is sent anywhere." + (home ? "" : " Running Python code downloads Python itself from jsDelivr, a public library server.")]);
  row("License", [link("MIT License", repo + "/blob/main/LICENSE"), ". You may use, change and share it, as long as you keep the copyright notice."]);
  row("Source code", [link("GitHub", repo)]);
  row("Made with", [link("KaTeX", base + "assets/katex/LICENSE.txt"), " for the equations and the ", link("IBM Plex Sans", base + "assets/fonts/LICENSE.txt"), " font"]);
  var close = el("button", "about-close", "Close"); close.type = "button";
  var rights = el("p", "about-copyright", "\u00A9 2026 " + site.author);
  [title, el("p", "", text), list, rights, close].forEach(function (e) { box.appendChild(e); });
  document.body.appendChild(box);

  var open = el("button", "about-open", "About"); open.type = "button"; open.setAttribute("aria-haspopup", "dialog");
  open.addEventListener("click", function () { box.showModal(); });
  close.addEventListener("click", function () { box.close(); });
  box.addEventListener("click", function (e) {      // a click outside the dialog closes it
    var r = box.getBoundingClientRect(); if (e.target === box && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) box.close();
  });
  box.addEventListener("keydown", function (e) { e.stopPropagation(); });      // so that keys do not reach the app behind
  if (home) document.getElementById("jump").appendChild(open);
  else { var back = document.querySelector(".page-header .back"); back.parentNode.insertBefore(open, back); }
})();
