// Notes that float out of the piano while someone sits at it.
import * as THREE from 'three';
import { toWorld } from './builder.js';

const INKS = ['#1d2430', '#8c2f39', '#1f5c63', '#b0701c'], HOW_MANY = 12, LIFE = 3.6, EVERY = LIFE / (HOW_MANY - 1); // seconds each one lives, and between two of them
const smooth = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); }, spread = (n, by) => (n * by) % 1;

// A quarter note, an eighth note or two joined eighths, with a pale edge that shows it against dark walls.
function picture(kind, ink) {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), p = c.getContext('2d'); p.lineJoin = p.lineCap = 'round';
  const heads = kind === 2 ? [[32, 100], [88, 90]] : [[kind ? 46 : 54, 98]], draw = (more) => {
    p.lineWidth = 7 + more; for (const [x, y] of heads) { p.beginPath(); p.ellipse(x, y, 19 + more / 2, 13.5 + more / 2, -0.38, 0, 7); p.fill(); p.beginPath(); p.moveTo(x + 15.5, y - 5); p.lineTo(x + 15.5, y - 74); p.stroke(); }
    if (kind === 1) { p.beginPath(); p.moveTo(61.5, 24); p.bezierCurveTo(64, 46, 94, 48, 82, 78); p.bezierCurveTo(86, 58, 70, 54, 61.5, 50); p.closePath(); p.fill(); if (more) { p.lineWidth = more; p.stroke(); } }
    if (kind === 2) { p.lineWidth = 15 + more; p.beginPath(); p.moveTo(51, 31); p.lineTo(100, 22); p.stroke(); }
  };
  p.fillStyle = p.strokeStyle = '#fff8e8'; draw(7); p.fillStyle = p.strokeStyle = ink; draw(0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createNotes({ scene, calm }) {
  const u = { notes: [] }; let count = 0, wait = 0;
  const make = (i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: picture(i % 3, INKS[i % 4]), depthWrite: false, fog: false, toneMapped: false })); s.visible = false; scene.add(s); return { s, age: LIFE }; };
  // Starts one inside the case, along its whole width, so it comes up through the lid.
  function start(note, { use, at }, age) {
    const n = count++, [fx, fy] = use.face, side = (spread(n, 0.618) - 0.5) * 4.2, deep = use.music.deep + (spread(n, 0.414) - 0.5) * 0.7;
    Object.assign(note, { age, x: at[0] + fx * deep - fy * side, y: at[1] + fy * deep + fx * side, z: use.floor + use.music.top - 0.35, face: use.face, swing: 0.16 + 0.14 * spread(n, 0.732), turn: n * 2.4, rise: 2.6 + 0.9 * spread(n, 0.271) });
  }
  function place({ s, age, x, y, z, face: [fx, fy], swing, turn, rise }) {
    const k = age / LIFE, side = swing * Math.sin(turn + age * 2.3) * Math.min(1, age), near = 0.7 * k * k; s.visible = k < 1; if (!s.visible) return; // drifts a little toward the player
    s.position.copy(toWorld(x - fx * near - fy * side, y - fy * near + fx * side, z + rise * (1.25 * k - 0.25 * k * k))); s.scale.setScalar(0.3 + 0.22 * smooth(0, 0.5, k)); s.material.rotation = 0.22 * Math.sin(turn + age * 1.9); s.material.opacity = 1 - smooth(0.5, 1, k);
  }
  // Moves the notes on by `dt` seconds. `seat` is the seat at the piano while someone plays. Returns true when something looks different. Without motion a few just stand over it.
  u.tick = (dt, seat) => {
    if (seat && !u.notes.length) u.notes = Array.from({ length: HOW_MANY }, (_, i) => make(i));
    if (calm) { const on = !!u.notes[0]?.s.visible; if (on === !!seat) return false; if (!seat) u.stop(); else for (const [i, note] of u.notes.slice(0, 5).entries()) { start(note, seat, LIFE * (0.2 + 0.08 * i)); place(note); } return true; }
    let moved = false; for (const note of u.notes) if (note.age < LIFE) { note.age += dt; place(note); moved = true; }
    wait = seat ? wait - dt : 0; if (seat && wait <= 0) { const free = u.notes.find((n) => n.age >= LIFE); if (free) { start(free, seat, 0); place(free); wait = EVERY; moved = true; } }
    return moved;
  };
  u.stop = () => { for (const n of u.notes) { n.age = LIFE; n.s.visible = false; } wait = 0; };
  return u;
}