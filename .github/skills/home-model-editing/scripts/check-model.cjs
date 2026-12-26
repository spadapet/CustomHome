'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFile } = require('node:child_process');

const root = path.resolve(__dirname, '..', '..', '..', '..');
const testDirectory = path.join(root, 'tests');
const testFiles = fs.readdirSync(testDirectory).filter((name) => name.endsWith('.test.cjs')).sort();
const selectors = [...new Set(process.argv.slice(2))];
const selected = selectors.length ? selectors.map((name) => {
  if (!/^[a-z0-9-]+$/.test(name) || !testFiles.includes(`${name}.test.cjs`)) throw new Error(`Unknown test suite "${name}". Available: ${testFiles.map((file) => file.replace('.test.cjs', '')).join(', ')}`);
  return `${name}.test.cjs`;
}) : testFiles;

if (!selected.length) throw new Error('No test suites were found.');

function run(args) {
  return new Promise((resolve) => execFile(process.execPath, args, { cwd: root, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }, (error, stdout, stderr) => resolve({ error, stdout, stderr })));
}

// Runs the jobs side by side and returns their output in order. The first failure in that order is the one reported.
async function runAll(jobs) {
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(jobs.length, os.availableParallelism?.() ?? os.cpus().length) }, async () => {
    while (next < jobs.length) { const i = next++; results[i] = await run(jobs[i].args); }
  }));
  return results.map(({ error, stdout, stderr }, i) => {
    if (error) {
      process.stderr.write(stdout || '');
      process.stderr.write(stderr || '');
      throw new Error(`${jobs[i].label} failed (${error.signal || error.code}).`);
    }
    return stdout;
  });
}

function scriptFiles(directory) {
  return fs.readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? scriptFiles(file) : /\.(?:js|cjs|mjs)$/.test(entry.name) ? [file] : [];
  });
}

const scripts = [
  ...fs.readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isFile() && /\.(?:js|cjs|mjs)$/.test(entry.name)).map((entry) => entry.name),
  ...scriptFiles(path.join('assets', 'js')),
  ...scriptFiles('scripts')
];

async function main() {
  await runAll([...scripts, __filename].map((file) => ({ args: ['--check', file], label: file })));

  let total = 0;
  const results = [];
  const outputs = await runAll(selected.map((file) => ({ args: ['--test-reporter=tap', path.join(testDirectory, file)], label: file })));
  for (const [i, file] of selected.entries()) {
    const output = outputs[i];
    const count = output.match(/^# tests (\d+)\r?$/m);
    const failures = output.match(/^# fail (\d+)\r?$/m);
    if (!count || !failures || Number(failures[1]) !== 0) {
      process.stderr.write(output);
      throw new Error(`${file} did not report a successful TAP summary.`);
    }
    total += Number(count[1]);
    results.push(`${file}: ${count[1]} passed`);
  }

  console.log(`Syntax checked: ${scripts.length + 1} JavaScript files\n${results.join('\n')}\nTotal: ${total} tests passed in ${selected.length} suites.`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
