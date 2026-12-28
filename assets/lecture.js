// lecture.js: "Lecture view" for projectors. Graphs fill the screen with larger text,
// and only the main controls stay, in a bar at the top.
// To switch it on for an app: add data-lecture="id id ..." to its <body>, listing the ids
// (or radio names) of the controls to keep, and load this file last.
// An id ending in "!" keeps the control without its label.
// data-lecture-pairs: the graphs alternate between a waveform and its spectrum.
// data-lecture-keys="off": the app uses the number keys itself.
// data-lecture-table="Name" on a panel: a table that can be chosen from the Show menu.
// A link with ?view=lecture before the # opens the app in this view.
(function () {
  "use strict";
  var body = document.body, keep = (body.dataset.lecture || "").split(" ").filter(Boolean), on = false, only, views = [], singles = [];
  if (!keep.length) return;
  var blocks = Array.prototype.slice.call(document.querySelectorAll(".scope-block"));
  var home = blocks.map(function (b) { return b.style.gridColumn; }), pairs = "lecturePairs" in body.dataset;
  var formula = document.querySelector(".plots > .formula"), table = document.querySelector("[data-lecture-table]");

  keep.forEach(function (k) {
    var bare = /!$/.test(k); k = k.replace("!", "");
    var items = document.getElementById(k) ? [document.getElementById(k)] : Array.prototype.slice.call(document.querySelectorAll('input[name="' + k + '"]'));
    items.forEach(function (e) { var box = e.closest(".slider, .row, .choice, .text-field, .btns") || e; box.classList.add("lec-main"); if (bare) box.classList.add("lec-bare"); });
  });

  function button(text, title, fn) { var b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = text; b.title = title; b.addEventListener("click", fn); return b; }
  var header = document.querySelector(".page-header"), nav = document.createElement("div");
  nav.className = "lec-nav";
  var toggle = button("Lecture view", "Large graphs for a projector", function () { set(!on, true); });
  var more = button("More controls", "Show or hide all the controls", function () { body.classList.toggle("lec-all"); label(); fit(); });
  var pick = document.createElement("label"), sel = document.createElement("select");
  pick.className = "lec-pick"; pick.appendChild(document.createTextNode("Show ")); pick.appendChild(sel);
  sel.addEventListener("change", function () { show(views[sel.value]); });
  nav.appendChild(pick); nav.appendChild(more); nav.appendChild(toggle); nav.appendChild(header.querySelector(".back")); header.appendChild(nav);

  function label() {
    toggle.textContent = on ? "Exit lecture view" : "Lecture view"; toggle.setAttribute("aria-pressed", on);
    more.textContent = body.classList.contains("lec-all") ? "Fewer controls" : "More controls";
  }
  // the "Show" menu lists only the graphs that are switched on
  function menu() {
    var live = blocks.filter(function (b) { return !b.hidden; });
    views = [{ name: "All graphs", blocks: live }];
    singles = live.map(function (b, i) { return { id: b.id, name: (i + 1) + ". " + b.querySelector(".scope-label span").textContent, blocks: [b] }; });
    if (pairs) ["Waveforms", "Spectra"].forEach(function (name, odd) {
      views.push({ id: name, name: name, stack: !odd, blocks: live.filter(function (b) { return blocks.indexOf(b) % 2 === odd; }) });
    });
    views = views.concat(singles);
    if (table) views.push({ id: "table", name: table.dataset.lectureTable, blocks: [], table: true });
    if (!views.some(function (v) { return v.id === only; })) only = undefined;   // the enlarged graph was switched off
    sel.textContent = "";
    views.forEach(function (v, i) { var o = document.createElement("option"); o.value = i; o.textContent = v.name; sel.appendChild(o); });
    fit();
  }
  function show(v) { only = v && v.id; fit(); }

  // share the screen between the graphs that are showing
  function fit() {
    var at = Math.max(0, views.findIndex(function (v) { return v.id === only; })), v = views[at], seen = v.blocks, n = seen.length;
    sel.value = at;
    blocks.forEach(function (b, i) { b.classList.toggle("lec-off", on && seen.indexOf(b) < 0); b.style.gridColumn = on ? "" : home[i]; b.style.gridRow = "";
      // stacked waveforms share one time axis, so only the last one names it
      b.classList.toggle("lec-stacked", on && !!v.stack && b !== seen[n - 1]); });
    body.classList.toggle("lec-table", on && !!v.table);
    if (!on) { SB.Plot.zoom = 1; return; }
    var wide = innerWidth > innerHeight, round = wide && n > 1 && seen.filter(function (b) { return b.classList.contains("round"); })[0];
    var cols = round || (n > 2 && wide && !v.stack) ? 2 : 1, rows = round ? n - 1 : Math.ceil(n / cols), first = formula ? 2 : 1;
    if (round) seen.forEach(function (b, i) { b.style.gridColumn = b === round ? 1 : 2; if (b === round) b.style.gridRow = first + " / span " + rows; });
    else if (cols === 2 && n % 2) seen[n - 1].style.gridColumn = "1 / -1";
    SB.Plot.zoom = Math.max(1.2, Math.min(2.3, innerHeight / 620));
    body.style.setProperty("--lz", SB.Plot.zoom); body.style.setProperty("--cols", cols);
    // a row never gets too small to read; with many graphs the page scrolls instead
    body.style.setProperty("--rows", (formula ? "auto " : "") + (rows ? "repeat(" + rows + ",minmax(" + Math.round(98 * SB.Plot.zoom) + "px,1fr)) " : "") + "auto");
  }

  function set(want, full) {
    if (want === on) return;
    on = want; body.classList.toggle("lecture", on); body.classList.remove("lec-all"); only = undefined;
    // eight small graphs are hard to read on a small screen, so start with the waveforms there
    if (on && pairs && views[0].blocks.length > 6 && innerHeight < 900) only = "Waveforms";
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
    if (/^[0-9]$/.test(e.key) && +e.key <= singles.length) show(singles[e.key - 1]);
  });
  blocks.forEach(function (b) { new MutationObserver(menu).observe(b, { attributes: true, attributeFilter: ["hidden"] }); });
  label(); menu();
  if (new URLSearchParams(location.search).get("view") === "lecture") set(true, false);
})();
