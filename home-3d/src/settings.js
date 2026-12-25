// Keeps the choices made in the panel between visits. Only what differs from the start is saved, so where nothing was picked, a new default still shows.
// `sections` lists each section's settings by where they are in `state`, such as `options.deck`. A saved choice that is no longer offered is ignored.
const KEY = 'home3d';

// The browser can refuse to store anything. The page then works as usual and starts over next time.
export function stored(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }
export function store(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } }

export function createSettings(state, sections, { pack, unpack }) {
  const place = (path, s) => { const keys = path.split('.'), last = keys.pop(); return [keys.reduce((o, k) => o[k], s), last]; };
  const get = (path, s = state) => { const [o, k] = place(path, s); return o[k]; };
  const all = Object.values(sections).flat(), start = Object.fromEntries(all.map((path) => [path, get(path)]));
  const read = (paths) => Object.fromEntries(paths.map((path) => [path, pack(path, get(path))]));
  // Sets each path to its value in `saved`, or to its start. Returns the settings that changed.
  const write = (paths, saved, s = state) => paths.filter((path) => {
    const [o, k] = place(path, s), v = (saved && Object.hasOwn(saved, path) ? unpack(path, saved[path], start[path]) : undefined) ?? start[path], changed = o[k] !== v;
    o[k] = v; return changed;
  });
  return { sections, get, read, write, save: () => store(KEY, read(all.filter((path) => get(path) !== start[path]))), load: () => write(all, stored(KEY)) };
}
