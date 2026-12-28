// Error Detection and Correction: parity, checksum, CRC and Hamming code on a short message
(function () {
  "use strict";
  var ui = SB.ui, $ = ui.$, num = ui.num, fmt = SB.Plot.fmt, TRIES = 20000;
  var BLUE = "#0a5fb4", RED = "#c8321e", GRAY = "#8994a3";
  var pMiss = new SB.Plot("miss", { title: "Damaged frames that slip through", xLabel: "Number of flipped bits", yLabel: "Share of all cases", height: 250 });
  var pRate = new SB.Plot("rate", { title: "Frames against channel quality", xLabel: "Bit error rate of the channel", yLabel: "Share of frames", height: 250, legend: true });
  var POLY = { crc3: "1011", crc4: "10011", crc8: "100000111", crc16: "10001000000100001" };

  function add(a, b) { return a ^ b; }
  function remainder(bits, poly) {            // long division without carries; bits already hold the check part
    var r = bits.slice(), n = poly.length - 1;
    for (var i = 0; i + n < r.length; i++) if (r[i]) for (var j = 0; j <= n; j++) r[i + j] ^= poly[j];
    return r.slice(r.length - n);
  }
  function sum8(bits) {                       // sum of 8-bit words; a carry out is added back at the right
    var s = 0; for (var i = 0; i < bits.length; i += 8) { var w = 0; for (var j = 0; j < 8; j++) w = w * 2 + bits[i + j]; s += w; if (s > 255) s -= 255; }
    return s;
  }
  function toBits(v, n) { var b = []; for (var i = n - 1; i >= 0; i--) b.push((v >> i) & 1); return b; }

  // each method: encode(message) -> frame, isCheck(i), read(frame) -> { ok, frame, fixed: [positions] }
  function method(id, m) {
    if (id === "parity") return { r: 1, size: m + 1, check: function (i) { return i === m; }, encode: function (d) { return d.concat(d.reduce(add, 0)); }, read: function (f) { return { ok: f.reduce(add, 0) === 0, frame: f, fixed: [] }; } };
    if (id === "sum") return { r: 8, size: m + 8, check: function (i) { return i >= m; }, encode: function (d) { return d.concat(toBits(255 - sum8(d), 8)); }, read: function (f) { return { ok: sum8(f) === 255, frame: f, fixed: [] }; } };
    if (id === "hamming") {
      var blocks = m / 4;                     // positions 1 to 7 of each block: p1 p2 d1 p4 d2 d3 d4
      return { r: 3 * blocks, size: 7 * blocks, check: function (i) { return i % 7 === 0 || i % 7 === 1 || i % 7 === 3; },
        encode: function (d) { var f = []; for (var b = 0; b < blocks; b++) { var x = d.slice(4 * b, 4 * b + 4); f.push(x[0] ^ x[1] ^ x[3], x[0] ^ x[2] ^ x[3], x[0], x[1] ^ x[2] ^ x[3], x[1], x[2], x[3]); } return f; },
        read: function (f) { var g = f.slice(), fixed = []; for (var b = 0; b < blocks; b++) { var s = 0; for (var i = 1; i <= 7; i++) if (g[7 * b + i - 1]) s ^= i; if (s) { g[7 * b + s - 1] ^= 1; fixed.push(7 * b + s - 1); } } return { ok: true, frame: g, fixed: fixed }; } };
    }
    var poly = POLY[id].split("").map(Number), r = poly.length - 1;
    return { r: r, size: m + r, poly: poly, check: function (i) { return i >= m; }, encode: function (d) { return d.concat(remainder(d.concat(new Array(r).fill(0)), poly)); },
      read: function (f) { return { ok: remainder(f, poly).indexOf(1) < 0, frame: f, fixed: [] }; } };
  }
  function data(M, f) { return f.filter(function (v, i) { return !M.check(i); }); }
  function flipped() { return $("flip").value.split(".").filter(Boolean).map(Number); }
  function setFlips(list) { $("flip").value = list.sort(function (a, b) { return a - b; }).join("."); ui.refresh(); }

  var memo = {}, frameSize = 0;
  // share of k-bit errors that the receiver accepts although the message is wrong, or repairs wrongly
  function shares(id, M, sent) {
    var key = id + "|" + sent.join(""); if (memo.key === key) return memo.out;
    var out = [0], rand = SB.signal.random(3), n = sent.length;
    for (var k = 1; k <= 8; k++) {
      var missed = 0, all = 0;
      var test = function (e) { var f = sent.slice(); e.forEach(function (i) { f[i] ^= 1; }); var got = M.read(f); all++; if (got.ok && got.frame.some(function (v, i) { return v !== sent[i] && !M.check(i); })) missed++; };
      if (k > n) { out.push(null); continue; }
      if (k === 1) for (var a = 0; a < n; a++) test([a]);
      else if (k === 2) for (a = 0; a < n; a++) for (var b = a + 1; b < n; b++) test([a, b]);
      else for (var t = 0; t < TRIES / (n > 40 ? 2 : 1); t++) { var e = []; while (e.length < k) { var p = Math.floor(rand() * n); if (e.indexOf(p) < 0) e.push(p); } test(e); }
      out.push(missed / all);
    }
    memo = { key: key, out: out }; return out;
  }

  function row(box, name, bits, M, mark, onClick) {
    var r = document.createElement("div"), l = document.createElement("span"); r.className = "frame-row"; l.className = "frame-name"; l.textContent = name; r.appendChild(l);
    var cells = document.createElement("div"); cells.className = "frame-cells"; r.appendChild(cells);
    bits.forEach(function (v, i) {
      var c = document.createElement(onClick ? "button" : "span"); c.className = "cell" + (M.check(i) ? " check-bit" : "") + (mark[i] ? " " + mark[i] : ""); c.textContent = v;
      if (onClick) { c.type = "button"; c.dataset.i = i; c.title = "Flip bit " + (i + 1); c.setAttribute("aria-label", "Received bit " + (i + 1) + ": " + v + ". Press to flip."); }
      cells.appendChild(c);
    });
    box.appendChild(r);
  }

  function update() {
    var id = ui.radio("method") === "crc" ? $("poly").value : ui.radio("method"), msg = $("msg").value.replace(/[^01]/g, "").split("").map(Number); if (!msg.length) msg = [0];
    $("poly").disabled = ui.radio("method") !== "crc";
    var unit = id === "sum" ? 8 : id === "hamming" ? 4 : 1, pad = (unit - msg.length % unit) % unit; for (var i = 0; i < pad; i++) msg.push(0);
    var M = method(id, msg.length), sent = M.encode(msg), flips = flipped().filter(function (i) { return i < sent.length; }), got = sent.slice(); frameSize = sent.length;
    flips.forEach(function (i) { got[i] ^= 1; });
    if ($("attack").checked) got = M.encode(data(M, got));        // an attacker works out new check bits for the changed message
    var res = M.read(got), wrong = data(M, res.frame).some(function (v, i) { return v !== msg[i]; });

    var box = $("cells"), focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.i : null, red = {}, green = {}; box.textContent = "";
    got.forEach(function (v, i) { if (v !== sent[i]) red[i] = "bad"; });
    row(box, "Sent", sent, M, {}); row(box, "Received", got, M, red, true);
    if (id === "hamming") { res.frame.forEach(function (v, i) { if (v !== sent[i]) green[i] = "bad"; else if (res.fixed.indexOf(i) >= 0) green[i] = "good"; }); row(box, "Repaired", res.frame, M, green); }
    if (focus != null) { var again = box.querySelector('[data-i="' + focus + '"]'); if (again) again.focus(); }

    var miss = shares(id, M, sent), K = [], Y = [], labels = [];
    miss.forEach(function (v, k) { if (!k || v === null) return; if (v > 0) { K.push(k); Y.push(Math.log10(v)); } labels.push({ x: k, y: v > 0 ? Math.log10(v) : -5, text: v > 0 ? (v >= 0.0995 ? Math.round(v * 100) : +(v * 100).toPrecision(2)) + "%" : "0%" }); });
    pMiss.draw({ x: [0.4, 8.6], y: [-5, 0.5], logY: true, noHover: true, series: [{ type: "scatter", name: "Slipped through", color: RED, r: 5, x: K, y: Y }], labels: labels });

    var n = sent.length, m = msg.length, X = [], A = [], B = [], blocks = n / 7;
    for (var v = -5; v <= -0.999; v += 0.05) {
      var p = Math.pow(10, v), q = 1 - p, s = 0, w = Math.pow(q, n), sum = 0; X.push(v);
      if (id === "hamming") s = -Math.expm1(blocks * Math.log(Math.pow(q, 7) + 7 * p * Math.pow(q, 6)));
      else { for (var k = 1; k <= n; k++) { w *= (n - k + 1) / k * p / q; sum += w * (k <= 8 ? miss[k] || 0 : id === "parity" ? (k % 2 ? 0 : 1) : Math.pow(2, -M.r)); } s = sum; }
      A.push(Math.log10(-Math.expm1(m * Math.log1p(-p)))); B.push(Math.max(-14, Math.log10(s + 1e-14)));
    }
    pRate.draw({ x: [-5, -1], y: [-12, 0], logX: true, logY: true, series: [{ type: "line", name: "Message damaged, without any code", color: GRAY, x: X, y: A }, { type: "line", name: id === "hamming" ? "Still wrong after repair" : "Damaged and not noticed", color: id === "hamming" ? BLUE : RED, x: X, y: B }] });

    var status = !res.ok ? "error found, asks again" : res.fixed.length ? "repaired bit " + res.fixed.map(function (i) { return i + 1; }).join(", ") : "accepts the frame";
    ui.readout([["Check bits", sent.filter(function (v, i) { return M.check(i); }).join("")], ["Frame", m + " + " + M.r + " bits"], ["Extra bits", (M.r / m * 100).toFixed(0) + "%"], ["Bits changed on the way", Object.keys(red).length], ["Receiver", status], ["Message accepted", !res.ok ? "no" : wrong ? "yes, but it is wrong" : "yes, correct"]]);
    ui.warn(res.ok && wrong ? ($("attack").checked ? "The change was not noticed. The attacker simply calculated new check bits. Only a secret key, as in an HMAC or a digital signature, prevents this." : id === "hamming" ? "Two or more bits changed in one block of 7, so the repair went wrong." : "The frame is damaged, but the check still fits, so nobody notices.") :
      pad ? pad + (pad === 1 ? " zero was" : " zeros were") + " added to the message, because this method works on groups of " + unit + " bits." : "");
    var checks = sent.filter(function (v, i) { return M.check(i); }).join("");
    SB.math.live(id === "parity" ? "p = d_1 \\oplus d_2 \\oplus \\cdots \\oplus d_{" + m + "} = " + checks : id === "sum" ? "c = \\overline{w_1 \\boxplus \\cdots \\boxplus w_{" + m / 8 + "}} = \\texttt{" + checks + "}" :
      id === "hamming" ? "p_1 = d_1 \\oplus d_2 \\oplus d_4, \\quad p_2 = d_1 \\oplus d_3 \\oplus d_4, \\quad p_4 = d_2 \\oplus d_3 \\oplus d_4" :
      "R(x) = x^{" + M.r + "} M(x) \\bmod \\left(" + M.poly.map(function (c, i) { var e = M.r - i; return c ? (e === 0 ? "1" : e === 1 ? "x" : "x^{" + e + "}") : ""; }).filter(Boolean).join(" + ") + "\\right) = \\texttt{" + checks + "}");
  }
  $("cells").addEventListener("click", function (e) {
    var b = e.target.closest("[data-i]"); if (!b) return;
    var i = +b.dataset.i, f = flipped(), at = f.indexOf(i); if (at < 0) f.push(i); else f.splice(at, 1); setFlips(f);
  });
  $("one").addEventListener("click", function () { var f = flipped().filter(function (i) { return i < frameSize; }), i; if (f.length >= frameSize) return; do i = Math.floor(Math.random() * frameSize); while (f.indexOf(i) >= 0); setFlips(f.concat(i)); });
  $("burst").addEventListener("click", function () { var len = Math.min(4, frameSize), a = Math.floor(Math.random() * (frameSize - len + 1)), f = []; for (var i = 0; i < len; i++) f.push(a + i); setFlips(f); });
  $("clear").addEventListener("click", function () { setFlips([]); });
  $("controls").addEventListener("reset", function () { $("flip").value = ""; });
  ui.init(update);
})();
