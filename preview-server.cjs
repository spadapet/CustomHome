'use strict';

const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function reply(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  response.end(JSON.stringify(value));
}

function inside(root, file) {
  const relative = path.relative(root, file);
  return !path.isAbsolute(relative) && relative !== '..' && !relative.startsWith(`..${path.sep}`);
}

function createPreviewServer({ root = __dirname } = {}) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8', '.mp4': 'video/mp4', '.vtt': 'text/vtt; charset=utf-8' };

  async function handle(request, response) {
    const port = server.address().port;
    const hosts = [`127.0.0.1:${port}`, `localhost:${port}`];
    if (!hosts.includes(request.headers.host)) throw new RequestError(403, 'Use the local preview address.');
    const url = new URL(request.url, `http://${request.headers.host}`);
    if (!['GET', 'HEAD'].includes(request.method)) throw new RequestError(405, 'The preview is read-only.');
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); }
    catch (error) { throw new RequestError(400, `Invalid preview path: ${error.message}`); }
    if (pathname.split(/[\\/]/).some((part) => part.startsWith('.'))) throw new RequestError(404, 'Preview file not found.');
    const file = path.resolve(root, ...(pathname === '/' ? ['index.html'] : pathname.split(/[\\/]/).filter(Boolean)));
    if (!inside(root, file)) throw new RequestError(404, 'Preview file not found.');
    let resolved, contents;
    try {
      resolved = await fs.realpath(file);
      if (!inside(await fs.realpath(root), resolved)) throw new RequestError(404, 'Preview file not found.');
      if (inside(path.join(root, 'assets'), resolved) && !['.js', '.cjs', '.mjs', '.css', '.json'].includes(path.extname(resolved).toLowerCase())) {
        const stat = await fs.stat(resolved);
        if (!stat.isFile()) throw new RequestError(404, 'Preview file not found.');
        const etag = `W/"${stat.size.toString(16)}-${stat.mtimeMs.toString(16)}"`;
        response.setHeader('Cache-Control', 'no-cache');
        response.setHeader('ETag', etag);
        response.setHeader('X-Content-Type-Options', 'nosniff');
        if (request.headers['if-none-match']?.split(',').some(value => value.trim() === etag || value.trim() === '*')) {
          response.writeHead(304);
          response.end();
          return;
        }
      }
      contents = await fs.readFile(resolved);
    } catch (error) {
      if (['ENOENT', 'EISDIR', 'ENOTDIR'].includes(error.code)) throw new RequestError(404, 'Preview file not found.');
      throw error;
    }
    const extension = path.extname(resolved).toLowerCase();
    const headers = { 'Content-Type': types[extension] ?? 'application/octet-stream', 'Content-Length': contents.length, 'Cache-Control': response.getHeader('Cache-Control') ?? 'no-store', 'X-Content-Type-Options': 'nosniff' };
    let status = 200;
    if (extension === '.mp4') {
      headers['Accept-Ranges'] = 'bytes';
      if (request.method === 'GET' && request.headers.range && !request.headers['if-range']) {
        const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
        const first = range?.[1] ? Number(range[1]) : null;
        const last = range?.[2] ? Number(range[2]) : null;
        const start = first ?? Math.max(0, contents.length - last);
        const end = first === null ? contents.length - 1 : Math.min(last ?? contents.length - 1, contents.length - 1);
        if (!range || (first === null && (last === null || last === 0)) || !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start > end || start >= contents.length || (first !== null && !Number.isSafeInteger(first)) || (last !== null && !Number.isSafeInteger(last))) {
          response.setHeader('Content-Range', `bytes */${contents.length}`);
          throw new RequestError(416, 'Request one valid byte range within the video.');
        }
        headers['Content-Range'] = `bytes ${start}-${end}/${contents.length}`;
        contents = contents.subarray(start, end + 1);
        headers['Content-Length'] = contents.length;
        status = 206;
      }
    }
    response.writeHead(status, headers);
    response.end(request.method === 'HEAD' ? undefined : contents);
  }

  const server = http.createServer((request, response) => {
    handle(request, response).catch((error) => {
      if (!error.status) console.error('Preview request failed:', error);
      reply(response, error.status ?? 500, { error: error.status ? error.message : 'Preview failed. Check the preview server console.' });
    });
  });
  server.requestTimeout = 15000;
  return server;
}

if (require.main === module) {
  const server = createPreviewServer();
  server.on('error', (error) => { console.error('Could not start the preview server:', error.message); process.exitCode = 1; });
  server.listen(4173, '127.0.0.1', () => console.log('Home preview: http://127.0.0.1:4173/'));
}

module.exports = { createPreviewServer };
