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
    doc: p => { const id = p.split('/')[1]; return { set: async o => { await run('items', 'readwrite', s => s.put(JSON.parse(JSON.stringify(o)), id)); tell.postMessage(1); }, delete: async () => { await run('items', 'readwrite', s => s.delete(id)); tell.postMessage(1); } }; },
    collection: () => ({ onSnapshot: (ok, no) => { subs.add(ok); fire().catch(no); return () => subs.delete(ok); } })
  };
  const assets = { upload: async blob => { const id = 'p' + crypto.randomUUID(); await run('photos', 'readwrite', s => s.put(blob, id)); addPhoto(id, blob); return { id }; } };

  /* copies: the last few versions of every entry, kept in their own database so updates can never touch them */
  const cdb = () => new Promise((ok, no) => { const r = indexedDB.open('fienx-planner-copies', 1); r.onupgradeneeded = () => r.result.createObjectStore('copies'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const crun = async (mode, fn) => { const d = await cdb(); try { return await new Promise((ok, no) => { const t = d.transaction('copies', mode), q = fn(t.objectStore('copies')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
  const copyNow = async () => { const items = await all('items'); if (items.length < 2) return; await crun('readwrite', s => s.put({ n: items.length, items }, Date.now())); const k = await crun('readonly', s => s.getAllKeys()); if (k.length > 6) await crun('readwrite', s => { k.slice(0, -6).forEach(x => s.delete(x)); }); };

  /* updates: a new version downloads quietly, then swaps in when the page is idle, after making a copy */
  let reg = null, swapping = false, had = !!navigator.serviceWorker?.controller;
  async function swap(force) { const w = reg?.waiting; if (!w || swapping || !window.plannerIdle?.(force ? 0 : document.hidden ? 1500 : 12000)) return; swapping = true; try { await copyNow(); } catch { } w.postMessage('swap'); setTimeout(() => { swapping = false; }, 15000); }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) { had = true; return; } if (window.plannerIdle?.(0) === false) { const t = setInterval(() => { if (window.plannerIdle(3000)) { clearInterval(t); location.reload(); } }, 2000); return; } location.reload(); });
    addEventListener('load', async () => { reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => null); if (!reg) return; setTimeout(() => swap(1), 1200); setInterval(swap, 4000); setInterval(() => reg.update().catch(() => { }), 36e5); });
    document.addEventListener('visibilitychange', () => { if (!reg) return; document.hidden ? setTimeout(swap, 1600) : reg.update().catch(() => { }); });
  }
  const first = (async () => { if (!(await run('items', 'readonly', s => s.count()))) { const d = new Date(), z = n => String(n).padStart(2, '0'); await run('items', 'readwrite', s => s.put({ k: 'set', free: 20, start: `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}` }, 'settings')); } navigator.storage?.persist?.(); })();
  window.claude = { use: async n => { await first; return n === 'db' ? db : n === 'assets' ? assets : null; } };

  /* backup: one file holding every item and photo */
  const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  window.planner = {
    async copies() { const [k, v] = await Promise.all([crun('readonly', s => s.getAllKeys()), crun('readonly', s => s.getAll())]); return k.map((at, i) => ({ at, n: v[i].n })).reverse(); },
    async daily() { try { const k = await crun('readonly', s => s.getAllKeys()), l = k.at(-1); if (!l || new Date(l).toDateString() !== new Date().toDateString()) await copyNow(); } catch { } },
    async back(at) { const c = await crun('readonly', s => s.get(at)); if (!c?.items?.length) throw 0; await copyNow(); await run('items', 'readwrite', s => { s.clear(); c.items.forEach(([id, o]) => s.put(o, id)); }); changed(); },
    async check() { if (!reg) return 'off'; await reg.update(); if (reg.installing || reg.waiting) { setTimeout(() => swap(1), 1500); return 'new'; } return 'same'; },
    async save() {
      const photos = {}; for (const [id, b] of await all('photos')) photos[id] = await b64(b);
      const d = new Date(), a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'fienx-planner', v: 1, items: await all('items'), photos })], { type: 'application/json' }));
      a.download = `roz-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    },
    async load(file) {
      await copyNow().catch(() => { });
      const j = JSON.parse(await file.text()); if (j.app !== 'fienx-planner' || !Array.isArray(j.items)) throw 0;
      const blobs = []; for (const [id, u] of Object.entries(j.photos || {})) if (/^[\w-]{1,120}$/.test(id) && /^data:image\//.test(u)) { const [h, c] = u.split(','), s = atob(c); blobs.push([id, new Blob([Uint8Array.from(s, x => x.charCodeAt(0))], { type: h.slice(5, h.indexOf(';')) })]); }
      await run('photos', 'readwrite', s => { blobs.forEach(([id, b]) => s.put(b, id)); });
      await run('items', 'readwrite', s => { j.items.forEach(([id, o]) => { if (/^[\w-]{1,120}$/.test(id) && o && typeof o === 'object') s.put(o, id); }); });
      changed(); return j.items.length;
    }
  };
})();
