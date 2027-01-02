'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { fileURLToPath, pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..'), src = path.join(root, 'home-3d', 'src');
const options = { skip: !fs.existsSync(path.join(src, 'node_modules', 'three')) && 'home-3d/src packages are not installed' };
const load = () => import(pathToFileURL(path.join(src, 'cost.mjs')).href);

test('The cost estimate follows the house: it is the one the model gives now, and more of something costs more', options, async () => {
  const { FILE, amounts, appliances, items, page, total } = await load(), n = amounts(), buy = appliances(), all = (m) => total(items(m, buy)).all;
  assert.equal(fs.readFileSync(FILE, 'utf8').replaceAll('\r\n', '\n'), page(n, buy), 'build the model again');
  for (const [name, v] of Object.entries(n)) assert.ok(Number.isFinite(v) && v > 0, `${name}: ${v}`);
  const [low, likely, high] = all(n); assert.ok(low < likely && likely < high);
  for (const [name, count, , ...p] of Object.values(items(n, buy)).flat()) assert.ok(count > 0 && p[0] <= p[1] && p[1] <= p[2], name);
  assert.ok(all({ ...n, hardwood: n.hardwood + 100 })[1] > likely + 1600 && all({ ...n, brick: 0 })[1] < likely);
});

test('Nothing gives away where the cost estimate is', options, async () => {
  const { FILE } = await load(), name = path.parse(fileURLToPath(FILE)).name, page = fs.readFileSync(FILE, 'utf8');
  const found = execFileSync('git', ['grep', '-l', '-F', name], { cwd: root, encoding: 'utf8' }).trim().split('\n');
  assert.deepEqual(found, ['home-3d/src/cost.mjs']); assert.match(page, /<meta name="robots" content="noindex/); assert.match(page, /<meta name="referrer" content="no-referrer">/);
});
