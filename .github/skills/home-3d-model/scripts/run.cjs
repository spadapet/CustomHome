'use strict';
// Runs a script inside the built page and prints the value it passes to done(...).
//   node run.cjs SCRIPT.js|- [--html PAGE] [--gpu] [--budget MS]
// The script is the body of an async function. H is window.home3d, and page errors make the command fail.
const fs = require('node:fs');
const { evaluate, parse } = require('./page.cjs');

const { args: [file], options } = parse(process.argv.slice(2));
if (!file) { console.error('Usage: node run.cjs SCRIPT.js|- [--html PAGE] [--gpu] [--budget MS]'); process.exit(2); }
console.log(JSON.stringify(evaluate(fs.readFileSync(file === '-' ? 0 : file, 'utf8'), options), null, 2));
