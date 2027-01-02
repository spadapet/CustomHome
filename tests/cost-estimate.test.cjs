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
  const { FILE, amounts, appliances, parts, page, total } = await load(), n = amounts(), buy = appliances(), add = (m) => total(parts(m, buy)), all = (m) => add(m).all;
  assert.equal(fs.readFileSync(FILE, 'utf8').replaceAll('\r\n', '\n'), page(n, buy), 'build the model again');
  for (const [name, v] of Object.entries(n)) assert.ok(Number.isFinite(v) && v > 0, `${name}: ${v}`);
  const [low, likely, high] = all(n); assert.ok(low < likely && likely < high);
  for (const [name, count, , ...p] of parts(n, buy).flatMap((p) => Object.values(p.groups).flat())) assert.ok(count > 0 && p[0] <= p[1] && p[1] <= p[2], name);
  assert.ok(all({ ...n, hardwood: n.hardwood + 100 })[1] > likely + 1600 && all({ ...n, brick: 0 })[1] < likely);
  const [builder, apart] = add(n).sums, [without, rest] = add({ ...n, cellar: 0, bare: n.bare + n.cellar }).sums; assert.ok(Math.abs(builder[1] + apart[1] - likely) < 1); // the two parts make the whole
  assert.ok(without[1] > builder[1] && rest[1] < apart[1] - 60000, 'finishing the basement is priced once, apart from the builder\u2019s part');
});

test('Nothing gives away where the cost estimate is', options, async () => {
  const { FILE } = await load(), name = path.basename(fileURLToPath(FILE)), page = fs.readFileSync(FILE, 'utf8');
  const found = execFileSync('git', ['grep', '-l', '-F', name], { cwd: root, encoding: 'utf8' }).trim().split('\n');
  assert.deepEqual(found, ['home-3d/src/cost.mjs']); assert.match(page, /<meta name="robots" content="noindex/); assert.match(page, /<meta name="referrer" content="no-referrer">/);
});
