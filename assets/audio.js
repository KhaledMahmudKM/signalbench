// audio.js: small Web Audio helper shared by the apps.
window.SB = window.SB || {};

SB.audio = (function () {
  "use strict";
  var ctx = null, LEVEL = 0.18;
  function context() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // Play [{ f, a }] sines together. seconds omitted = until stop().
  // Pass { wave: PeriodicWave, f } instead of a list to play one custom wave.
  function play(src, seconds, onEnd) {
    var c = context(), out = c.createGain(), now = c.currentTime + 0.01, oscs = [];
    out.gain.setValueAtTime(0, now); out.gain.linearRampToValueAtTime(LEVEL, now + 0.004);
    out.connect(c.destination);
    if (src.wave) {
      var w = c.createOscillator(); w.setPeriodicWave(src.wave); w.frequency.value = src.f; w.connect(out); oscs.push(w);
    } else {
      var total = src.reduce(function (s, p) { return s + Math.abs(p.a); }, 0) || 1;
      src.forEach(function (p) {
        var o = c.createOscillator(), g = c.createGain();
        o.frequency.value = p.f; g.gain.value = p.a / total; o.connect(g); g.connect(out); oscs.push(o);
      });
    }
    oscs.forEach(function (o) { o.start(now); });
    function stopAt(t) {
      out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(LEVEL, t); out.gain.linearRampToValueAtTime(0, t + 0.005);
      oscs.forEach(function (o) { try { o.stop(t + 0.01); } catch (e) { /* already stopped */ } });
    }
    if (oscs.length && onEnd) oscs[0].onended = onEnd;
    if (seconds) stopAt(now + Math.max(0.01, seconds - 0.005));
    return { osc: oscs[0], stop: function () { stopAt(c.currentTime + 0.006); } };
  }
  // Play an array of samples once. Returns { stop }.
  function samples(y, fs, onEnd) {
    var c = context(), b = c.createBuffer(1, y.length, fs), d = b.getChannelData(0), n = y.length, ramp = Math.min(200, n >> 1);
    for (var i = 0; i < n; i++) d[i] = Math.max(-1, Math.min(1, y[i])) * Math.min(1, i / ramp, (n - 1 - i) / ramp);
    var s = c.createBufferSource(), g = c.createGain(); g.gain.value = 0.4;
    s.buffer = b; s.connect(g); g.connect(c.destination); s.onended = onEnd; s.start();
    return { stop: function () { s.onended = null; try { s.stop(); } catch (e) { /* already stopped */ } } };
  }
  // Buttons that play one sound at a time: players({ buttonId: function () { return { y, fs }; } })
  function players(map) {
    var on = null;
    function off() { if (!on) return; on.sound.stop(); reset(on.b); on = null; }
    function reset(b) { b.textContent = b.dataset.label; b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); }
    Object.keys(map).forEach(function (id) {
      var b = document.getElementById(id); b.dataset.label = b.textContent;
      b.addEventListener("click", function () {
        var same = on && on.b === b; off(); if (same) return;
        var s = map[id](); if (!s) return;
        on = { b: b, sound: samples(s.y, s.fs, function () { reset(b); on = null; }) };
        b.textContent = "Stop"; b.classList.add("on"); b.setAttribute("aria-pressed", "true");
      });
    });
    return { stop: off };
  }
  // Read an audio file: one channel, at most maxSec seconds. Promise of { y, fs, cut }.
  function open(file, maxSec) {
    return file.arrayBuffer().then(function (b) { return context().decodeAudioData(b); }).then(function (b) {
      var n = Math.min(b.length, maxSec * b.sampleRate), y = new Float32Array(n);
      for (var c = 0; c < b.numberOfChannels; c++) { var d = b.getChannelData(c); for (var i = 0; i < n; i++) y[i] += d[i] / b.numberOfChannels; }
      return { y: y, fs: b.sampleRate, cut: b.length > n };
    });
  }
  return { context: context, play: play, samples: samples, players: players, open: open };
})();
