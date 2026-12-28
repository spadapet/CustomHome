'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const notesDirectory = path.join(root, 'docs', 'page-notes');
const archives = fs.readdirSync(notesDirectory).filter(file => file.endsWith('.md'));
const sitePages = ['appliances', 'elevations', 'index'];
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('the site keeps only Home, Appliances and Elevations, while every requirement note stays', () => {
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
    assert.deepEqual(menus, Array(2).fill(['index.html', 'appliances.html', 'elevations.html']), `${key}: phone and desktop menus`);
    assert.doesNotMatch(source, /nav-group|side-title/, `${key}: one plain list without section titles`);
  }
});

test('home page holds only the 3D link and the front elevation', () => {
  const article = read('index.html').match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  assert.equal(article.replace(/<[^>]+>/g, '').trim(), 'Interactive 3D elevation and floor plan');
  assert.deepEqual([...new Set([...article.matchAll(/href="([^"]+)"/g)].map(link => link[1]))], ['home-3d/index.html']);
  assert.deepEqual([...article.matchAll(/<img\b[^>]*src="([^"]+)"/g)].map(image => image[1]), ['assets/images/home/front-elevation.png']);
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

test('appliance package retains all nine prices, stainless kits and tall dishwasher selection', () => {
  const page = read('appliances.html');
  for (const price of ['$11,900.00', '$12,980.00', '$6,249.00', '$2,517.00', '$1,999.00', '$699.00', '$1,798.00', '$3,999.00', '$598.00', '$42,739.00', '$2,564.34', '$45,303.34']) {
    assert.ok(page.includes(price), price);
  }
  assert.equal((page.match(/<tbody>[\s\S]*?<\/tbody>/)[0].match(/<tr>/g) || []).length, 9);
  for (const token of ['7025366', '7025367', '$1,080', 'DD24DCTX9', 'Taller top / shorter bottom', 'images.thdstatic.com']) assert.ok(page.includes(token), token);
  assert.doesNotMatch(page, /room-gallery|assets\/images\/rooms\//, 'No kitchen picture on this page');
  assert.match(page, /current wood-front refrigeration is not the stainless budget selection/);
});

test('owner requirements and unresolved safety holds remain in the full notes', () => {
  assert.match(read('docs/page-notes/elevations.md'), /4\.5:12/);
  assert.match(read('docs/page-notes/elevations.md'), /November 22/);
  assert.match(read('docs/page-notes/kitchen.md'), /November 30 appliance package/);
  assert.match(read('docs/page-notes/living-room.md'), /no quarter-round or shoe molding/i);
  assert.match(read('docs/page-notes/patio.md'), /Do not operate the firepit under (this|the patio) roof/);
  assert.match(read('docs/page-notes/basement.md'), /fire separation/);
});
