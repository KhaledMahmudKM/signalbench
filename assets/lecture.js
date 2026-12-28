// lecture.js: "Lecture view" for projectors. Graphs fill the screen with larger text,
// and only the main controls stay, in a bar at the top.
// To switch it on for an app: add data-lecture="id id ..." to its <body>, listing the ids
// (or radio names) of the controls to keep, and load this file last.
// A link with ?view=lecture before the # opens the app in this view.
(function () {
  "use strict";
  var body = document.body, keep = (body.dataset.lecture || "").split(" ").filter(Boolean), on = false, only = 0;
  if (!keep.length) return;
  var blocks = Array.prototype.slice.call(document.querySelectorAll(".scope-block"));

  keep.forEach(function (k) {
    var items = document.getElementById(k) ? [document.getElementById(k)] : Array.prototype.slice.call(document.querySelectorAll('input[name="' + k + '"]'));
    items.forEach(function (e) { (e.closest(".slider, .row, .choice, .text-field, .btns") || e).classList.add("lec-main"); });
  });

  function button(text, title, fn) { var b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = text; b.title = title; b.addEventListener("click", fn); return b; }
  var header = document.querySelector(".page-header"), nav = document.createElement("div");
  nav.className = "lec-nav";
  var toggle = button("Lecture view", "Large graphs for a projector", function () { set(!on, true); });
  var more = button("More controls", "Show or hide all the controls", function () { body.classList.toggle("lec-all"); label(); fit(); });
  var pick = document.createElement("label"), sel = document.createElement("select");
  pick.className = "lec-pick"; pick.appendChild(document.createTextNode("Show ")); pick.appendChild(sel);
  ["All graphs"].concat(blocks.map(function (b) { return b.querySelector(".scope-label span").textContent; })).forEach(function (t, i) {
    var o = document.createElement("option"); o.value = i; o.textContent = i ? i + ". " + t : t; sel.appendChild(o);
  });
  sel.addEventListener("change", function () { show(+sel.value); });
  nav.appendChild(pick); nav.appendChild(more); nav.appendChild(toggle); nav.appendChild(header.querySelector(".back")); header.appendChild(nav);

  function label() {
    toggle.textContent = on ? "Exit lecture view" : "Lecture view"; toggle.setAttribute("aria-pressed", on);
    more.textContent = body.classList.contains("lec-all") ? "Fewer controls" : "More controls";
  }
  function show(n) { only = n; sel.value = n; fit(); }

  // share the screen between the graphs that are showing
  function fit() {
    blocks.forEach(function (b, i) { b.classList.toggle("lec-off", on && only > 0 && i !== only - 1); b.style.gridColumn = ""; });
    if (!on) { SB.Plot.zoom = 1; return; }
    var seen = blocks.filter(function (b) { return !b.hidden && !b.classList.contains("lec-off"); }), n = seen.length;
    var cols = n > 2 && innerWidth > innerHeight ? 2 : 1;
    if (cols === 2 && n % 2) seen[n - 1].style.gridColumn = "1 / -1";
    SB.Plot.zoom = Math.max(1.2, Math.min(2.3, innerHeight / 620));
    body.style.setProperty("--lz", SB.Plot.zoom); body.style.setProperty("--cols", cols); body.style.setProperty("--rows", Math.max(1, Math.ceil(n / cols)));
  }

  function set(want, full) {
    if (want === on) return;
    on = want; body.classList.toggle("lecture", on); body.classList.remove("lec-all"); only = 0; sel.value = 0;
    label(); fit(); scrollTo(0, 0);
    var u = new URL(location.href); if (on) u.searchParams.set("view", "lecture"); else u.searchParams.delete("view");
    try { history.replaceState(null, "", u); } catch (e) { /* some previews block this */ }
    if (on && full && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () { /* stay in the window */ });
    if (!on && document.fullscreenElement) document.exitFullscreen();
  }
  // leaving full screen with Esc leaves this view too
  document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement) set(false); });
  addEventListener("resize", fit);
  document.addEventListener("keydown", function (e) {
    if (!on || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") return set(false);
    if (/^(number|text)$/.test(e.target.type) || e.target.tagName === "SELECT" || body.dataset.lectureKeys === "off") return;
    if (/^[0-9]$/.test(e.key) && +e.key <= blocks.length) show(+e.key);
  });
  label();
  if (new URLSearchParams(location.search).get("view") === "lecture") set(true, false);
})();
