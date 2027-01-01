/* Storage for the standalone site. Everything lives in this browser (IndexedDB); nothing is sent anywhere.
   It offers the same small interface the page already talks to. */
(() => {
  const open = new Promise((ok, no) => {
    const r = indexedDB.open('fienx-planner', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('items'); r.result.createObjectStore('photos'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  const run = async (store, mode, fn) => { const d = await open; return new Promise((ok, no) => { const t = d.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };
  const all = async store => { const [k, v] = await Promise.all([run(store, 'readonly', s => s.getAllKeys()), run(store, 'readonly', s => s.getAll())]); return k.map((id, i) => [id, v[i]]); };
  const urls = {}, subs = new Set(), tell = new BroadcastChannel('fienx-planner');
  const addPhoto = (id, blob) => { urls[id] ||= URL.createObjectURL(blob); };
  window.blobURL = id => urls[id] || '';
  const fire = async () => { for (const [id, b] of await all('photos')) addPhoto(id, b); const docs = (await all('items')).map(([id, d]) => ({ id, data: () => d })); subs.forEach(f => f({ docs, metadata: { fromCache: false } })); };
  tell.onmessage = fire;
  const changed = () => { fire(); tell.postMessage(1); };
  const db = {
    doc: p => { const id = p.split('/')[1]; return { set: async o => { await run('items', 'readwrite', s => s.put(JSON.parse(JSON.stringify(o)), id)); changed(); }, delete: async () => { await run('items', 'readwrite', s => s.delete(id)); changed(); } }; },
    collection: () => ({ onSnapshot: (ok, no) => { subs.add(ok); fire().catch(no); return () => subs.delete(ok); } })
  };
  const assets = { upload: async blob => { const id = 'p' + crypto.randomUUID(); await run('photos', 'readwrite', s => s.put(blob, id)); addPhoto(id, blob); return { id }; } };
  const first = (async () => { if (!(await run('items', 'readonly', s => s.count()))) { const d = new Date(), z = n => String(n).padStart(2, '0'); await run('items', 'readwrite', s => s.put({ k: 'set', free: 20, start: `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}` }, 'settings')); } navigator.storage?.persist?.(); })();
  window.claude = { use: async n => { await first; return n === 'db' ? db : n === 'assets' ? assets : null; } };

  /* backup: one file holding every item and photo */
  const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  window.planner = {
    async save() {
      const photos = {}; for (const [id, b] of await all('photos')) photos[id] = await b64(b);
      const d = new Date(), a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'fienx-planner', v: 1, items: await all('items'), photos })], { type: 'application/json' }));
      a.download = `planner-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    },
    async load(file) {
      const j = JSON.parse(await file.text()); if (j.app !== 'fienx-planner' || !Array.isArray(j.items)) throw 0;
      const blobs = []; for (const [id, u] of Object.entries(j.photos || {})) if (/^[\w-]{1,120}$/.test(id) && /^data:image\//.test(u)) { const [h, c] = u.split(','), s = atob(c); blobs.push([id, new Blob([Uint8Array.from(s, x => x.charCodeAt(0))], { type: h.slice(5, h.indexOf(';')) })]); }
      await run('photos', 'readwrite', s => { blobs.forEach(([id, b]) => s.put(b, id)); });
      await run('items', 'readwrite', s => { j.items.forEach(([id, o]) => { if (/^[\w-]{1,120}$/.test(id) && o && typeof o === 'object') s.put(o, id); }); });
      changed(); return j.items.length;
    }
  };
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
