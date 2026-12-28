# Signal Bench

Interactive signal processing tools by Khaled Mahmud. Plain HTML, CSS and JavaScript:
no server, no build step, no libraries.

## Publish on GitHub Pages
1. Upload everything in this folder to the top level of the repository.
2. Settings > Pages > Deploy from a branch > main, / (root).

All links are relative, so any repository name works. To try it offline, open `index.html`.

## Files
- `units.js`: the cards on the home page. Edit this to add an app or bring one online.
- `index.html`, `app.js`, `style.css`: the home page.
- `assets/`: code shared by the apps (`signal.js` FFT, `plot.js` plots, `ui.js` controls, `audio.js` sound, `app.css` styles).
- `combine/`, `fourier/`, `dtmf/`: one folder per app.

## Spectrum scaling
Spectra are one-sided. A 10 V sine reads 10 V in amplitude, or 50 W in power into 1 ohm.
