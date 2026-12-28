// signal.js: the maths. No page or drawing code in here.
window.SB = window.SB || {};

SB.signal = (function () {
  "use strict";

  // In-place radix-2 FFT. Length must be a power of two.
  var table = null;      // sines and cosines, kept for the next FFT of the same length
  function fft2(re, im) {
    var n = re.length, i, j, k, len;
    for (i = 1, j = 0; i < n; i++) {
      var bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { var t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    if (!table || table.n !== n) {
      table = { n: n, c: new Float64Array(n / 2), s: new Float64Array(n / 2) };
      for (i = 0; i < n / 2; i++) { table.c[i] = Math.cos(2 * Math.PI * i / n); table.s[i] = -Math.sin(2 * Math.PI * i / n); }
    }
    for (len = 2; len <= n; len <<= 1) {
      var half = len >> 1, step = n / len;
      for (i = 0; i < n; i += len) for (k = 0; k < half; k++) {
        var c = table.c[k * step], s = table.s[k * step], p = i + k, q = p + half;
        var xr = re[q] * c - im[q] * s, xi = re[q] * s + im[q] * c;
        re[q] = re[p] - xr; im[q] = im[p] - xi;
        re[p] += xr; im[p] += xi;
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

  // Repeatable random numbers from 0 to 1, and normal (Gaussian) noise with spread 1
  function random(seed) {
    var a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function gaussian(rand) {
    var spare = null;
    return function () {
      if (spare !== null) { var s = spare; spare = null; return s; }
      var r = Math.sqrt(-2 * Math.log(1 - rand())), a = 2 * Math.PI * rand();
      spare = r * Math.sin(a); return r * Math.cos(a);
    };
  }

  // Butterworth filter of order n as a list of second-order sections [b0,b1,b2,a1,a2].
  // kind: "lp", "hp" (cut-off f1), "bp" or "bs" (band f1 to f2). Same design as MATLAB's butter.
  function butter(kind, n, f1, f2, fs) {
    var K = 2 * fs, w1 = K * Math.tan(Math.PI * f1 / fs), w2 = f2 ? K * Math.tan(Math.PI * f2 / fs) : 0;
    var W0 = w1 * w2, BW = w2 - w1, poles = [], k;       // W0 is the centre frequency squared
    function mul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
    function inv(a) { var d = a[0] * a[0] + a[1] * a[1]; return [a[0] / d, -a[1] / d]; }
    function root(a) { var r = Math.hypot(a[0], a[1]), re = Math.sqrt((r + a[0]) / 2), im = Math.sqrt(Math.max(0, (r - a[0]) / 2)); return [re, a[1] < 0 ? -im : im]; }
    for (k = 0; k < n; k++) {
      var th = Math.PI * (2 * k + n + 1) / (2 * n), p = [Math.cos(th), Math.sin(th)];
      if (Math.abs(p[1]) < 1e-12) p[1] = 0;
      if (kind === "lp") poles.push([p[0] * w1, p[1] * w1]);
      else if (kind === "hp") { p = inv(p); poles.push([p[0] * w1, p[1] * w1]); }
      else {
        if (kind === "bs") p = inv(p);
        p = [p[0] * BW, p[1] * BW];
        var q = mul(p, p), d = root([q[0] - 4 * W0, q[1]]);
        poles.push([(p[0] + d[0]) / 2, (p[1] + d[1]) / 2], [(p[0] - d[0]) / 2, (p[1] - d[1]) / 2]);
      }
    }
    // to the z plane, then pair each pole with its mirror image
    var z = poles.map(function (s) { return mul([K + s[0], s[1]], inv([K - s[0], -s[1]])); }), out = [], real = [];
    z.forEach(function (p) { if (p[1] > 1e-10) out.push([-2 * p[0], p[0] * p[0] + p[1] * p[1]]); else if (Math.abs(p[1]) <= 1e-10) real.push(p[0]); });
    real.sort(function (a, b) { return a - b; });
    while (real.length > 1) { var a = real.pop(), b = real.shift(); out.push([-(a + b), a * b]); }
    var w0 = 2 * Math.atan(Math.sqrt(W0) / K), c0 = Math.cos(w0), ref = { lp: 0, hp: Math.PI, bp: w0, bs: 0 }[kind];
    var tops = { lp: [1, 2, 1], hp: [1, -2, 1], bp: [1, 0, -1], bs: [1, -2 * c0, 1] }[kind];
    var sos = out.map(function (q) { return tops.concat(q); });
    if (real.length) sos.push([1, kind === "hp" ? -1 : 1, 0, -real[0], 0]);
    sos.forEach(function (s) { var g = gain([s], ref); s[0] /= g; s[1] /= g; s[2] /= g; });
    return sos;
  }
  // Size of the frequency response at w radians per sample
  function gain(sos, w) {
    var c = Math.cos(w), s = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w), g = 1;
    sos.forEach(function (q) { g *= Math.hypot(q[0] + q[1] * c + q[2] * c2, q[1] * s + q[2] * s2) / Math.hypot(1 + q[3] * c + q[4] * c2, q[3] * s + q[4] * s2); });
    return g;
  }
  function filter(sos, x) {
    var y = Float64Array.from(x);
    sos.forEach(function (q) {
      var u = 0, v = 0;
      for (var i = 0; i < y.length; i++) { var a = y[i], o = q[0] * a + u; u = q[1] * a - q[3] * o + v; v = q[2] * a - q[4] * o; y[i] = o; }
    });
    return y;
  }

  // Short-time spectra for a spectrogram: cols columns of a size-long Hann window. Levels in dB.
  function stft(x, size, cols) {
    var rows = size / 2, out = [], w = new Float64Array(size), i, k, sum = 0;
    for (i = 0; i < size; i++) { w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / size); sum += w[i]; }
    for (k = 0; k < cols; k++) {
      var mid = (k + 0.5) / cols * x.length, a = Math.round(mid - size / 2), re = new Float64Array(size), im = new Float64Array(size), col = new Float32Array(rows);
      for (i = 0; i < size; i++) { var j = a + i; if (j >= 0 && j < x.length) re[i] = x[j] * w[i]; }
      fft2(re, im);
      for (i = 0; i < rows; i++) col[i] = 20 * Math.log10(2 * Math.hypot(re[i], im[i]) / sum + 1e-9);
      out.push(col);
    }
    return out;
  }

  // Evaluate fn at `count` points spaced `dt` apart, starting at t = 0.
  function sample(fn, count, dt) {
    var t = new Float64Array(count), y = new Float64Array(count);
    for (var i = 0; i < count; i++) { t[i] = i * dt; y[i] = fn(t[i]); }
    return { t: t, y: y };
  }

  return { fft: fft2, dft: dft, spectrum: spectrum, twoSided: twoSided, smooth: smooth, thin: thin, random: random, gaussian: gaussian, butter: butter, gain: gain, filter: filter, stft: stft, sample: sample };
})();
