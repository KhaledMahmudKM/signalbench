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
  return { context: context, play: play };
})();
