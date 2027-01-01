// Keeps the choices made in the panel between visits. Only what differs from the opening house is saved, so where nothing was picked, a new default still shows.
// `state` starts as the house as drawn, which is what a design leaves alone. `first` has what the page opens with instead, as it would be saved.
// `sections` lists each section's settings by where they are in `state`, such as `options.deck`. A saved choice that is no longer offered is ignored.
// A setting for which `brief` is true starts over on every visit. It isn't saved or put in links, and one from an older visit or link is ignored.
// Choices saved under BEFORE, and links without SINCE, are from when the page still opened with the house as drawn. What they leave out is as drawn.
const KEY = 'home3d-2', BEFORE = 'home3d', SHARED = 'shared', SINCE = '2';

// The browser can refuse to store anything. The page then works as usual and starts over next time.
export function stored(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }
export function store(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } }

export function createSettings(state, sections, { pack, unpack, brief = () => false }, first = {}) {
  const place = (path, s) => { const keys = path.split('.'), last = keys.pop(); return [keys.reduce((o, k) => o[k], s), last]; };
  const get = (path, s = state) => { const [o, k] = place(path, s); return o[k]; };
  const all = Object.values(sections).flat(), start = Object.fromEntries(all.map((path) => [path, get(path)]));
  const read = (paths) => Object.fromEntries(paths.map((path) => [path, pack(path, get(path))]));
  // Sets each path to its value in `saved`, or else in `other`, or to its start. Null is the start too. Returns the settings that changed.
  const write = (paths, saved, s = state, other = null) => paths.filter((path) => {
    const [o, k] = place(path, s), from = [saved, other].filter((e) => e && Object.hasOwn(e, path)).map((e) => (e[path] === null ? start[path] ?? null : unpack(path, e[path], start[path]))).find((e) => e !== undefined), v = from ?? start[path], changed = o[k] !== v;
    o[k] = v; return changed;
  });
  const drawn = read(all), opening = { ...drawn, ...first }, changes = () => Object.fromEntries(Object.entries(read(all)).filter(([path, v]) => v !== opening[path] && !brief(path)).map(([path, v]) => [path, v ?? null])), kinds = Object.fromEntries(all.map((path) => [path, typeof pack(path, start[path])]));
  const asDrawn = (saved) => ({ ...Object.fromEntries(Object.entries(drawn).map(([path, v]) => [path, v ?? null])), ...saved });
  // Someone who had only looked around, without changing the house, gets the new opening house.
  const saved = () => { const old = stored(BEFORE), look = sections.view ?? []; return stored(KEY) ?? (old && all.some((path) => !look.includes(path) && Object.hasOwn(old, path)) ? asDrawn(old) : old); };
  // The end of a link that shows this house on any computer, and the choices in such a link, or null for any other link.
  const link = () => `#${new URLSearchParams([[SHARED, SINCE], ...Object.entries(changes()).map(([path, v]) => [path, v ?? ''])])}`;
  const shared = (hash) => {
    const found = new URLSearchParams(hash.slice(1)); if (!found.has(SHARED)) return null;
    const given = Object.fromEntries([...found].filter(([path]) => Object.hasOwn(kinds, path)).map(([path, v]) => [path, { number: Number, boolean: (b) => (b === 'true' ? true : b === 'false' ? false : undefined), undefined: (c) => c || null }[kinds[path]]?.(v) ?? (kinds[path] === 'undefined' ? null : v)]));
    return found.get(SHARED) === SINCE ? given : asDrawn(given);
  };
  return { sections, opening, get, read, write, link, shared, saved, save: () => store(KEY, changes()), load: (from = saved()) => write(all, from && Object.fromEntries(Object.entries(from).filter(([path]) => !brief(path))), state, opening) };
}
