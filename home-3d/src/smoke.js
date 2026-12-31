// Smoke from the grill: soft gray puffs that rise, spread out and fade away.
import * as THREE from 'three';
import { toWorld } from './builder.js';

const HOW_MANY = 44, LIFE = 5.2, EVERY = LIFE / (HOW_MANY - 2), DAY = new THREE.Color('#bdbdbb'), NIGHT = new THREE.Color('#55524e'); // seconds each puff lives, and between two of them; the smoke is dark at night
const smooth = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); }, spread = (n, by) => (n * by) % 1;

// An uneven cloud, made of round ones that fade toward their edges.
function picture(seed) {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), p = c.getContext('2d');
  for (let i = 0; i < 13; i++) {
    const n = seed * 13 + i + 1, a = i * 2.4, far = i ? 10 + 22 * spread(n, 0.618) : 0, x = 64 + Math.cos(a) * far, y = 64 + Math.sin(a) * far, r = i ? 15 + 16 * spread(n, 0.732) : 40, g = p.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.3)'); g.addColorStop(0.5, 'rgba(255,255,255,0.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); p.fillStyle = g; p.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
}

export function createSmoke({ scene, calm }) {
  const u = { puffs: [] }; let count = 0, wait = 0, pictures;
  const make = (i) => { pictures ??= [0, 1, 2].map(picture); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pictures[i % 3], depthWrite: false, fog: false })); s.visible = false; scene.add(s); return { s, age: LIFE }; };
  // Starts one over the fire. `from` has the middle of the fire, its height, and the direction the grill faces.
  function start(puff, { x, y, z, out: [fx, fy] }, age) {
    const n = count++, side = (spread(n, 0.618) - 0.5) * 1.9, deep = (spread(n, 0.414) - 0.5) * 0.7;
    Object.assign(puff, { age, x: x - fy * side + fx * deep, y: y + fx * side + fy * deep, z, away: [-fx, -fy], turn: n * 2.4, rise: 6.2 + 2.2 * spread(n, 0.271), size: 1.05 + 0.5 * spread(n, 0.732), spin: (spread(n, 0.55) - 0.5) * 0.7 });
    puff.s.material.color.copy((scene.fog?.color.getHSL({}).l ?? 1) > 0.3 ? DAY : NIGHT);
  }
  function place({ s, age, x, y, z, away: [ax, ay], turn, rise, size, spin }) {
    const k = age / LIFE, drift = 1.7 * k * k, side = 0.22 * Math.sin(turn + age * 1.5) * Math.min(1, age); s.visible = k < 1; if (!s.visible) return; // the air carries it toward the yard, away from the house
    s.position.copy(toWorld(x + ax * drift - ay * side, y + ay * drift + ax * side, z + rise * (1.2 * k - 0.2 * k * k))); s.scale.setScalar(size * (0.7 + 2.3 * k)); s.material.rotation = turn + age * spin; s.material.opacity = 0.62 * smooth(0, 0.1, k) * (1 - smooth(0.25, 1, k));
  }
  // Moves the smoke on by `dt` seconds. `from` is the fire while its lid is open. Returns true when something looks different. Without motion a few puffs just stand over it.
  u.tick = (dt, from) => {
    if (from && !u.puffs.length) u.puffs = Array.from({ length: HOW_MANY }, (_, i) => make(i));
    if (calm) { const on = !!u.puffs[0]?.s.visible; if (on === !!from) return false; if (!from) u.stop(); else for (const [i, puff] of u.puffs.slice(0, 9).entries()) { start(puff, from, LIFE * (0.08 + 0.085 * i)); place(puff); } return true; }
    let moved = false; for (const puff of u.puffs) if (puff.age < LIFE) { puff.age += dt; place(puff); moved = true; }
    wait = from ? wait - dt : 0; if (from && wait <= 0) { const free = u.puffs.find((p) => p.age >= LIFE); if (free) { start(free, from, 0); place(free); wait = EVERY; moved = true; } }
    return moved;
  };
  u.stop = () => { for (const p of u.puffs) { p.age = LIFE; p.s.visible = false; } wait = 0; };
  return u;
}
