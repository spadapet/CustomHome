// Keeps the choices made in the panel between visits. Only what differs from the start is saved, so where nothing was picked, a new default still shows.
// `sections` lists each section's settings by where they are in `state`, such as `options.deck`. A saved choice that is no longer offered is ignored.
const KEY = 'home3d';

export function createSettings(state, sections, { pack, unpack }) {
  const place = (path) => { const keys = path.split('.'), last = keys.pop(); return [keys.reduce((o, k) => o[k], state), last]; };
  const get = (path) => { const [o, k] = place(path); return o[k]; }, set = (path, v) => { const [o, k] = place(path); o[k] = v; };
  const all = Object.values(sections).flat(), start = Object.fromEntries(all.map((path) => [path, get(path)])), changed = (paths) => paths.filter((path) => get(path) !== start[path]);
  return {
    sections, get,
    // The browser can refuse to store anything. The page then works as usual and starts over next time.
    save() { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(changed(all).map((path) => [path, pack(path, get(path))])))); } catch { /* not saved */ } },
    load() {
      let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* start over */ }
      for (const path of all) if (saved && Object.hasOwn(saved, path)) { const v = unpack(path, saved[path], start[path]); if (v !== undefined) set(path, v); }
    },
    // Returns the settings that were not at their start.
    reset(section) { const list = changed(sections[section]); for (const path of list) set(path, start[path]); return list; },
  };
}
