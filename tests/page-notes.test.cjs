'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const notesDirectory = path.join(root, 'docs', 'page-notes');
const archives = fs.readdirSync(notesDirectory).filter(file => file.endsWith('.md'));
const sitePages = ['appliances', 'elevations', 'floor-plan', 'index'];
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('the site keeps only Home, Floor plan, Appliances and Elevations, while every requirement note stays', () => {
  assert.equal(archives.length, 26);
  assert.deepEqual(fs.readdirSync(root).filter(file => file.endsWith('.html') && read(file).includes('class="sidebar"')).sort(), sitePages.map(key => `${key}.html`).sort());
  for (const archive of archives) {
    const notes = read(`docs/page-notes/${archive}`);
    assert.equal(/^\[Page\]\(/.test(notes), sitePages.includes(path.basename(archive, '.md')), `${archive}: links to its page only when there is one`);
    assert.match(notes, /^# /m, `${archive}: real Markdown headings`);
  }
});

test('menus list exactly the remaining pages', () => {
  for (const key of sitePages) {
    const source = read(`${key}.html`);
    const menus = [...source.matchAll(/<nav\b[^>]*>([\s\S]*?)<\/nav>/g)].map(menu => [...menu[1].matchAll(/href="([^"]+)"/g)].map(link => link[1]));
    assert.deepEqual(menus, Array(2).fill(['index.html', 'floor-plan.html', 'appliances.html', 'elevations.html']), `${key}: phone and desktop menus`);
    assert.doesNotMatch(source, /nav-group|side-title/, `${key}: one plain list without section titles`);
  }
});

test('home page holds only the 3D link and the front elevation', () => {
  const article = read('index.html').match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  assert.equal(article.replace(/<[^>]+>/g, '').trim(), 'Interactive 3D elevation and floor plan');
  assert.deepEqual([...new Set([...article.matchAll(/href="([^"]+)"/g)].map(link => link[1]))], ['home-3d/index.html']);
  assert.deepEqual([...article.matchAll(/<img\b[^>]*src="([^"]+)"/g)].map(image => image[1]), ['assets/images/home/front-elevation.png']);
});

test('floor plan page shows the front elevation drawing, then the first floor, second floor and basement', () => {
  const article = read('floor-plan.html').match(/<article\b[^>]*>([\s\S]*?)<\/article>/)[1];
  assert.equal(article.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), 'Floor plan Front elevation First floor Second floor Basement');
  const images = [...article.matchAll(/<img\b[^>]*src="([^"]+)"[^>]*width="(\d+)" height="(\d+)"/g)];
  assert.deepEqual(images.map(image => path.basename(image[1])), ['front-elevation-blueprint.png', 'floor-plan-first.svg', 'floor-plan-second.svg', 'floor-plan-basement.svg']);
  for (const [, file, width, height] of images.slice(1)) assert.deepEqual(read(file).match(/viewBox="\S+ \S+ ([^"]+)"/)[1].split(' ').map(value => String(Math.round(value))), [width, height], file);
});

test('content pages stay concise, link their notes and retain their anchors', () => {
  for (const key of ['appliances', 'elevations']) {
    const article = read(`${key}.html`).match(/<article\b[^>]*>([\s\S]*?)<\/article>/)[1];
    const text = article.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    assert.ok(text.split(' ').length <= (key === 'appliances' ? 500 : 210), `${key}: stays concise`);
    assert.match(article, new RegExp(`href="docs/page-notes/${key}\\.md">Details</a>`));
    if (key === 'elevations') {
      assert.deepEqual([...article.matchAll(/<img\b[^>]*src="([^"]+)"/g)].map(image => image[1]), ['assets/images/exterior/owner-provided-front-elevation.png']);
      continue;
    }
    for (const [, id] of read(`docs/page-notes/${key}.md`).matchAll(/<a id="([^"]+)"><\/a>/g)) assert.ok(article.includes(`id="${id}"`), `${key}: retained #${id}`);
  }
});

test('archive links resolve relative to their new directory, including old same-page anchors', () => {
  let localLinks = 0;
  for (const archive of archives) {
    const notes = read(`docs/page-notes/${archive}`);
    const references = [...notes.matchAll(/\]\(([^)\n]+)\)/g)].map(match => match[1]);
    references.push(...[...notes.matchAll(/\b(?:href|src)="([^"]+)"/g)].map(match => match[1]));
    for (const reference of references) {
      if (/^(?:[a-z]+:|\/\/)/i.test(reference)) continue;
      const [filename, fragment] = reference.split('#');
      if (!filename) {
        assert.ok(notes.includes(`id="${fragment}"`), `${archive}: ${reference}`);
        continue;
      }
      const target = path.resolve(notesDirectory, decodeURIComponent(filename.split('?')[0]));
      assert.ok(fs.existsSync(target), `${archive}: ${reference}`);
      localLinks++;
    }
  }
  assert.ok(localLinks > 100, 'Validate the full archived links, not just page backlinks');
});

test('pages with pictures use the full width without cropping', () =>
{
  const styles = read('assets/css/style.css');
  assert.match(styles, /\.content\.image-first\{max-width:none\}/);
  assert.match(styles, /body:has\(\.content\.image-first\) \.layout\{display:grid;grid-template-columns:184px minmax\(0,1fr\);max-width:none\}/);
  assert.match(styles, /@media\(max-width:760px\)\{body:has\(\.content\.image-first\) \.layout\{display:block\}\}/);
  assert.doesNotMatch(styles, /body:has\(\.content\.image-first\) \.sidebar\{display:none\}/);
  assert.match(styles, /\.image-first \.room-gallery\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
  assert.match(styles, /\.image-first \.room-gallery img\{[^}]*width:100%;height:auto;max-height:none;object-fit:contain/);
});

test('appliance package lists the built-in appliances in the house model, and its totals add up', async () => {
  const page = read('appliances.html');
  const { PRODUCTS } = await import(pathToFileURL(path.join(root, 'home-3d/src/products.js')));
  const table = page.match(/<tbody>[\s\S]*?<\/tbody>/)[0];
  for (const id of ['freezer', 'fridge', 'speedOven', 'steamOven', 'cooktop', 'dishDrawers', 'dishwasher', 'waterTap', 'washer', 'dryer']) {
    const model = PRODUCTS[id][0].replace(/^(Sub-Zero|Thermador|Wolf|Fisher & Paykel|GE Profile|InSinkErator|GE) /, '');
    assert.ok(table.includes(model), `${id}: ${model}`);
  }
  const cents = text => [...text.matchAll(/\$([\d,]+\.\d\d)/g)].map(m => Math.round(Number(m[1].replace(/,/g, '')) * 100));
  const prices = cents(table), subtotal = prices.reduce((a, b) => a + b, 0), tax = Math.round(subtotal * 0.06);
  assert.equal(prices.length, 9);
  assert.ok(page.includes(PRODUCTS.washTower[0]) && !table.includes('WashTower'), 'The guest tower is optional, so it is listed below the total');
  for (const file of ['appliances.html', 'docs/page-notes/appliances.md']) {
    const text = read(file), at = text.indexOf('Package subtotal');
    assert.deepEqual(cents(text.slice(0, at)), prices, file);
    assert.deepEqual(cents(text.slice(at)).slice(0, 3), [subtotal, tax, subtotal + tax], file);
  }
  assert.doesNotMatch(page, /room-gallery|assets\/images\/rooms\//, 'No kitchen picture on this page');
});

test('owner requirements and unresolved safety holds remain in the full notes', () => {
  assert.match(read('docs/page-notes/elevations.md'), /4\.5:12/);
  assert.match(read('docs/page-notes/elevations.md'), /November 22/);
  assert.match(read('docs/page-notes/kitchen.md'), /November 30 appliance package/);
  assert.match(read('docs/page-notes/living-room.md'), /no quarter-round or shoe molding/i);
  assert.match(read('docs/page-notes/patio.md'), /Do not operate the firepit under (this|the patio) roof/);
  assert.match(read('docs/page-notes/basement.md'), /fire separation/);
});
