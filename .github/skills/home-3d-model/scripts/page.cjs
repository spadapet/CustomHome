'use strict';
// Opens the built home-3d page in headless Edge or Chrome, for pictures and for running test scripts in the page.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const BUILT = path.resolve(__dirname, '../../../../home-3d/index.html');
const BROWSERS = [
  process.env.HOME3D_BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/microsoft-edge',
];

const browser = () => BROWSERS.find((b) => b && fs.existsSync(b));

// Reads `--name value` and `--flag` options, and leaves the rest in `args`.
function parse(argv, flags = ['gpu']) {
  const args = [], options = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) args.push(argv[i]);
    else { const name = argv[i].slice(2); options[name] = flags.includes(name) ? true : argv[++i]; }
  }
  return { args, options };
}

// Runs `script` (page source text) about a second after the page loads, with the whole house drawn. Returns the finished page's HTML,
// or saves a screenshot when `png` is given. `before` runs ahead of the page's own code. The committed page is only read, never changed.
function open(script, { html = BUILT, png, gpu = false, size = [1600, 1000], budget = 15000, before = '' } = {}) {
  const exe = browser();
  if (!exe) throw new Error('No Edge or Chrome found. Set HOME3D_BROWSER to its full path.');
  const page = fs.readFileSync(html, 'utf8'), end = page.lastIndexOf('</body>');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'home3d-'));
  try {
    const file = path.join(dir, 'page.html');
    const start = `<script>
window.onerror = (m, f, l) => { document.body.dataset.error = m + ' at line ' + l; };
window.onunhandledrejection = (e) => { document.body.dataset.error = String(e.reason?.stack ?? e.reason); };
{ const frame = window.requestAnimationFrame; window.requestAnimationFrame = (f) => { window.requestAnimationFrame = frame; return setTimeout(f); }; } // the page starts after its first frame, which may never come here
${before}
</script>`;
    const run = `<script>setTimeout(async () => {
  for (let n = 0; !window.home3d && n < 100; n++) await new Promise((go) => setTimeout(go, 50));
  const H = window.home3d, done = (value) => { document.body.dataset.out = encodeURIComponent(JSON.stringify(value) ?? 'null'); };
  try { H.finish?.(); ${script}
  } catch (e) { document.body.dataset.error = e.stack; }
}, 1000);</script>`;
    fs.writeFileSync(file, page.slice(0, end).replace(/<body[^>]*>/, (b) => b + start) + run + page.slice(end));
    const out = spawnSync(exe, [
      '--headless=new', '--hide-scrollbars', '--no-first-run', '--force-device-scale-factor=1', '--mute-audio',
      `--user-data-dir=${path.join(dir, 'profile')}`, `--window-size=${size.join(',')}`, `--virtual-time-budget=${budget}`,
      ...(gpu ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']),
      ...(png ? [`--screenshot=${path.resolve(png)}`] : ['--dump-dom']), pathToFileURL(file).href,
    ], { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 300000 });
    if (out.error) throw out.error;
    if (png && !fs.existsSync(png)) throw new Error('The browser made no picture.\n' + out.stderr);
    return out.stdout;
  } finally {
    try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { console.warn('Could not delete', dir); }
  }
}

// Runs `script` and returns the value it passes to `done(...)`. Throws if the page had an error.
function evaluate(script, options) {
  const dom = open(script, options), body = dom.match(/<body[^>]*>/)?.[0] ?? '';
  const error = body.match(/data-error="([^"]*)"/)?.[1], out = body.match(/data-out="([^"]*)"/)?.[1];
  if (error) throw new Error(error);
  if (out === undefined) throw new Error('The script did not call done(value) in time. Try a larger budget.');
  return JSON.parse(decodeURIComponent(out));
}

module.exports = { parse, open, evaluate, browser, BUILT };
