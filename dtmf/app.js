// DTMF: dual tone multi frequency
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, FS = 8000;
  var LOW = [697, 770, 852, 941], HIGH = [1209, 1336, 1477, 1633], PAD = ["123A", "456B", "789C", "*0#D"];
  var sound = null;

  var pTime = new SB.Plot("time", { title: "Time domain", xLabel: "Time (ms)", yLabel: "Amplitude (V)", xUnit: "ms", yUnit: "V", height: 240 });
  var pFreq = new SB.Plot("freq", { title: "Frequency domain", xLabel: "Frequency (Hz)", yLabel: "Amplitude (V)", xUnit: "Hz", yUnit: "V", height: 280, legend: true });

  function tones(key) {
    for (var r = 0; r < 4; r++) { var c = PAD[r].indexOf(key); if (key && c >= 0) return [LOW[r], HIGH[c]]; }
    return null;
  }
  function peak(sp, lo, hi) {
    var b = 0, f = 0;
    for (var i = 0; i < sp.f.length; i++) if (sp.f[i] >= lo && sp.f[i] <= hi && sp.amp[i] > b) { b = sp.amp[i]; f = sp.f[i]; }
    return f;
  }
  function closest(list, f) { var b = 0; list.forEach(function (v, i) { if (Math.abs(v - f) < Math.abs(list[b] - f)) b = i; }); return b; }

  function update() {
    var key = $("key").value, t = tones(key);
    if (!t) { key = $("key").value = "2"; t = tones(key); }
    var dur = num("dur") / 1000;
    var x = function (s) { return Math.sin(2 * Math.PI * t[0] * s) + Math.sin(2 * Math.PI * t[1] * s); };
    Array.prototype.forEach.call(document.querySelectorAll("[data-key]"), function (b) {
      b.classList.toggle("on", b.dataset.key === key); b.setAttribute("aria-pressed", b.dataset.key === key);
    });

    var shown = dur * num("tspan") / 100, n = Math.min(60000, Math.ceil(shown * 32000));
    var curve = SB.signal.sample(x, n + 1, shown / n);
    pTime.draw({ x: [0, shown * 1000], y: [-2.2, 2.2], series: [{ type: "line", name: "Key " + key, color: "#0a5fb4", width: 1.5, x: curve.t.map(function (s) { return s * 1000; }), y: curve.y }] });

    var smp = SB.signal.sample(x, Math.round(FS * dur), 1 / FS), win = $("hann").checked ? "hann" : "";
    var bins = SB.signal.spectrum(smp.y, FS, { window: win });
    var smooth = SB.signal.spectrum(smp.y, FS, { window: win, pad: 32768 });
    var s = [];
    if ($("smooth").checked) s.push({ type: "line", name: "Interpolated (zero-padded)", color: "#0a5fb4", width: 1.5, x: smooth.f, y: smooth.amp });
    if ($("bins").checked) s.push({ type: "dots", name: "FFT bins", color: "#c8321e", x: bins.f, y: bins.amp });
    var ref = s[0];
    pFreq.draw({ x: [0, FS / 2 * num("span") / 100], y: [0, 1.25], series: s, snap: function (f, reach) {
      var b = f, h = 0; for (var i = 0; i < ref.x.length; i++) if (Math.abs(ref.x[i] - f) <= reach && ref.y[i] > h) { h = ref.y[i]; b = ref.x[i]; } return b;
    } });

    SB.math.live("s(t) = " + SB.math.wave(1, t[0], 0) + " + " + SB.math.wave(1, t[1], 0));

    // decode the key from the spectrum alone, as an exchange would
    var fl = peak(smooth, 600, 1050), fh = peak(smooth, 1100, 1800);
    ui.readout([["Low tone: true / measured", t[0] + " / " + fl.toFixed(1) + " Hz"], ["High tone: true / measured", t[1] + " / " + fh.toFixed(1) + " Hz"],
      ["Bin spacing (1/duration)", fmt(bins.df) + " Hz"], ["Key decoded from spectrum", PAD[closest(LOW, fl)][closest(HIGH, fh)]]]);
  }

  function press(key) {
    $("key").value = key;
    if (sound) sound.stop();
    var t = tones(key);
    sound = SB.audio.play([{ f: t[0], a: 1 }, { f: t[1], a: 1 }], num("dur") / 1000);
    ui.refresh();
  }
  $("keypad").addEventListener("click", function (e) { var b = e.target.closest("[data-key]"); if (b) press(b.dataset.key); });
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || /^(number)$/.test(e.target.type) || e.target.tagName === "SELECT") return;
    var k = e.key.toUpperCase(); if (k.length === 1 && tones(k)) { e.preventDefault(); press(k); }
  });
  $("controls").addEventListener("reset", function () { $("key").value = "2"; });

  ui.init(update);
})();
