// ui.js: connects the controls to the app.
// Every control with a data-k="name" attribute is saved in the page address,
// so a copied link reopens the app with the same settings.
window.SB = window.SB || {};

SB.ui = (function () {
  "use strict";
  var form, change;
  function $(id) { return document.getElementById(id); }
  function controls() { return Array.prototype.slice.call(document.querySelectorAll("[data-k]")); }

  // Number from an input, kept inside its min/max. Blank or bad -> default.
  function num(id) {
    var e = $(id), v = parseFloat(e.value);
    if (!isFinite(v)) v = parseFloat(e.defaultValue);
    if (e.min !== "") v = Math.max(+e.min, v);
    if (e.max !== "") v = Math.min(+e.max, v);
    // data-log sliders move evenly from 20 to 20000 and so on: the slider holds log10 of the value
    return "log" in e.dataset ? +Math.pow(10, v).toPrecision(3) : v;
  }
  function radio(name) { return document.querySelector('input[name="' + name + '"]:checked').value; }

  function load(text) {
    var q = new URLSearchParams(text || location.hash.slice(1));
    controls().forEach(function (e) {
      var k = e.dataset.k; if (!q.has(k)) return;
      var v = q.get(k);
      if (e.type === "radio") { if (e.value === v) e.checked = true; }
      else if (e.type === "checkbox") e.checked = v === "1";
      else if ("log" in e.dataset) { if (+v > 0) e.value = Math.log10(+v); }
      else if (e.tagName !== "SELECT" || Array.prototype.some.call(e.options, function (o) { return o.value === v; })) e.value = v;
    });
  }
  function save() {
    var q = new URLSearchParams();
    controls().forEach(function (e) {
      if (e.type === "radio") { if (e.checked) q.set(e.dataset.k, e.value); }
      else if (e.type === "checkbox") q.set(e.dataset.k, e.checked ? "1" : "0");
      else q.set(e.dataset.k, "log" in e.dataset ? num(e.id) : e.value);
    });
    try { history.replaceState(null, "", "#" + q); } catch (err) { /* some previews block this */ }
  }
  function fills() {
    Array.prototype.forEach.call(document.querySelectorAll("input[type=range]"), function (r) {
      r.style.setProperty("--fill", (r.value - r.min) / (r.max - r.min) * 100 + "%");
      var o = $(r.id + "Out"); if (o) o.textContent = ("log" in r.dataset ? num(r.id) : r.value) + (r.dataset.unit || "");
    });
  }
  // skipSave: true while something is animated, as browsers limit how often the address may change
  function refresh(skipSave) { fills(); change(); if (skipSave !== true) { save(); tell(); } }
  function tell() { document.dispatchEvent(new Event("signalbench:change")); }      // the Code panel listens for this

  function init(onChange) {
    form = $("controls"); change = onChange;
    load();
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    form.addEventListener("input", refresh);
    form.addEventListener("change", function (e) { if (e.target.type === "number") { e.target.value = num(e.target.id); refresh(); } });
    form.addEventListener("reset", function () { setTimeout(refresh, 0); });
    window.addEventListener("hashchange", function () { load(); fills(); change(); tell(); });
    var c = $("copyLink");
    c.addEventListener("click", function () {
      function say(t) { c.textContent = t; setTimeout(function () { c.textContent = "Copy link"; }, 1800); }
      if (!navigator.clipboard) return say("Copy it from the address bar");
      navigator.clipboard.writeText(location.href).then(function () { say("Copied"); }, function () { say("Copy it from the address bar"); });
    });
    // "Set this up" links: start from the defaults, then apply the settings in the link
    Array.prototype.forEach.call(document.querySelectorAll("a.setup"), function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault(); form.reset(); load(a.getAttribute("href").slice(1)); refresh();
        document.querySelector(".bench").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      });
    });
    refresh();
  }

  function warn(text) { var w = $("warn"); w.textContent = text || ""; w.hidden = !text; }

  // rows: [[label, value], ...]
  function readout(rows) {
    var d = $("readout"); d.textContent = "";
    rows.forEach(function (r) {
      var b = document.createElement("div"), k = document.createElement("dt"), v = document.createElement("dd");
      k.textContent = r[0]; v.textContent = r[1]; b.appendChild(k); b.appendChild(v); d.appendChild(b);
    });
  }
  return { $: $, num: num, radio: radio, init: init, refresh: refresh, warn: warn, readout: readout };
})();
