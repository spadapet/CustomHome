'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const notesDirectory = path.join(root, 'docs', 'page-notes');
const archives = fs.readdirSync(notesDirectory).filter(file => file.endsWith('.md'));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('Kitchen freezer warning is attached and accessible without a persistent paragraph or reserved space', () =>
{
  const page=read('kitchen.html'),script=read('assets/js/kitchen2-3d.js');
  assert.doesNotMatch(page,/id="kitchen2-clearance"/);
  const button=page.match(/<button id="kitchen2-freezer"[\s\S]*?<\/button>/)[0];
  assert.match(button,/aria-pressed="false"/);
  assert.match(button,/aria-label="[^"]*potential Mudroom jamb contact[^"]*hinge review/i);
  assert.match(button,/title="[^"]*hinge review/i);
  assert.match(button,/<span>Open freezer<\/span><svg[^>]*aria-hidden="true"/);
  assert.match(script,/querySelector\('span'\)\.textContent/);
  assert.doesNotMatch(script,/freezerButton\.textContent/);
  assert.match(page,/<p id="kitchen2-error" role="alert" hidden>/);
  const summaries=page.match(/<noscript>[\s\S]*?<\/noscript>([\s\S]*?)<p class="page-details">/)[1];
  assert.doesNotMatch(summaries,/Freezer|freezer-handle|sweep/i);
});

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
    if (key === 'elevations')
    {
      const elevationImages = [...article.matchAll(/<img\b[^>]*src="([^"]+)"/g)];
      assert.equal(elevationImages.length, 1, 'Elevations page shows only the owner-provided reference');
      assert.equal(elevationImages[0][1], 'assets/images/exterior/owner-provided-front-elevation.png');
      assert.doesNotMatch(article, /room-gallery|exterior-(?:front|threequarter|rear)\.png|floor-plan-3d\.html\?view=exterior/);
    }
    else if (key === 'mud-room')
    {
      assert.equal(images.length, 0, 'Mudroom uses its live standalone model instead of old photographs');
      assert.match(article, /id="mudroom-plan"/);
      assert.match(article, /id="mudroom-3d"/);
    }
    else if (key === 'prep-kitchen' || key === 'kitchen')
    {
      assert.equal(images.length, 0, 'Prep Kitchen and Kitchen use live standalone 2D and 3D views instead of photographs');
      assert.match(article, /id="prep-kitchen-plan"/);
      assert.match(article, key === 'kitchen' ? /id="kitchen2-3d"/ : /id="prep-kitchen-3d"/);
    }
    else
    {
      assert.ok(key === 'index' ? images.length === 12 : images.length >= 1 && images.length <= 3, page);
      assert.ok(article.indexOf('room-gallery') < article.indexOf('<p>'), `${page}: image before summary`);
    }
    const prose = key === 'index' ? [...article.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(match => match[1]).join(' ') : article;
    const text = prose.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    assert.ok(text.split(' ').length <= (key === 'appliances' ? 500 : 210), `${page}: stays concise`);
    assert.match(article, new RegExp(`href="[^"]*docs/page-notes/${key}\\.md">Details</a>`));
    if (key !== 'mud-room' && key !== 'elevations' && key !== 'prep-kitchen' && key !== 'kitchen') assert.match(article, />3D<\/a>/);
    assert.match(notes, /^\[Page\]\(/);
    assert.match(notes, /^# /m, `${archive}: real Markdown headings`);
    for (const [, reference] of images) {
      assert.ok(fs.existsSync(path.resolve(root, path.dirname(page), reference)), `${page}: ${reference}`);
    }
    if (key === 'elevations') continue;
    for (const [, id] of notes.matchAll(/<a id="([^"]+)"><\/a>/g)) {
      assert.ok(article.includes(`id="${id}"`), `${page}: retained #${id}`);
    }
  }
});

test('navigation is grouped into Downstairs, Upstairs and house-wide sections', () => {
  const htmlFiles = [];
  for (const archive of fs.readdirSync(notesDirectory).filter(file => file.endsWith('.md'))) {
    const key = path.basename(archive, '.md');
    htmlFiles.push(path.join(root, key === 'living-room' ? 'foyer/living-room.html' : `${key}.html`));
  }
  for (const file of htmlFiles)
  {
    const source = fs.readFileSync(file, 'utf8');
    assert.match(source, /nav-group-title">Downstairs<\/div>/);
    assert.match(source, /nav-group-title">Upstairs<\/div>/);
    assert.doesNotMatch(source, /Sample Floor Plan 2500|Sample Floor Plan 3100|questions\.html|sample-floor-plans/);
  }
  const prep=read('prep-kitchen.html'), mud=read('mud-room.html');
  assert.equal((prep.match(/<header\b/g)||[]).length,1);
  assert.equal((prep.match(/<footer\b/g)||[]).length,1);
  assert.match(prep, /class="brand" href="index.html">Spada Custom Home/);
  assert.match(prep, /assets\/js\/theme\.js/);
  assert.match(prep, /<main class="main">/);
  assert.doesNotMatch(prep, /room-shell|prep-kitchen-camera|>Camera<|assets\/js\/floor-plan-3d\.js/);
  const navs=source=>[...source.matchAll(/<nav\b[^>]*>([\s\S]*?)<\/nav>/g)].map(m=>
    [...m[1].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(a=>[a[1],a[2]]));
  assert.deepEqual(navs(prep),navs(mud),'same desktop/mobile links and order as Mudroom');
  assert.equal((prep.match(/class="nav-link active" aria-current="page" href="prep-kitchen.html"/g)||[]).length,2);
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
    if (key === 'mud-room' || key === 'elevations' || key === 'prep-kitchen' || key === 'kitchen') continue;
    const page = key === 'living-room' ? 'foyer/living-room.html' : `${key}.html`;
    const figures = [...read(page).matchAll(/<figure\b([^>]*)><a href="([^"]+)"[^>]*><img src="([^"]*assets\/images\/(?:rooms|home)\/[^"]+)"/g)];
    assert.ok(figures.length > 0, page);
    for (const [, attributes, href, src] of figures)
    {
      const image = fs.readFileSync(path.resolve(root, path.dirname(page), src));
      const owner = key === 'index' && src.includes('/home-3d-'); // the owner's own captures
      assert.ok(image.readUInt32BE(16) >= (owner ? 1500 : 1600), `${page}: ${src} must be a large capture`);
      if (owner)
      {
        assert.equal(href, 'home-3d/index.html', `${src}: opens the 3D elevation model`);
        continue;
      }
      const camera = key === 'index' ? attributes.match(/data-camera="([^"]+)"/)?.[1] : path.basename(src, '.png') === 'upstairs-primary' ? 'upstairs-primary-bedroom' : path.basename(src, '.png');
      assert.ok(camera, `${page}: picture identifies its camera`);
      assert.equal(new URL(href, 'https://example.test/').searchParams.get('view'), camera, `${page}: matching 3D camera`);
    }
  }
});

test('home gallery stays curated to distinct exterior, overview and key-room pictures', () =>
{
  const home = read('index.html');
  const cameras = [...home.matchAll(/data-camera="([^"]+)"/g)].map(match => match[1]).sort();
  assert.deepEqual(cameras, ['whole', 'kitchen', 'living', 'pantry', 'mudroom-cubbies', 'office', 'upstairs', 'upstairs-primary-bedroom', 'upstairs-primary-bath', 'upstairs-bedroom-3'].sort());
  assert.doesNotMatch(home, /data-room="[^"]*(?:closet|toilet|mechanical|hall|gallery|loft)[^"]*"/i);
  const images = [...home.matchAll(/<img\b[^>]*src="(assets\/images\/(?:home|rooms)\/[^"]+)"[^>]*>/g)];
  assert.equal(images.length, 12);
  assert.deepEqual(images.slice(0, 2).map(match => match[1]), ['assets/images/home/home-3d-front.png', 'assets/images/home/home-3d-rear.png']);
  const article = home.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)[1];
  assert.match(article, /^\s*<h1 id="spada-custom-home">Spada Custom Home<\/h1>\s*<a class="model-link" href="home-3d\/index\.html">Interactive 3D elevation and floor plan<\/a>/, 'The 3D model link comes right after the title');
  assert.ok(fs.existsSync(path.join(root, 'home-3d', 'index.html')));
  for (const [index, [tag, src]] of images.entries())
  {
    assert.equal(tag.includes('loading="lazy"'), index > 0, 'Only the first picture loads eagerly');
    assert.match(tag, /decoding="async"/);
    const image = fs.readFileSync(path.join(root, src));
    assert.ok(image.readUInt32BE(16) >= (src.includes('/home-3d-') ? 1500 : 1600) && image.readUInt32BE(20) >= 800, `${src}: large, detailed picture`);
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
