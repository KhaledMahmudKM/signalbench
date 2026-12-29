// code.js: the "Code" panel. It shows a Python and a MATLAB program that draws the graphs of the app
// with the current settings, to copy or save and run on your own computer.
//
// Each app has a code.js that sets window.CODE = { python: "...", matlab: "...", vars: function (language, graph) {} }.
// In the program text:
//   <<id>>    number from the control with this id        <<$id>>   text, with quotes (also for lists and radio buttons)
//   <<?id>>   check box as True/False or true/false      <<#id>>   check box as 1 or 0
//   <<?id:v>> True/False: is this list or radio button set to v?
//   <<=name>> a value from vars()
//   A line such as "# %% [time] Time domain" starts the part that draws the graph with id "time".
//   Parts without an id in brackets are always shown.
(function () {
  "use strict";
  var CODE = window.CODE; if (!CODE) return;
  var ui = SB.ui, LANG = { python: { name: "Python", ext: "py", mark: "#", t: ["True", "False"] }, matlab: { name: "MATLAB", ext: "m", mark: "%", t: ["true", "false"] } };
  var lang = "python", graph = "", folder = location.pathname.replace(/\/(index\.html)?$/, "").split("/").pop();
  try { if (localStorage.getItem("signalbench-code") === "matlab") lang = "matlab"; } catch (e) { /* storage may be blocked */ }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function quote(v) {
    v = v.replace(/[\r\n]+/g, " ");
    return lang === "python" ? '"' + v.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"' : "'" + v.replace(/'/g, "''") + "'";
  }
  function value(id) { var e = document.getElementById(id); return e ? e.value : ui.radio(id); }
  function program(which) {
    var L = LANG[lang], vars = CODE.vars ? CODE.vars(lang, which) : {}, keep = true;
    var known = which && CODE[lang].indexOf("[" + which + "]") >= 0;
    var body = CODE[lang].replace(/^\n/, "").split("\n").filter(function (line) {
      if (/^(# %%|%%) /.test(line)) { var m = /^(?:# %%|%%) \[(\w+)\] /.exec(line); keep = !m || !known || m[1] === which; }
      return keep;
    }).join("\n").replace(/^((?:# %%|%%) )\[\w+\] /gm, "$1").replace(/<<\?(\w+):(\w+)>>/g, function (_, id, v) { return L.t[value(id) === v ? 0 : 1]; }).replace(/<<([$?#=]?)(\w+)>>/g, function (_, k, id) {
      if (k === "=") return vars[id];
      if (k === "$") return quote(value(id));
      if (k === "?") return L.t[document.getElementById(id).checked ? 0 : 1];
      if (k === "#") return document.getElementById(id).checked ? "1" : "0";
      return document.getElementById(id) && document.getElementById(id).tagName !== "SELECT" ? String(ui.num(id)) : value(id);
    });
    var needs = (CODE.needs || {})[lang] || (lang === "python" ? "Install once with: pip install numpy matplotlib" : "Runs in MATLAB or GNU Octave, without extra toolboxes.");
    return [document.querySelector("h1").textContent + ", from Signal Bench by " + (window.SITE ? window.SITE.author : "Khaled Mahmud"), "https://khaledmahmudkm.github.io/signalbench/" + folder + "/", needs]
      .concat(CODE.note || []).map(function (s) { return L.mark + " " + s; }).join("\n") + "\n\n" + body.replace(/\s+$/, "") + "\n";
  }
  // comments and quoted text in their own color
  function paint(box, text) {
    box.textContent = "";
    var re = lang === "python" ? /(#.*)|("(?:\\.|[^"\\\n])*")/g : /(%.*)|((?:^|[\s(,\[{=;])'(?:''|[^'\n])*')/gm, at = 0, m;
    while ((m = re.exec(text))) { box.appendChild(document.createTextNode(text.slice(at, m.index))); box.appendChild(el("span", m[1] ? "c-note" : "c-text", m[0])); at = re.lastIndex; }
    box.appendChild(document.createTextNode(text.slice(at)));
  }

  // what the panel shows: the program, or the reader's own version of it
  var edits = {};
  function key() { return lang + "|" + graph; }
  function current() { return key() in edits ? edits[key()] : program(graph); }

  var panel = el("section", "panel code"), bar = el("div", "code-bar"), tabs = {}, pre = el("pre"), out = el("code"), hint = el("p", "hint");
  panel.id = "code"; panel.appendChild(el("h2", "", "Code for these graphs"));
  panel.appendChild(el("p", "", "This program draws the same kind of graphs. It uses the settings you have chosen above, so change them and the code changes too. Run the Python version here, or save it and run it on your own computer."));
  var pair = el("div", "code-tabs"); pair.setAttribute("role", "group"); pair.setAttribute("aria-label", "Language");
  Object.keys(LANG).forEach(function (k) {
    var b = tabs[k] = el("button", "", LANG[k].name); b.type = "button";
    b.addEventListener("click", function () { lang = k; try { localStorage.setItem("signalbench-code", k); } catch (e) { /* not kept */ } show(); }); pair.appendChild(b);
  });
  var pick = el("label", "code-pick", "Graph "), list = el("select"); pick.appendChild(list);
  list.addEventListener("change", function () { graph = list.value; show(); });
  function action(text, fn) { var b = el("button", "btn", text); b.type = "button"; b.addEventListener("click", function () { fn(b); }); return b; }
  var copy = action("Copy", function (b) {
    function say(t) { b.textContent = t; setTimeout(function () { b.textContent = "Copy"; }, 1800); }
    function select() { if (!area.hidden) { area.select(); return say("Press Ctrl+C"); } var r = document.createRange(); r.selectNodeContents(out); var s = getSelection(); s.removeAllRanges(); s.addRange(r); say("Press Ctrl+C"); }
    if (!navigator.clipboard) return select();
    navigator.clipboard.writeText(current()).then(function () { say("Copied"); }, select);
  });
  var save = action("Save", function () {
    var a = document.createElement("a"), id = graph.replace(/\W/g, "");
    // letters, digits and _ only: MATLAB does not run files with other characters in the name
    a.download = "signalbench_" + folder.replace(/\W/g, "_") + (id ? "_" + id : "") + "." + LANG[lang].ext;
    a.href = URL.createObjectURL(new Blob([current()], { type: "text/plain;charset=utf-8" })); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  });
  var edit = action("Edit", function () {
    if (key() in edits) delete edits[key()]; else edits[key()] = program(graph);
    show(); if (key() in edits) area.focus();
  });
  var area = el("textarea"); area.spellcheck = false; area.setAttribute("autocapitalize", "off"); area.setAttribute("aria-label", "Program, open for changes. Press Escape, then Tab, to leave.");
  area.addEventListener("input", function (e) { e.stopPropagation(); edits[key()] = area.value; });
  var leave = false;
  area.addEventListener("keydown", function (e) {      // Tab indents; Escape first lets Tab move on
    e.stopPropagation();
    if (e.key === "Tab" && !leave && !e.shiftKey) { e.preventDefault(); area.setRangeText("    ", area.selectionStart, area.selectionEnd, "end"); edits[key()] = area.value; }
    leave = e.key === "Escape";
  });

  // ---- run Python in the page
  var running = false, result = el("div", "code-result"), state = el("p", "code-state"), printed = el("pre"), problem = el("pre", "code-problem"), figures = el("div", "code-figures"), pictures = [];
  state.setAttribute("role", "status"); [state, printed, problem, figures].forEach(function (e) { result.appendChild(e); }); result.hidden = true;
  function busy(on) { running = on; run.textContent = on ? "Stop" : "Run"; run.classList.toggle("on", on); }
  var run = action("Run", function () {
    if (running) { SB.python.stop(); busy(false); state.textContent = "Stopped."; return; }
    var sound = SB.sound ? SB.sound() : null, began = 0;
    result.hidden = false; printed.textContent = problem.textContent = figures.textContent = ""; printed.hidden = problem.hidden = true;
    pictures.forEach(URL.revokeObjectURL); pictures = [];
    if (sound && !sound.y) { state.textContent = sound.missing; return; }
    busy(true);
    SB.python.run(current(), sound ? [{ name: sound.name, bytes: SB.python.wav(sound.y, sound.fs) }] : [], {
      status: function (t) { state.textContent = t + " \u2026"; if (t === "Running") began = performance.now(); },
      print: function (t) { printed.hidden = false; printed.textContent = (printed.textContent + t).slice(-20000); },
      problem: function (t) { problem.hidden = false; problem.textContent = t; },
      done: function (list) {
        busy(false);
        state.textContent = !problem.hidden ? "The program stopped." : "Done in " + ((performance.now() - began) / 1000).toFixed(1) + " s." + (list.length ? "" : " It drew no graphs.");
        list.forEach(function (f) {
          var im = el("img"), u = URL.createObjectURL(new Blob([f.png], { type: "image/png" })); pictures.push(u);
          im.src = u; im.alt = "Graph from Python: " + f.name; figures.appendChild(im);
        });
      }
    });
  });
  run.classList.add("run");
  [pair, pick, run, edit, copy, save].forEach(function (e) { bar.appendChild(e); });
  pre.tabIndex = 0; pre.setAttribute("aria-label", "Program"); pre.appendChild(out); [bar, pre, area, result, hint].forEach(function (e) { panel.appendChild(e); });
  document.querySelector(".panel.try").insertAdjacentElement("beforebegin", panel);

  var blocks = Array.prototype.slice.call(document.querySelectorAll(".scope-block"));
  function name(b) { return b.querySelector(".scope-label span").textContent; }
  function menu() {
    list.textContent = ""; [["", "All graphs"]].concat(blocks.filter(function (b) { return !b.hidden; }).map(function (b) { return [b.id, name(b)]; })).forEach(function (v) {
      var o = el("option", "", v[1]); o.value = v[0]; list.appendChild(o);
    });
    list.value = graph; if (list.selectedIndex < 0) { graph = ""; list.value = ""; }
  }
  var last = "";
  function show() {
    menu();
    Object.keys(tabs).forEach(function (k) { tabs[k].setAttribute("aria-pressed", k === lang); });
    save.textContent = "Save ." + LANG[lang].ext;
    hint.textContent = lang === "python" ? "Run works inside this page. The first time, it downloads Python (about 20 MB), and your browser keeps it for later. A saved file runs in Spyder, VS Code or IDLE, where the lines with # %% divide it into parts that can be run one at a time." :
      "MATLAB programs cannot run in this page. Open the saved file in MATLAB or GNU Octave and run it. The lines with %% divide it into sections that can be run one at a time.";
    run.hidden = lang !== "python"; result.classList.toggle("elsewhere", lang !== "python");
    var own = key() in edits;
    if (own) hint.textContent = "This is your own version, so the settings above no longer change it. Undo changes brings back the program for the current settings. " + hint.textContent;
    pre.hidden = own; area.hidden = !own; edit.textContent = own ? "Undo changes" : "Edit";
    if (own) { if (area.value !== edits[key()]) area.value = edits[key()]; }
    else { var text = program(graph); if (text !== last) { last = text; paint(out, text); } }
  }
  // a Code button beside Copy, PNG, SVG and CSV on every graph
  blocks.forEach(function (b) {
    var c = el("button", "mini-btn", "Code"); c.type = "button"; c.title = "Python and MATLAB code for this graph"; c.setAttribute("aria-label", c.title + ": " + name(b));
    c.addEventListener("click", function () { graph = b.id; show(); panel.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
    b.querySelector(".tools").appendChild(c);
  });
  document.addEventListener("signalbench:change", show);
  show();
  SB.code = { program: function (l, g) { var was = lang; lang = l; var t = program(g || ""); lang = was; return t; } };
})();
