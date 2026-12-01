'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const notesDirectory = path.join(root, 'docs', 'page-notes');
const archives = fs.readdirSync(notesDirectory).filter(file => file.endsWith('.md'));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('content pages are image-first with concise summaries and complete Markdown notes', () => {
  assert.equal(archives.length, 26);
  for (const archive of archives) {
    const key = path.basename(archive, '.md');
    const page = key === 'living-room' ? 'foyer/living-room.html' : `${key}.html`;
    const source = read(page);
    assert.match(source, /href="(?:\.\.\/)?assets\/css\/style\.css\?v=room-photos-wide"/, `${page}: bypass cached thumbnail styles`);
    const article = source.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)[1];
    const notes = read(`docs/page-notes/${archive}`);
    const images = [...article.matchAll(/<img\b[^>]*src="([^"]*assets\/images\/(?:rooms|home)\/[^"]+)"/g)];
    assert.ok(key === 'index' ? images.length >= 35 : images.length >= 1 && images.length <= 3, page);
    assert.ok(article.indexOf('room-gallery') < article.indexOf('<p>'), `${page}: image before summary`);
    const prose = key === 'index' ? [...article.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(match => match[1]).join(' ') : article;
    const text = prose.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    assert.ok(text.split(' ').length <= (key === 'appliances' ? 500 : 210), `${page}: stays concise`);
    assert.match(article, new RegExp(`href="[^"]*docs/page-notes/${key}\\.md">Details</a>`));
    assert.match(article, />3D<\/a>/);
    assert.match(notes, /^\[Page\]\(/);
    assert.match(notes, /^# /m, `${archive}: real Markdown headings`);
    for (const [, reference] of images) {
      assert.ok(fs.existsSync(path.resolve(root, path.dirname(page), reference)), `${page}: ${reference}`);
    }
    for (const [, id] of notes.matchAll(/<a id="([^"]+)"><\/a>/g)) {
      assert.ok(article.includes(`id="${id}"`), `${page}: retained #${id}`);
    }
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

test('room pictures are large, uncropped and linked to their matching 3D views', () =>
{
  const styles = read('assets/css/style.css');
  assert.match(styles, /\.content\.image-first\{max-width:none\}/);
  assert.match(styles, /body:has\(\.content\.image-first\) \.layout\{display:grid;grid-template-columns:184px minmax\(0,1fr\);max-width:none\}/);
  assert.match(styles, /@media\(max-width:760px\)\{body:has\(\.content\.image-first\) \.layout\{display:block\}\}/);
  assert.doesNotMatch(styles, /body:has\(\.content\.image-first\) \.sidebar\{display:none\}/);
  assert.match(styles, /\.image-first \.room-gallery\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
  assert.match(styles, /\.image-first \.room-gallery img\{[^}]*width:100%;height:auto;max-height:none;object-fit:contain/);
  for (const archive of archives)
  {
    const key = path.basename(archive, '.md');
    const page = key === 'living-room' ? 'foyer/living-room.html' : `${key}.html`;
    const figures = [...read(page).matchAll(/<figure\b([^>]*)><a href="([^"]+)"[^>]*><img src="([^"]*assets\/images\/(?:rooms|home)\/[^"]+)"/g)];
    assert.ok(figures.length > 0, page);
    for (const [, attributes, href, src] of figures)
    {
      const image = fs.readFileSync(path.resolve(root, path.dirname(page), src));
      assert.ok(image.readUInt32BE(16) >= 1600, `${page}: ${src} must be a large capture`);
      const camera = key === 'index' ? attributes.match(/data-camera="([^"]+)"/)?.[1] : path.basename(src, '.png') === 'upstairs-primary' ? 'upstairs-primary-bedroom' : path.basename(src, '.png');
      assert.ok(camera, `${page}: picture identifies its camera`);
      assert.equal(new URL(href, 'https://example.test/').searchParams.get('view'), camera, `${page}: matching 3D camera`);
    }
  }
});

test('home gallery covers every modeled room, multiple exterior angles and lazy-loads close-up pictures', () =>
{
  const home = read('index.html');
  const ground = require('../assets/js/floor-plan-ground.js').getGroundFloorDefaultPlan().rooms;
  const layout = require('../assets/js/upstairs-layout.js');
  const upstairs = require('../assets/js/floor-plan-upstairs.js').getUpstairsDefaultPlan(layout.stairOpening()).rooms;
  const expected = [...ground.map(room => `ground:${room.name}`), 'ground:Stairs', ...upstairs.map(room => `upstairs:${room.name}`)].sort();
  const rooms = [...home.matchAll(/data-floor="([^"]+)" data-room="([^"]+)"/g)].map(([, floor, room]) => `${floor}:${room}`).sort();
  assert.deepEqual(rooms, expected, 'Every room, closet, bathroom and circulation space has its own picture');
  const exteriorViews = new Set([...home.matchAll(/data-camera="(exterior[^"]*)"/g)].map(match => match[1]));
  assert.ok(exteriorViews.size >= 8, 'Show multiple real exterior viewpoints, not repeats of one picture');
  const images = [...home.matchAll(/<img\b[^>]*src="(assets\/images\/home\/[^"]+)"[^>]*>/g)];
  assert.ok(images.length >= 45);
  for (const [index, [tag, src]] of images.entries())
  {
    assert.equal(tag.includes('loading="lazy"'), index > 0, 'Only the first picture loads eagerly');
    assert.match(tag, /decoding="async"/);
    const image = fs.readFileSync(path.join(root, src));
    assert.ok(image.readUInt32BE(16) >= 1600 && image.readUInt32BE(20) >= 1000, `${src}: close-up resolution`);
  }
});

test('appliance package retains all nine prices, stainless kits and tall dishwasher selection', () => {
  const page = read('appliances.html');
  for (const price of ['$11,900.00', '$12,980.00', '$6,249.00', '$2,517.00', '$1,999.00', '$699.00', '$1,798.00', '$3,999.00', '$598.00', '$42,739.00', '$2,564.34', '$45,303.34']) {
    assert.ok(page.includes(price), price);
  }
  assert.equal((page.match(/<tbody>[\s\S]*?<\/tbody>/)[0].match(/<tr>/g) || []).length, 9);
  for (const token of ['7025366', '7025367', '$1,080', 'DD24DCTX9', 'Taller top / shorter bottom', 'images.thdstatic.com']) assert.ok(page.includes(token), token);
  assert.match(page, /current wood-front refrigeration is not the stainless budget selection/);
});

test('owner requirements and unresolved safety holds remain in the full notes', () => {
  assert.match(read('docs/page-notes/elevations.md'), /4\.5:12/);
  assert.match(read('docs/page-notes/elevations.md'), /November 22/);
  assert.match(read('docs/page-notes/kitchen.md'), /November 30 appliance package/);
  assert.match(read('docs/page-notes/living-room.md'), /no quarter-round or shoe molding/i);
  assert.match(read('docs/page-notes/patio.md'), /Do not operate the firepit under (this|the patio) roof/);
  assert.match(read('docs/page-notes/basement.md'), /fire separation/);
  assert.match(read('upstairs.html'), /view=upstairs-primary-bedroom/);
});
