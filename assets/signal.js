// signal.js: the maths. No page or drawing code in here.
window.SB = window.SB || {};

SB.signal = (function () {
  "use strict";

  // In-place radix-2 FFT. Length must be a power of two.
  function fft2(re, im) {
    var n = re.length, i, j, k, len;
    for (i = 1, j = 0; i < n; i++) {
      var bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { var t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (len = 2; len <= n; len <<= 1) {
      var half = len >> 1;
      for (k = 0; k < half; k++) {
        var a = -2 * Math.PI * k / len, c = Math.cos(a), s = Math.sin(a);
        for (i = k; i < n; i += len) {
          var q = i + half;
          var xr = re[q] * c - im[q] * s, xi = re[q] * s + im[q] * c;
          re[q] = re[i] - xr; im[q] = im[i] - xi;
          re[i] += xr; im[i] += xi;
        }
      }
    }
  }

  // DFT of a real signal of ANY length (like MATLAB's fft).
  // Other lengths use Bluestein's method, so 100 samples really give 100 bins.
  function dft(x) {
    var n = x.length, re, im, i;
    if ((n & (n - 1)) === 0) {
      re = Float64Array.from(x); im = new Float64Array(n);
      fft2(re, im);
      return { re: re, im: im };
    }
    var m = 1; while (m < 2 * n) m <<= 1;
    var cr = new Float64Array(n), ci = new Float64Array(n);
    var ar = new Float64Array(m), ai = new Float64Array(m);
    var br = new Float64Array(m), bi = new Float64Array(m);
    for (i = 0; i < n; i++) {
      var ang = Math.PI * ((i * i) % (2 * n)) / n;
      cr[i] = Math.cos(ang); ci[i] = -Math.sin(ang);
      ar[i] = x[i] * cr[i]; ai[i] = x[i] * ci[i];
      br[i] = cr[i]; bi[i] = -ci[i];
      if (i) { br[m - i] = br[i]; bi[m - i] = bi[i]; }
    }
    fft2(ar, ai); fft2(br, bi);
    for (i = 0; i < m; i++) {
      var pr = ar[i] * br[i] - ai[i] * bi[i], pi = ar[i] * bi[i] + ai[i] * br[i];
      ar[i] = pr; ai[i] = -pi;            // conjugate: inverse FFT via forward FFT
    }
    fft2(ar, ai);
    re = new Float64Array(n); im = new Float64Array(n);
    for (i = 0; i < n; i++) {
      var r = ar[i] / m, q = -ai[i] / m;
      re[i] = r * cr[i] - q * ci[i]; im[i] = r * ci[i] + q * cr[i];
    }
    return { re: re, im: im };
  }

  // One-sided spectrum of x sampled at fs.
  //   amp[k]   peak amplitude (V): a 10 V sine reads 10
  //   power[k] average power into 1 ohm (W): a 10 V sine reads 50
  // DC and Nyquist have no negative-frequency twin, so they are not doubled.
  // opts.pad    zero-pad to this many samples (smoother curve, same resolution)
  // opts.window "hann" to reduce leakage
  function spectrum(x, fs, opts) {
    opts = opts || {};
    var n = x.length, m = Math.max(n, opts.pad || 0), y = new Float64Array(m), gain = 0, i;
    for (i = 0; i < n; i++) {
      var w = opts.window === "hann" ? 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n) : 1;
      y[i] = x[i] * w; gain += w;
    }
    var X = dft(y), K = Math.floor(m / 2) + 1;
    var f = new Float64Array(K), amp = new Float64Array(K), power = new Float64Array(K);
    for (i = 0; i < K; i++) {
      var single = i === 0 || (m % 2 === 0 && i === m / 2);
      f[i] = i * fs / m;
      amp[i] = Math.hypot(X.re[i], X.im[i]) / gain * (single ? 1 : 2);
      power[i] = single ? amp[i] * amp[i] : amp[i] * amp[i] / 2;
    }
    return { f: f, amp: amp, power: power, df: fs / m };
  }

  // Two-sided spectrum, from -fs/2 to fs/2. A sine of amplitude A shows as two
  // lines of A/2, each carrying a quarter of A squared.
  function twoSided(x, fs) {
    var n = x.length, X = dft(x), h = Math.floor(n / 2);
    var f = new Float64Array(n), amp = new Float64Array(n), power = new Float64Array(n);
    for (var i = 0; i < n; i++) {
      var k = i - h, b = (k + n) % n;
      f[i] = k * fs / n; amp[i] = Math.hypot(X.re[b], X.im[b]) / n; power[i] = amp[i] * amp[i];
    }
    return { f: f, amp: amp, power: power, df: fs / n };
  }

  // Smooth spectrum of a short signal: zero-padded to at least 4 times its length.
  function smooth(x, fs) {
    var m = 2048; while (m < 4 * x.length && m < 65536) m *= 2;
    while (m < x.length) m *= 2;
    return spectrum(x, fs, { pad: m });
  }

  // Thin a long line to about 2 * buckets points, keeping every peak.
  function thin(x, y, buckets) {
    var n = y.length, size = Math.ceil(n / buckets), X = [], Y = [];
    if (size < 3) return { x: x, y: y };
    for (var i = 0; i < n; i += size) {
      var lo = i, hi = i;
      for (var j = i; j < Math.min(n, i + size); j++) { if (y[j] < y[lo]) lo = j; if (y[j] > y[hi]) hi = j; }
      var a = Math.min(lo, hi), b = Math.max(lo, hi);
      X.push(x[a]); Y.push(y[a]); if (b !== a) { X.push(x[b]); Y.push(y[b]); }
    }
    return { x: X, y: Y };
  }

  // Evaluate fn at `count` points spaced `dt` apart, starting at t = 0.
  function sample(fn, count, dt) {
    var t = new Float64Array(count), y = new Float64Array(count);
    for (var i = 0; i < count; i++) { t[i] = i * dt; y[i] = fn(t[i]); }
    return { t: t, y: y };
  }

  return { dft: dft, spectrum: spectrum, twoSided: twoSided, smooth: smooth, thin: thin, sample: sample };
})();
