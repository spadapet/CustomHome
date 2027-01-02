// Lists the furniture while `measure.mjs` builds the house: what each piece is, where its back is, which way it faces and the space it fills.
import { Builder, CX, CY } from './builder.js';

// Helpers of `pieces.js` that draw one whole piece, and the ones that hang something on the wall at a spot. The spot itself collects what is drawn by hand.
const WHOLE = ['bed', 'nightstand', 'bench', 'desk', 'standingDesk', 'chair', 'deskChair', 'armchair', 'sofa', 'mediaConsole', 'bookcase', 'closet', 'closetCorner', 'toilet', 'vanity', 'gavino', 'shower', 'washer', 'washTower', 'tree', 'swivel', 'wovenShade'];
const HUNG = ['television', 'mirror', 'sconce', 'towelRing', 'towelHook', 'paperHolder', 'paperStand'];

export function record() {
  const list = [], keep = {}, patch = (name, make) => { keep[name] = Builder.prototype[name]; Builder.prototype[name] = make(keep[name]); };
  let section = {}, now = null;
  patch('section', (draw) => function (name, inputs, body, right = 0) { const before = section; section = { name, right }; try { return draw.call(this, name, inputs, body, right); } finally { section = before; } });
  patch('write', (write) => function (group, mat, ...rest) {
    write.call(this, group, mat, ...rest); if (!now) return; const { count, position: p } = this.last(group, mat), { min, max } = now;
    for (let i = 0; i < count * 3; i += 3) [p[i] + CX + now.right, p[i + 2] + CY, p[i + 1]].forEach((v, k) => { min[k] = Math.min(min[k], v); max[k] = Math.max(max[k], v); });
  });
  const add = (kind, group, rest) => { const p = { kind, section: section.name, right: section.right ?? 0, group, min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9], ...rest }; list.push(p); return p; };
  const inside = (p, draw) => (...a) => { if (now) return draw(...a); now = p; try { return draw(...a); } finally { now = null; } };
  patch('made', (make) => function (plain, group, base) {
    const tools = make.call(this, plain), all = { ...tools }; // still in its list of what can move
    all.spot = (x, y, turn = 0, z0 = 0) => { const s = tools.spot(x, y, turn, z0), p = add('spot', group, { at: [x, y], turn, base }); return Object.fromEntries(Object.entries(s).map(([k, f]) => [k, ['put', 'box', 'round', 'lathe', 'rod', 'ball', 'beam', 'wire', 'soft', 'toss', 'pic'].includes(k) ? inside(p, f) : f]).concat([['piece', p]])); };
    for (const k of WHOLE) if (tools[k]) all[k] = (...a) => (now ? tools[k](...a) : inside(add(k, group, { args: a, base }), tools[k])(...a));
    for (const k of HUNG) if (tools[k]) all[k] = (s, ...a) => (now || !s.piece ? tools[k](s, ...a) : inside(add(k, group, { at: s.piece.at, turn: s.piece.turn, args: a, base }), tools[k])(s, ...a));
    return all;
  });
  return { get right() { return section.right ?? 0; }, list: () => list.filter((p) => p.max[0] > p.min[0]), stop: () => Object.assign(Builder.prototype, keep) };
}
