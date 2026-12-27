import { GRADE, GARAGE_FLOOR } from './plan.js';
import { frontDoor } from './frontdoors.js';
import { PLACES } from './columns.js';
import { stonework } from './stonework.js';

// Where the house number can go.
export const NUMBER_PLACES = { none: 'None', door: 'Above the front door', beside: 'Beside the front door', arch: 'On the porch arch', column: 'On a porch column', garage: 'Above the garage doors', between: 'Between the garage doors', light: 'Under the garage light', post: 'Stone post by the walk' };
const VIEWS = {
  door: [[16.585, 52, 8.2], [16.585, 68, 5]], beside: [[13.4, 52, 5.2], [15.4, 63, 5]], arch: [[16.585, 57, 9.4], [16.585, 74, 6]], column: [[PLACES[2], 56, 4.6], [19.4, 67, 4.8]],
  garage: [[44.46, 47, 6.4], [44.46, 66, 5]], between: [[44.46, 47, 3.9], [44.46, 58, 4.4]], light: [[54.6, 47, 4], [52.6, 59, 4.2]], post: [[31.9, 65.5, 0], [29.5, 77, 3]],
};
export const numberView = (place) => { const [at, from] = VIEWS[place] ?? VIEWS.door; return { id: 'numberPlace', level: 'all', at, from }; };
export const MOST = 5; // digits
export const digitsOnly = (text) => String(text).replace(/\D/g, '').slice(0, MOST);

// Each digit is drawn along the middle of its strokes, in a box 0.6 wide and 1 high.
const HALF = 0.07, WIDE = 0.6, GAP = 0.18;
const arc = (x, z, rx, rz, from, to) => { const n = Math.ceil(Math.abs(to - from) / 12); return Array.from({ length: n + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [x + rx * Math.cos(a), z + rz * Math.sin(a)]; }); };
const six = [arc(0.3, 0.3, 0.23, 0.23, 0, 360), Array.from({ length: 13 }, (_, i) => { const t = i / 12, u = 1 - t; return [0.45 * u * u + 0.2 * u * t + 0.07 * t * t, 0.95 * u * u + 1.54 * u * t + 0.3 * t * t]; })];
const STROKES = [
  [arc(0.3, 0.5, 0.23, 0.43, 0, 360)], [[[0.14, 0.76], [0.33, 0.92], [0.33, 0]]], [[...arc(0.3, 0.7, 0.22, 0.23, 170, -32), [0.1, 0.07], [0.55, 0.07]]],
  [arc(0.29, 0.715, 0.2, 0.215, 150, -90), arc(0.29, 0.285, 0.23, 0.215, 90, -150)], [[[0.43, 0], [0.43, 1]], [[0.4, 0.95], [0.1, 0.28], [0.59, 0.28]]],
  [[[0.5, 0.93], [0.15, 0.93], [0.12, 0.5], ...arc(0.29, 0.31, 0.23, 0.24, 118, -150)]], six, [[[0.06, 0.93], [0.51, 0.93], [0.2, 0]]],
  [arc(0.3, 0.715, 0.195, 0.215, 0, 360), arc(0.3, 0.285, 0.23, 0.215, 0, 360)], six.map((line) => line.map(([x, z]) => [0.6 - x, 1 - z])),
];
// The outline around a line, `HALF` to each side, with its corners filled out.
function outline(line) {
  const turn = ([a, b], [c, d]) => { const n = Math.hypot(c - a, d - b); return [(b - d) / n, (c - a) / n]; };
  const side = (e) => line.map((p, i) => { const u = turn(line[Math.max(0, i - 1)], line[Math.max(1, i)]), v = turn(line[Math.min(i, line.length - 2)], line[Math.min(i + 1, line.length - 1)]), k = (e * HALF) / (1 + u[0] * v[0] + u[1] * v[1]); return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k]; });
  return [...side(1), ...side(-1).toReversed()];
}

const STACK = 1.12, stacked = (n, high) => high * ((n - 1) * STACK + 1.3); // height of a plate with its digits under one another
// Raised digits on a black plate, so they stand out on any wall. The plate is centered on x and z, on a face at depth y. `high` is how tall the digits are, and `down` puts them under one another.
function plate(B, group, text, x, y, z, high, down = false, half = 0) {
  const n = text.length, pitch = high * (down ? STACK : WIDE + GAP), first = down ? 0 : (-(n - 1) * pitch) / 2, w = Math.max(half, down ? high * 0.56 : (n * pitch - GAP * high) / 2 + high * 0.3), h = down ? stacked(n, high) / 2 : high * 0.7, front = y + 0.07;
  B.box(group, 'matteBlack', x - w, x + w, y - 0.02, front, z - h, z + h);
  [...text].forEach((digit, i) => { const left = x + first + (down ? 0 : i * pitch) - (WIDE / 2) * high, low = z + (down ? h - high * 1.15 - i * pitch : -high / 2); for (const line of STROKES[digit]) B.prism(group, 'pearl', outline(line).map(([p, q]) => [left + p * high, low + q * high]), front - 0.005, front + 0.025); });
}

const INCH = 1 / 12;
// The number on one of the middle columns, right below its light and above the tallest base. `face` is how far the plate is from the column's middle.
export function columnNumber(B, text, x, y, face, size) {
  const high = 4 * INCH, top = 5.34, tall = stacked(text.length, high); plate(B, 'site', text, x, y + face, top - tall / 2, high, true, 0.26 * size);
  B.box('site', 'matteBlack', x - 0.1, x + 0.1, y, y + face, top - tall + 0.05, top - 0.05); // holds the plate where the column is narrow or open
}
export function houseNumber(B, P, { numberPlace: place, houseNumber: text, frontDoor: style }) {
  if (!text || place === 'none' || place === 'column') return;
  B.section('house number', [place, text, style, P.garage.doors], () => {
    const [[, a], [b, c]] = P.garage.doors, middle = (a + b) / 2, { h } = frontDoor(style);
    ({
      door: () => plate(B, 'f1', text, 16.585, 52, (h + 0.25 + 9.42) / 2, 6 * INCH),
      beside: () => plate(B, 'f1', text, 13.2, 52, 5.4, 4 * INCH, true),
      arch: () => plate(B, 'roofLow', text, 16.585, 57.02, 10.29, 4 * INCH),
      garage: () => plate(B, 'f1', text, middle, 47, 7.45, 8 * INCH),
      between: () => plate(B, 'f1', text, middle, 47, GARAGE_FLOOR + 5.6, 4 * INCH, true),
      light: () => plate(B, 'f1', text, (c + 56.2) / 2, 47, GARAGE_FLOOR + 5.25, 4 * INCH),
      post: () => {
        const x = 31.9, y = 65.3, w = 0.72 + 0.16 * Math.max(0, text.length - 3), t = 0.6, top = GRADE + 3;
        stonework(B, 'site', x - w, x + w, y - t, y + t, GRADE - 0.1, top); B.box('site', 'stone', x - w - 0.1, x + w + 0.1, y - t - 0.1, y + t + 0.1, top, top + 0.2);
        plate(B, 'site', text, x, y + t, top - 0.65, 5 * INCH);
      },
    })[place]();
  });
}