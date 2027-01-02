// Bundles everything into one HTML file that opens directly from disk.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { write as writeDesign } from './spec.mjs';
import { write as writePlans } from './floorplan.mjs';
import { write as writeCost } from './cost.mjs';

const at = (p) => new URL(p, import.meta.url);
const r = await build({ entryPoints: [at('./main.js').pathname.replace(/^\/(\w:)/, '$1').replaceAll('%20', ' ')], bundle: true, minify: true, format: 'iife', write: false, legalComments: 'inline', loader: { '.bin': 'base64', '.webp': 'dataurl' }, nodePaths: process.env.NODE_PATH ? [process.env.NODE_PATH] : [] });
const js = `requestAnimationFrame(() => setTimeout(() => {${r.outputFiles[0].text.replaceAll('</script', '<\\/script')}}));`; // after the browser has shown the empty panel and the sky
writeFileSync(at('../index.html'), readFileSync(at('./template.html'), 'utf8').replace('/*BUNDLE*/', () => js));
console.log('Wrote index.html', Math.round(js.length / 1024), 'KB');
writeDesign(); // the tables of house-design.md
writePlans(); // the drawings on the site's home page
writeCost(); // the owner's cost estimate
