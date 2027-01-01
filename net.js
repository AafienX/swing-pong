// Phone <-> TV link. Sends over every route that works (direct + two public relays); duplicates are dropped.
(() => {
const Direct = window.Peer;
const RELAYS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://public:public@public.cloud.shiftr.io'];
const rnd = () => Math.random().toString(36).slice(2, 10);
const now = () => performance.now();
function events(o) {
  const h = {};
  o.on = (e, f) => { h[e] = f; return o; };
  o.emit = (e, x) => h[e] && h[e](x);
  return o;
}
window.Peer = class {
  constructor(code) {
    events(this);
    this.me = rnd(); this.seen = new Set(); this.routes = []; this.conn = null;
    if (code) { this.tv = true; this.start(code); }
    else setTimeout(() => this.emit('open'), 0);
  }
  start(code) {
    const mine = code + '/' + (this.tv ? 'tv' : 'phone'), theirs = code + '/' + (this.tv ? 'phone' : 'tv');
    const ready = () => { if (this.tv && !this.up) { this.up = true; this.emit('open'); } };
    this.clients = window.mqtt ? RELAYS.map(url => {
      const c = mqtt.connect(url, { reconnectPeriod: 2000, connectTimeout: 7000 });
      c.on('connect', () => c.subscribe(mine, e => { if (!e) ready(); }));
      c.on('message', (t, m) => this.recv(m.toString()));
      c.on('error', () => {});
      this.routes.push(s => c.connected && c.publish(theirs, s));
      return c;
    }) : [];
    const use = dc => {
      dc.on('data', s => this.recv(s)); dc.on('error', () => {});
      this.routes.push(s => dc.open && dc.send(s));
    };
    try {
      const p = this.direct = this.tv ? new Direct(code) : new Direct();
      p.on('error', () => {});
      p.on('connection', use);
      p.on('open', () => this.tv ? ready() : use(p.connect(code)));
    } catch (e) {}
    this.began = this.heard = now();
    this.timer = setInterval(() => this.tick(), 800);
  }
  connect(code) {
    const c = this.conn = this.wrap();
    this.start(code); this.tick();
    return c;
  }
  wrap() {
    const c = events({ open: false, lat: 0 });
    c.send = d => this.out({ k: 'data', d });
    c.close = () => {};
    return c;
  }
  out(m) {
    m.f = this.me; m.n = rnd();
    const s = JSON.stringify(m);
    this.routes.forEach(r => { try { r(s); } catch (e) {} });
  }
  tick() {
    const c = this.conn;
    if (this.tv) {
      if (!c) return;
      if (now() - this.heard > 15000) { this.conn = null; c.open = false; c.emit('close'); return; }
      this.out({ k: 'ping', s: now() });
    } else if (!c.open) {
      if (now() - this.began > 20000) { const n = this.clients.filter(c => c.connected).length; this.stop(); this.emit('error'); const e = document.getElementById('ps'); if (e) e.textContent += ' (Relays reached: ' + n + ' of ' + RELAYS.length + ')'; return; }
      this.out({ k: 'hi' });
    } else if (now() - this.heard > 15000) { this.stop(); c.open = false; c.emit('close'); }
  }
  stop() {
    clearInterval(this.timer);
    this.clients.forEach(c => c.end(true));
    try { this.direct.destroy(); } catch (e) {}
  }
  recv(s) {
    let m; try { m = JSON.parse(s); } catch (e) { return; }
    if (!m || !m.n || this.seen.has(m.n)) return;
    this.seen.add(m.n); if (this.seen.size > 800) this.seen = new Set([...this.seen].slice(-300));
    let c = this.conn;
    if (this.tv) {
      if (m.k === 'hi') {
        if (c && c.from !== m.f) return;
        this.heard = now(); this.out({ k: 'ok', to: m.f });
        if (c) return;
        c = this.conn = this.wrap(); c.from = m.f;
        this.emit('connection', c); c.open = true; c.emit('open');
        return;
      }
      if (!c || m.f !== c.from) return;
      this.heard = now();
      if (m.k === 'pong') { const l = (now() - m.s) / 2; c.lat = c.lat ? c.lat * .7 + l * .3 : l; }
    } else {
      if (m.k === 'ok' && m.to === this.me && !c.open) { c.from = m.f; c.open = true; this.heard = now(); c.emit('open'); return; }
      if (!c.open || m.f !== c.from) return;
      this.heard = now();
      if (m.k === 'ping') this.out({ k: 'pong', s: m.s });
    }
    if (m.k === 'data') c.emit('data', m.d);
  }
};
})();
