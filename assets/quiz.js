// quiz.js: "Check your understanding". The questions are in each app's quiz.js, in the
// same format as the Concise Books: { q, options, answer (0 = first), explanation }.
// Write maths between $ signs and code between ` signs.
(function () {
  "use strict";
  var box = document.getElementById("quiz"), list = window.QUIZ && window.QUIZ.questions;
  if (!box || !list) return;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function rich(e, text) {
    text.split(/(\$[^$]+\$|`[^`]+`)/).forEach(function (p) {
      if (p.length > 2 && p[0] === "$") { var s = el("span"); SB.math.show(s, p.slice(1, -1)); e.appendChild(s); }
      else if (p.length > 2 && p[0] === "`") e.appendChild(el("code", "", p.slice(1, -1)));
      else e.appendChild(document.createTextNode(p));
    });
    return e;
  }

  var details = el("details", "quiz"), summary = el("summary", "", "Show quiz questions"), form = el("form");
  details.addEventListener("toggle", function () { summary.textContent = details.open ? "Hide quiz questions" : "Show quiz questions"; });
  form.autocomplete = "off";
  var items = list.map(function (q, n) {
    var set = el("fieldset"), note = el("p", "quiz-note");
    set.appendChild(rich(el("legend", "", (n + 1) + ". "), q.q));
    var options = q.options.map(function (o, i) {
      var label = el("label", "quiz-option"), input = el("input"), mark = el("span", "quiz-mark");
      input.type = "radio"; input.name = "quiz" + n; input.value = i;
      label.appendChild(input); label.appendChild(rich(el("span"), o)); label.appendChild(mark);
      set.appendChild(label);
      return { label: label, input: input, mark: mark };
    });
    note.hidden = true; set.appendChild(note); form.appendChild(set);
    return { q: q, options: options, note: note };
  });

  var bar = el("div", "quiz-bar"), button = el("button", "btn", "Check answers"), score = el("span", "quiz-score"), checked = false;
  score.setAttribute("role", "status");
  bar.appendChild(button); bar.appendChild(score); form.appendChild(bar);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (checked) form.reset();
    checked = !checked;
    var right = 0;
    items.forEach(function (it) {
      var chosen = -1;
      it.options.forEach(function (o, i) {
        if (o.input.checked) chosen = i;
        var good = checked && i === it.q.answer, bad = checked && o.input.checked && !good;
        o.input.disabled = checked;
        o.label.classList.toggle("good", good); o.label.classList.toggle("bad", bad);
        o.mark.textContent = good ? "\u2713 Correct answer" : bad ? "\u2717 Your answer" : "";
      });
      it.note.hidden = !checked; it.note.textContent = "";
      if (!checked) return;
      if (chosen === it.q.answer) right++;
      it.note.appendChild(el("strong", "", chosen < 0 ? "No answer. " : chosen === it.q.answer ? "Correct. " : "Not quite. "));
      rich(it.note, it.q.explanation);
    });
    button.textContent = checked ? "Try again" : "Check answers";
    score.textContent = checked ? "You scored " + right + " / " + items.length + "." : "";
  });
  details.appendChild(summary); details.appendChild(form); box.appendChild(details);
})();
