'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { createPreviewServer } = require('../preview-server.cjs');

async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'customhome-preview-test-'));
  let server;
  t.after(async () => {
    if (server?.listening) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await fs.rm(root, { recursive: true });
  });
  await fs.writeFile(path.join(root, 'index.html'), '<!doctype html><title>Preview test</title>');
  server = createPreviewServer({ root });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  return { root, origin };
}

test('preview serves current project files with correct MIME, no cache and HEAD support', async (t) => {
  const { origin } = await fixture(t);
  const response = await fetch(origin);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.match(await response.text(), /Preview test/);
  const head = await fetch(origin, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
});

test('model assets revalidate without retransferring unchanged bytes and changed assets remain fresh', async (t) => {
  const { root, origin } = await fixture(t);
  await fs.mkdir(path.join(root, 'assets'), { recursive: true });
  const file = path.join(root, 'assets', 'model.glb');
  await fs.writeFile(file, 'model-v1');
  const first = await fetch(`${origin}/assets/model.glb`);
  assert.equal(first.status, 200);
  assert.equal(first.headers.get('cache-control'), 'no-cache');
  const etag = first.headers.get('etag');
  assert.ok(etag);
  assert.equal(await first.text(), 'model-v1');
  const unchanged = await fetch(`${origin}/assets/model.glb`, { headers: { 'If-None-Match': etag } });
  assert.equal(unchanged.status, 304);
  assert.equal(await unchanged.text(), '');
  const head = await fetch(`${origin}/assets/model.glb`, { method: 'HEAD', headers: { 'If-None-Match': etag } });
  assert.equal(head.status, 304);
  await fs.writeFile(file, 'updated-model-v2');
  const changed = await fetch(`${origin}/assets/model.glb`, { headers: { 'If-None-Match': etag } });
  assert.equal(changed.status, 200);
  assert.notEqual(changed.headers.get('etag'), etag);
  assert.equal(await changed.text(), 'updated-model-v2');
  const html = await fetch(origin, { headers: { 'If-None-Match': etag } });
  assert.equal(html.headers.get('cache-control'), 'no-store');
});

test('walkthrough video and captions have native playback MIME types and HEAD lengths', async (t) => {
  const { origin, root } = await fixture(t);
  for (const [file, content, mime] of [['tour.mp4', 'test-video', 'video/mp4'], ['tour.vtt', 'WEBVTT\n\n', 'text/vtt; charset=utf-8']]) {
    await fs.writeFile(path.join(root, file), content);
    const response = await fetch(`${origin}/${file}`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), mime);
    assert.equal(await response.text(), content);
    const head = await fetch(`${origin}/${file}`, { method: 'HEAD' });
    assert.equal(head.headers.get('content-type'), mime);
    assert.equal(Number(head.headers.get('content-length')), Buffer.byteLength(content));
    assert.equal(await head.text(), '');
  }
});

test('video byte ranges support seeking, suffixes and explicit invalid-range errors', async (t) => {
  const { origin, root } = await fixture(t);
  await fs.writeFile(path.join(root, 'tour.mp4'), '0123456789');
  for (const [range, content, contentRange] of [
    ['bytes=0-3', '0123', 'bytes 0-3/10'],
    ['bytes=7-', '789', 'bytes 7-9/10'],
    ['bytes=-4', '6789', 'bytes 6-9/10'],
    ['bytes=-99', '0123456789', 'bytes 0-9/10'],
    ['bytes=8-99', '89', 'bytes 8-9/10']
  ]) {
    const response = await fetch(`${origin}/tour.mp4`, { headers: { Range: range } });
    assert.equal(response.status, 206, range);
    assert.equal(response.headers.get('content-type'), 'video/mp4');
    assert.equal(response.headers.get('accept-ranges'), 'bytes');
    assert.equal(response.headers.get('content-range'), contentRange);
    assert.equal(Number(response.headers.get('content-length')), content.length);
    assert.equal(await response.text(), content);
  }
  for (const range of ['bytes=10-', 'bytes=5-2', 'bytes=-0', 'bytes=-', 'bytes=0-0,2-2', 'bytes=9007199254740992-', 'invalid']) {
    const response = await fetch(`${origin}/tour.mp4`, { headers: { Range: range } });
    assert.equal(response.status, 416, range);
    assert.equal(response.headers.get('content-range'), 'bytes */10');
    assert.ok((await response.json()).error);
  }
  const full = await fetch(`${origin}/tour.mp4`, { headers: { Range: 'bytes=0-3', 'If-Range': '"unknown"' } });
  assert.equal(full.status, 200, 'No cache validator is available to confirm If-Range');
  assert.equal(await full.text(), '0123456789');
  const head = await fetch(`${origin}/tour.mp4`, { method: 'HEAD', headers: { Range: 'bytes=0-3' } });
  assert.equal(head.status, 200);
  assert.equal(head.headers.get('content-length'), '10');
  assert.equal(await head.text(), '');
});

test('private paths and escaped paths are not served', async (t) => {
  const { origin, root } = await fixture(t);
  await fs.mkdir(path.join(root, '.private'));
  await fs.writeFile(path.join(root, '.private', 'test.json'), '{"private":true}');
  for (const suffix of ['/.private/test.json', '/%2e%2e%5cescape.json', '/missing.html']) {
    assert.equal((await fetch(`${origin}${suffix}`)).status, 404);
  }
});

test('preview is read-only and answers only the local address', async (t) => {
  const { origin, root } = await fixture(t);
  assert.equal((await fetch(`${origin}/index.html`, { method: 'PUT', body: 'changed' })).status, 405);
  assert.match(await fs.readFile(path.join(root, 'index.html'), 'utf8'), /Preview test/);
  const status = await new Promise((resolve, reject) => {
    const request = http.request(origin, { headers: { Host: 'not-local.example' } }, (response) => { response.resume(); resolve(response.statusCode); });
    request.on('error', reject);
    request.end();
  });
  assert.equal(status, 403);
});
