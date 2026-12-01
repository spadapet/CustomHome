'use strict';

const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

// Content contracts include the full requirements moved out of the short page.
module.exports = function pageContent(file) {
  const content = fs.readFileSync(path.join(root, file), 'utf8');
  const notes = file === 'floor-plan-3d.html'
    ? path.join(root, 'docs', 'viewer-notes.md')
    : path.join(root, 'docs', 'page-notes', `${path.basename(file, '.html')}.md`);
  return content + (file.endsWith('.html') && fs.existsSync(notes) ? `\n${fs.readFileSync(notes, 'utf8')}` : '');
};
