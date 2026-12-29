// python.js: runs a Python program inside the page with Pyodide, which is Python compiled for the browser.
// Nothing is downloaded until the first run. The work is done in a worker, so the page stays usable.
//
// To serve Python from your own site instead: put the files of the Pyodide release in a folder
// and change HOME to its full address, ending in "/".
(function () {
  "use strict";
  var HOME = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";

  var WORKER = `
import { loadPyodide } from "HOME_ADDRESSpyodide.mjs";
const say = (kind, data, move) => postMessage({ kind, data }, move || []);
const ready = (async () => {
  const py = await loadPyodide({ indexURL: "HOME_ADDRESS", env: { MPLBACKEND: "AGG", HOME: "/home/pyodide" } });
  py.setStdout({ batched: t => say("print", t + "\\n") });
  py.setStderr({ batched: t => say("print", t + "\\n") });
  return py;
})();
ready.catch(e => say("failed", String(e)));
const FIGURES = \`
def _figures():
    import io, sys, warnings
    warnings.simplefilter("ignore")
    plt = sys.modules.get("matplotlib.pyplot")
    out = []
    if plt:
        for n in plt.get_fignums():
            f = plt.figure(n)
            b = io.BytesIO()
            f.savefig(b, format="png", dpi=150, bbox_inches="tight")
            names = [a.get_title() for a in f.axes if a.get_title()]
            out.append((names[0] if names else f"Figure {n}", b.getvalue()))
        plt.close("all")
    warnings.resetwarnings()
    return out
_figures()
\`;
onmessage = async m => {
  let py;
  try { py = await ready; } catch (e) { return; }
  try {
    say("status", "Loading the packages this program needs");
    await py.loadPackagesFromImports(m.data.code, { messageCallback: () => {}, errorCallback: t => say("print", t + "\\n") });
    for (const f of m.data.files) py.FS.writeFile(f.name, f.bytes);
    // graphs are collected at the end, so show() has nothing to do
    if (/matplotlib/.test(m.data.code)) py.runPython("import matplotlib.pyplot as p; p.close('all'); p.show = lambda *a, **k: None");
    say("status", "Running");
    const space = py.runPython("{'__name__': '__main__'}");
    try { py.runPython(m.data.code, { globals: space, filename: "program.py" }); }
    catch (e) {
      const t = String(e.message || e), stop = /SystemExit: (.*)/.exec(t), at = t.indexOf('  File "program.py"');
      say("problem", stop ? stop[1] : (at >= 0 ? t.slice(at) : t).trim());
    }
    space.destroy();
    const list = py.runPython(FIGURES), figures = [];
    for (const f of list.toJs()) figures.push({ name: f[0], png: f[1] });
    list.destroy(); say("done", figures);
  } catch (e) { say("problem", String(e.message || e)); say("done", []); }
};
`;

  var worker = null, loaded = false, on = null;
  function stop() { if (worker) worker.terminate(); worker = null; loaded = false; on = null; }
  // events: status(text), print(text), problem(text), done(list of { name, png })
  function run(code, files, events) {
    on = events;
    if (!worker) {
      var source = WORKER.replace(/HOME_ADDRESS/g, HOME);
      // a page opened straight from disk may not start a worker from a blob address, but it may from a data address
      var url = location.protocol === "file:" ? "data:text/javascript;charset=utf-8," + encodeURIComponent(source) : URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
      worker = new Worker(url, { type: "module" });
      var broken = function () { var o = on; stop(); if (o) { o.problem("Python could not be downloaded. Check the internet connection and try again."); o.done([]); } };
      worker.onerror = broken;
      worker.onmessage = function (m) {
        if (!on) return;
        if (m.data.kind === "failed") return broken();
        loaded = loaded || m.data.kind === "status";
        on[m.data.kind](m.data.data);
      };
    }
    if (!loaded) on.status("Loading Python. The first time, this can take a minute");
    worker.postMessage({ code: code, files: files });
  }
  // 16-bit WAV file from samples: whole numbers are kept exactly, others are taken as -1 to 1
  function wav(y, fs) {
    var v = new DataView(new ArrayBuffer(44 + y.length * 2)), whole = y instanceof Int16Array;
    function put(o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
    put(0, "RIFF"); v.setUint32(4, 36 + y.length * 2, true); put(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, fs, true); v.setUint32(28, fs * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); put(36, "data"); v.setUint32(40, y.length * 2, true);
    for (var i = 0; i < y.length; i++) v.setInt16(44 + i * 2, whole ? y[i] : Math.max(-1, Math.min(1, y[i])) * 32767, true);
    return new Uint8Array(v.buffer);
  }
  SB.python = { run: run, stop: stop, wav: wav };
})();
