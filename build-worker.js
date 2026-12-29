// Wraps a theme HTML file into a deployable Cloudflare Worker (ES module).
//
// Usage:
//   node build-worker.js                       builds live/matrix-runner.html (the deployed default)
//   node build-worker.js designs/minimal.html   builds any other theme from the gallery instead
//
// The worker passes every request straight to your origin. Only when the
// origin responds with one of the listed failure codes (or doesn't respond
// at all) does it serve the embedded HTML instead.

const fs = require('fs');
const path = require('path');
const wrapTheme = require('./worker-template.js');

const DEFAULT_THEME = path.join(__dirname, 'live', 'matrix-runner.html');
const SOURCE = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_THEME;
const OUTPUT = path.join(__dirname, 'worker.js');

if (!fs.existsSync(SOURCE)) {
  console.error('Theme file not found:', SOURCE);
  console.error('Pick one from designs/, or add your own single-file HTML page.');
  process.exit(1);
}

const html = fs.readFileSync(SOURCE, 'utf8');

const worker = wrapTheme(html);

fs.writeFileSync(OUTPUT, worker);
console.log('worker.js written:', worker.length, 'bytes  (theme:', path.relative(__dirname, SOURCE), ')');
