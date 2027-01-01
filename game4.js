// Swing Pong: the TV runs the game, the phone is a pointer-style paddle.
(() => {
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = () => Math.random().toString(36).slice(2, 10);
const now = () => performance.now();
const room = new URLSearchParams(location.search).get('room');
const PRE = 'fienx-swingpong-';
const RELAYS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://public:public@public.cloud.shiftr.io'];

// ---------- link: game events go over every open route, paddle movement only over the fastest ----------
class Link {
  constructor(code, tv, on) {
    Object.assign(this, { tv, on, me: rnd(), seen: new Set(), routes: [], best: -1, lat: 0, began: now(), heard: now() });
    const mine = code + '/' + (tv ? 'tv' : 'phone'), theirs = code + '/' + (tv ? 'phone' : 'tv');
    const ready = () => { if (!this.up) { this.up = true; on.ready && on.ready(); } };
    this.clients = window.mqtt ? RELAYS.map(url => {
      const c = mqtt.connect(url, { reconnectPeriod: 3000, connectTimeout: 7000 });
      const i = this.route('relay', s => c.connected && c.publish(theirs, s));
      c.on('connect', () => c.subscribe(mine, e => e || ready()));
      c.on('message', (t, m) => this.recv(m.toString(), i));
      c.on('error', () => {});
      return c;
    }) : [];
    const use = dc => {
      const i = this.route('direct', s => dc.open && dc.send(s));
      dc.on('data', s => this.recv(s, i)); dc.on('error', () => {});
    };
    try {
      const p = this.direct = tv ? new Peer(code) : new Peer();
      p.on('error', () => {});
      p.on('connection', use);
      p.on('open', () => tv ? ready() : use(p.connect(code, { reliable: false })));
    } catch (e) {}
    this.timer = setInterval(() => this.tick(), 700);
    if (!tv) this.tick();
  }
  route(name, send) { this.routes.push({ name, send, wins: 0 }); return this.routes.length - 1; }
  raw(s, i) { try { this.routes[i].send(s); } catch (e) {} }
  out(m) { m.f = this.me; m.n = rnd(); const s = JSON.stringify(m); this.routes.forEach((r, i) => this.raw(s, i)); }
  send(d) { if (this.peer) this.out({ k: 'd', d }); }
  move(d) { if (this.peer && this.best >= 0) this.raw(JSON.stringify({ k: 'm', f: this.me, d }), this.best); }
  tick() {
    const quiet = now() - this.heard;
    if (this.peer) {
      if (quiet > 12000) { this.peer = null; if (!this.tv) this.stop(); this.on.leave(); }
      else if (this.tv) this.out({ k: 'ping', s: now() });
    } else if (!this.tv) {
      if (now() - this.began > 20000) {
        const n = this.clients.filter(c => c.connected).length;
        this.stop(); this.on.fail(n + ' of ' + RELAYS.length);
      } else this.out({ k: 'hi' });
    }
  }
  stop() { clearInterval(this.timer); this.clients.forEach(c => c.end(true)); try { this.direct.destroy(); } catch (e) {} }
  recv(s, i) {
    let m; try { m = JSON.parse(s); } catch (e) { return; }
    if (!m) return;
    if (m.k === 'm') { if (m.f === this.peer) { this.heard = now(); this.on.move(m.d); } return; }
    if (!m.n || this.seen.has(m.n)) return;
    this.seen.add(m.n); if (this.seen.size > 800) this.seen = new Set([...this.seen].slice(-300));
    if (this.tv && m.k === 'hi') {
      if (this.peer && this.peer !== m.f) return;
      this.heard = now(); this.out({ k: 'ok', to: m.f });
      if (!this.peer) { this.peer = m.f; this.lat = 0; this.on.join(); }
      return;
    }
    if (!this.tv && m.k === 'ok' && m.to === this.me && !this.peer) { this.peer = m.f; this.best = i; this.heard = now(); this.on.join(); return; }
    if (m.f !== this.peer) return;
    this.heard = now();
    if (m.k === 'ping') { // stick with the route that usually arrives first, so movement does not hop between routes
      this.routes.forEach((r, j) => r.wins = r.wins * .8 + (j === i ? 1 : 0));
      this.best = this.routes.reduce((b, r, j) => r.wins > this.routes[b].wins ? j : b, i);
      this.out({ k: 'pong', s: m.s });
    }
    if (m.k === 'pong') { const l = (now() - m.s) / 2; this.lat = this.lat ? this.lat * .7 + l * .3 : l; this.via = this.routes[i].name; }
    if (m.k === 'd') this.on.data(m.d);
  }
}

// ---------- phone ----------
function phone() {
  $('pad').hidden = false;
  const D = Math.PI / 180, R = 21 * D, say = t => $('ps').textContent = t;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  let link, head = 0, elev = 0, roll = 0, h0 = null, e0 = 0, r0 = 0, omega = 0, oT = 0, seq = 0, sent = 0, last = 0, drag = null, result, px = 0, py = 0, hold = 0, held = 0, hist = [];
  function orient(e) {
    if (e.alpha == null && e.beta == null) return;
    const a = (e.alpha || 0) * D, b = (e.beta || 0) * D, g = (e.gamma || 0) * D;
    const sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), sg = Math.sin(g), cg = Math.cos(g);
    // where the phone points: its top edge, blended with its back when held upright
    const w = Math.abs(sb), vx = -cb * sa - w * (ca * sg + cg * sa * sb), vy = ca * cb - w * (sa * sg - ca * cg * sb);
    const h = Math.atan2(-vx, vy), t = now(), dt = clamp((t - oT) / 1000, .004, .1);
    if (h0 != null) omega += (-wrap(h - head) / dt - omega) * (1 - Math.exp(-dt / .03));
    oT = t; head = h; elev = Math.asin(clamp(sb, -1, 1)); roll = Math.asin(clamp(cb * sg, -1, 1));
    if (h0 == null) centre();
    stream();
  }
  function centre() { h0 = head; e0 = elev; r0 = roll; omega = 0; hist = []; hold = 0; }
  function swing(force) {
    last = now() + 420;
    // freeze the paddle where it was just before the swing, and send which way the swing went
    held = hist.length ? hist[0][1] : px; hold = now() + 280;
    link && link.send({ t: 'swing', v: +clamp(omega / 6, -1, 1).toFixed(2), p: +clamp(force, 0, 1).toFixed(2) });
    $('face').classList.add('hit'); setTimeout(() => $('face').classList.remove('hit'), 150);
  }
  function motion(e) {
    const a = e.acceleration; if (!a || a.x == null) return;
    const m = Math.hypot(a.x, a.y, a.z);
    if (m > 12 && now() > last) swing((m - 12) / 18);
  }
  function stream() {
    const t = now();
    if (!link || !link.peer || t - sent < (link.routes[link.best] && link.routes[link.best].name === 'direct' ? 15 : 30)) return;
    let v = 0;
    if (drag) { px = drag.x; py = drag.y; }
    else if (h0 != null) {
      let d = -wrap(head - h0);
      // pointing past the edge slides the centre along, but never during a fast swing
      if (Math.abs(d) > R * 1.15 && Math.abs(omega) < 2.5 && t > hold) { const k = (d - Math.sign(d) * R * 1.15) * .15; h0 = wrap(h0 - k); d -= k; }
      px = clamp(d / R, -1.15, 1.15); py = clamp((elev - e0) / (20 * D), -1, 1);
      v = Math.abs(px) >= 1.15 ? 0 : omega / R;
      hist.push([t, px]); while (hist.length > 1 && t - hist[0][0] > 90) hist.shift();
      if (t < hold) { px = held; v = 0; }
    }
    sent = t;
    $('dot').style.transform = 'translate(' + px * 70 + 'px,' + -py * 70 + 'px)';
    link.move([++seq, +px.toFixed(3), +py.toFixed(2), +(roll - r0).toFixed(2), +v.toFixed(2)]);
  }
  setInterval(() => { if (now() - oT > 80) omega = 0; if (now() - sent > 60) stream(); }, 30);
  $('join').onclick = async () => {
    try {
      if (window.DeviceMotionEvent && DeviceMotionEvent.requestPermission) await DeviceMotionEvent.requestPermission();
      if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission();
    } catch (e) {}
    removeEventListener('devicemotion', motion); removeEventListener('deviceorientation', orient);
    addEventListener('devicemotion', motion); addEventListener('deviceorientation', orient);
    navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {});
    $('join').hidden = true; say('Connecting…');
    const off = t => { say(t); $('join').hidden = false; $('face').hidden = $('cal').hidden = true; };
    link = new Link(PRE + room, false, {
      join() { h0 = null; say('Point your phone at the TV like a remote'); $('face').hidden = $('cal').hidden = false; },
      leave() { off('Lost the TV. Tap to reconnect.'); },
      fail(n) { off('Could not reach the TV. Refresh the TV page and scan again. (Relays reached: ' + n + ')'); },
      move() {},
      data(d) {
        if (d.t === 'buzz' && navigator.vibrate) navigator.vibrate(d.ms);
        if (d.t === 'say') say(d.s);
        if (d.t === 'over') {
          result = d; let top = 0; try { top = +localStorage.getItem('sp_top') || 0; if (d.s > top) localStorage.setItem('sp_top', d.s); } catch (e) {}
          say((d.won ? 'You beat all of them! ' : d.n + ' got you. ') + 'Score ' + d.s + (d.s > top ? '. New best!' : '. Best ' + top)); $('again').hidden = $('share').hidden = false;
        }
      }
    });
  };
  // no motion sensor, or arm is tired: drag on the screen instead
  const at = e => ({ x: clamp(e.clientX / innerWidth * 2.6 - 1.3, -1.1, 1.1), y: clamp(1 - e.clientY / innerHeight * 2, -1, 1) });
  let down = null;
  $('pad').addEventListener('pointerdown', e => { if (e.target.tagName !== 'BUTTON') down = [e.clientX, e.clientY]; });
  addEventListener('pointermove', e => { if (down && (drag || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 14)) drag = at(e); });
  addEventListener('pointerup', () => { if (down && !drag) swing(.5); down = null; if (h0 != null) drag = null; });
  $('cal').onclick = () => { centre(); navigator.vibrate && navigator.vibrate(30); };
  $('again').onclick = () => { link.send({ t: 'again' }); $('again').hidden = $('share').hidden = true; };
  $('share').onclick = async () => {
    const r = result, text = (r.won ? 'I beat all 5 players in Swing Pong' : 'I reached ' + r.n + ' (level ' + r.l + ' of 5) in Swing Pong') + ' with ' + r.s + ' points. Tera score? ' + location.origin + location.pathname;
    try { if (navigator.share) return await navigator.share({ text }); } catch (e) { return; }
    try { await navigator.clipboard.writeText(text); say('Copied. Paste it in your group.'); } catch (e) { say(text); }
  };
}

// ---------- TV ----------
// v: run speed, react: seconds before it reads your shot, err: unforced misses, T: ball time, wide: how far it aims, smart: how often it aims away from you, atk: fast shots, bend: curved shots
const FOES = [
  { n: 'ROOKIE', c: 0x35c98a, v: 2.3, react: .4, err: .1, T: 1550, wide: 1.9, smart: .25, atk: .1, bend: 0 },
  { n: 'CHOPPER', c: 0x3f9bff, v: 2.9, react: .34, err: .07, T: 1420, wide: 2.3, smart: .45, atk: .2, bend: .1 },
  { n: 'TWISTER', c: 0xb46bff, v: 3.2, react: .3, err: .05, T: 1360, wide: 2.5, smart: .5, atk: .15, bend: .65 },
  { n: 'BLAZE', c: 0xff8a3d, v: 3.7, react: .26, err: .04, T: 1250, wide: 2.8, smart: .6, atk: .5, bend: .15 },
  { n: 'THE BOSS', c: 0xff2f5e, v: 4.4, react: .2, err: .02, T: 1150, wide: 3, smart: .8, atk: .5, bend: .4 }
];
function tv() {
  $('lobby').hidden = false;
  const info = $('lobby').querySelectorAll('p'); info[1].textContent = 'Point your phone at the TV to move. Swing to hit hard. Tilt to curve it.';
  const WIN = 5, EDGE = 3.6, REACH = 1.5;
  let ac, noise, state = 'lobby', a = 0, b = 0, rally = 0, best = 0, score = 0, level = 0, foe = FOES[0], server = 0, turn = 0, prev = now();
  let g = 0, t0 = 0, T = 1700, bend = 0, high = 1.6, gold = false, fire = false, power = false, fuel = 0, stop = 0, seeT = 0; // g is game time: it can slow down or freeze
  let seq = 0, tx = 0, ty = 0, tr = 0, tv = 0, posT = 0, nearT = -1e9, off = 0, swingT = -1e9, swingV = 0, hitT = -1e9, shake = 0, lunge = 0, swat = 0;

  // scene: flat-lit and low-poly so TV chips keep up
  const S = new THREE.Scene(); S.fog = new THREE.Fog(0x070920, 24, 60);
  const cam = new THREE.PerspectiveCamera(48, 1, .1, 100);
  let R; try { R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { R = { domElement: document.createElement('canvas'), setClearColor() {}, setPixelRatio() {}, setSize() {}, render() {} }; }
  R.domElement.className = 'gl'; R.setClearColor(0x070920); document.body.prepend(R.domElement);
  const slow = /Android|TV|Tizen|Web0S/i.test(navigator.userAgent);
  let scale = Math.min(devicePixelRatio || 1, (slow ? 1280 : 1920) / innerWidth);
  const size = () => { R.setPixelRatio(scale); R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1.2 ? 70 : 48; cam.updateProjectionMatrix(); };
  addEventListener('resize', size); size();
  const lam = c => new THREE.MeshLambertMaterial({ color: c }), bas = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o == null ? 1 : o });
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); S.add(o); return o; };
  const top = lam(0x1356c8); box(8, .3, 14, top, 0, -.15, 0);
  const white = bas(0xffffff), glow = bas(0xff3da6);
  [-3.95, 0, 3.95].forEach(x => box(x ? .1 : .05, .02, 14, white, x, .01, 0));
  [-6.95, 6.95].forEach(z => box(8, .02, .1, white, 0, .01, z));
  box(.14, .3, 14, glow, -4.07, -.15, 0); box(.14, .3, 14, glow, 4.07, -.15, 0);
  box(8.8, .7, .04, bas(0xffffff, .2), 0, .35, 0); box(8.8, .09, .08, white, 0, .72, 0);
  [[-3, -5], [3, -5], [-3, 5], [3, 5]].forEach(p => box(.25, 3, .25, lam(0x2a3160), p[0], -1.8, p[1]));
  const grid = new THREE.GridHelper(80, 32, 0xff3da6, 0x232b66); grid.position.y = -3.3; S.add(grid);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshBasicMaterial({ color: 0xff3d8b, fog: false })); sun.position.set(0, 2, -45); S.add(sun);
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(20, .25 + i * .22), new THREE.MeshBasicMaterial({ color: 0x070920, fog: false })); s.position.set(0, 4 - i * 1.7, -44.5); S.add(s); }
  const dots = new Float32Array(900); for (let i = 0; i < 300; i++) dots.set([(Math.random() < .5 ? -1 : 1) * (9 + Math.random() * 16), Math.random() * 9 - 2, Math.random() * -40 + 8], i * 3);
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(dots, 3));
  const crowd = new THREE.Points(cg, new THREE.PointsMaterial({ color: 0x8fa8ff, size: .22 })); S.add(crowd);
  S.add(new THREE.HemisphereLight(0xffffff, 0x404070, 1));
  const disc = (r, c, o) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), bas(c, o)); m.rotation.x = -Math.PI / 2; S.add(m); return m; };
  function paddle(c) {
    const p = new THREE.Group(), h = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .14, 28), lam(c)); h.rotation.x = Math.PI / 2; p.add(h);
    p.add(new THREE.Mesh(new THREE.TorusGeometry(.95, .06, 6, 28), white));
    const k = new THREE.Mesh(new THREE.CylinderGeometry(.14, .17, .9, 8), lam(0xe0a868)); k.position.y = -1.3; p.add(k); p.skin = h.material; S.add(p); return p;
  }
  const me = paddle(0xff2f5e), cpu = paddle(foe.c); me.position.set(0, 1.2, 7.2); cpu.position.set(0, 1.3, -7.3); cpu.scale.setScalar(1.25);
  // the opponent has a face: eyes follow the ball, brows show the mood
  const face = [-1, 1].map(s => {
    const e = new THREE.Mesh(new THREE.CircleGeometry(.24, 18), white), p = new THREE.Mesh(new THREE.CircleGeometry(.11, 12), bas(0x0a0c1c)), w = new THREE.Mesh(new THREE.PlaneGeometry(.5, .1), bas(0x0a0c1c));
    e.position.set(s * .32, .15, .1); p.position.z = .02; w.position.set(s * .32, .48, .12); e.add(p); cpu.add(e); cpu.add(w); return { s, p, w };
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 12), bas(0xffffff)); S.add(ball);
  const shade = disc(.3, 0x000000, .35), shadeMe = disc(.8, 0x000000, .25);
  const mark = new THREE.Mesh(new THREE.RingGeometry(.62, .78, 32), bas(0xffffff, .9)); mark.rotation.x = -Math.PI / 2; S.add(mark);
  const trail = [...Array(10)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.26 * (1 - i / 11), 8, 6), bas(0xffa21f, .45 * (1 - i / 10))); S.add(m); return m; });
  const N = 140, sp = new Float32Array(N * 3).fill(-99), sc = new Float32Array(N * 3), sv = [...Array(N)].map(() => [0, 0, 0, 0]), sg = new THREE.BufferGeometry(); let si = 0;
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ size: .2, vertexColors: true })); sparks.frustumCulled = false; S.add(sparks);
  function burst(p, color, n, v) {
    const c = new THREE.Color(color);
    while (n--) { const i = si = (si + 1) % N; sp.set([p.x, p.y, p.z], i * 3); sc.set([c.r, c.g, c.b], i * 3); sv[i] = [(Math.random() - .5) * v, (Math.random() - .2) * v, (Math.random() - .5) * v, 1]; }
    sg.attributes.color.needsUpdate = true;
  }

  // sound
  function tone(f, to, len, vol, type, delay) {
    if (!ac) return; const s = ac.currentTime + (delay || 0), o = ac.createOscillator(), v = ac.createGain(); o.type = type || 'sine';
    o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(to, s + len);
    v.gain.setValueAtTime(vol, s); v.gain.exponentialRampToValueAtTime(.001, s + len); o.connect(v); v.connect(ac.destination); o.start(s); o.stop(s + len);
  }
  function hiss(freq, len, vol, attack, delay) {
    if (!ac) return; const s = ac.currentTime + (delay || 0), src = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
    src.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .9;
    v.gain.setValueAtTime(.001, s); v.gain.linearRampToValueAtTime(vol, s + (attack || .003)); v.gain.exponentialRampToValueAtTime(.001, s + len);
    src.connect(f); f.connect(v); v.connect(ac.destination); src.start(s); src.stop(s + len);
  }
  const wake = () => {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    ac.resume();
  };
  addEventListener('pointerdown', wake); addEventListener('keydown', wake);
  const thock = p => { tone(620 + p * 300, 180, .11, .5, 'triangle'); hiss(2600, .06, .6); };
  const cheer = big => hiss(900, big ? 2 : 1, big ? .45 : .22, .3);
  // music: a bass line that speeds up with the level and the rally
  const BASS = [55, 0, 55, 82, 0, 55, 98, 0, 44, 0, 44, 65, 0, 44, 73, 82]; let step = 0, nextT = 0;
  setInterval(() => {
    if (!ac || state === 'lobby') return;
    if (nextT < ac.currentTime) nextT = ac.currentTime + .05;
    while (nextT < ac.currentTime + .25) {
      const d = nextT - ac.currentTime, f = BASS[step % 16];
      if (f) tone(f * 2, f * 2, .16, .1, 'sawtooth', d);
      if (step % 4 === 0) tone(130, 45, .12, .3, 'sine', d); else if (step % 2) hiss(7000, .04, .05, .002, d);
      if (rally > 5 && step % 4 === 2) tone(BASS[step % 16] * 8 || 660, 440, .08, .04, 'square', d);
      step++; nextT += 60 / (104 + level * 8 + Math.min(rally, 14) * 2) / 4 * 2;
    }
  }, 90);

  // rules
  function pop(s) { const e = $('pop'); e.textContent = s; e.className = ''; void e.offsetWidth; e.className = 'go'; }
  const mult = () => 1 + Math.floor(rally / 4);
  function hud() {
    $('a').textContent = a; $('b').textContent = b; $('hud').lastElementChild.textContent = foe.n;
    $('rl').textContent = score + ' PTS' + (mult() > 1 ? '  x' + mult() : '') + '  ' + (fuel >= 1 ? 'FIRE READY' : '▮'.repeat(Math.floor(fuel * 5)) + '▯'.repeat(5 - Math.floor(fuel * 5)));
  }
  const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = THREE.MathUtils.lerp, ease = (dt, tau) => 1 - Math.exp(-dt / tau), rand = w => (Math.random() * 2 - 1) * w;
  let from = V(0, 1, 7), to = V(0, 1, -7), bounced = false;
  function launch(dir, x, ms, curve) {
    from = ball.position.clone(); to = V(x, 1.2, dir * 7); T = ms; bend = curve || 0; high = clamp(ms / 950, .75, 3); t0 = g; bounced = false; nearT = -1e9; gold = fire = power = false;
    state = dir > 0 ? 'toMe' : 'toCpu'; if (dir < 0) seeT = g + foe.react * 1000;
  }
  const across = u => lerp(from.x, to.x, u) + bend * Math.sin(Math.PI * Math.min(u, 1));
  function later(ms, f) { const id = ++turn; setTimeout(() => id === turn && f(), ms / (window.SPF || 1)); }
  function ready() {
    rally = 0; hud(); state = server ? 'cpuServe' : 'serve';
    if (server) { ball.position.set(0, 1.3, -6.8); link.send({ t: 'say', s: foe.n + ' serves' }); later(1200, () => { swat = 1; thock(.3); launch(1, rand(1.8), foe.T + 250); }); }
    else { link.send({ t: 'say', s: 'Your serve. Swing!' }); pop('SWING TO SERVE'); later(4000, () => serve(0)); }
  }
  function serve(v) { turn++; lunge = 1; thock(.5); burst(ball.position, 0x22e4ff, 14, 7); launch(-1, clamp(v * 2.6 + rand(.8), -2.8, 2.8), 1250, spin()); }
  const spin = () => Math.abs(tr) > .22 ? clamp(tr * 3, -2.4, 2.4) : 0;
  // every return: where it meets the paddle places it; a swing makes it fast and aims it
  function hit() {
    const good = Math.abs(off) < .5, wasGold = gold; rally++; hitT = now(); lunge = 1; thock(good ? .7 : .3);
    score += (good ? 20 : 10) * mult(); fuel = Math.min(1, fuel + (good ? .14 : .06)); shake = .06; burst(ball.position, good ? 0x8affc1 : 0x22e4ff, good ? 18 : 10, 7);
    launch(-1, clamp(off * 1.5 + to.x * .25 + rand(.5), -3.2, 3.2), 1250, spin()); gold = wasGold; ball.good = good;
    if (now() - swingT < 480) drive(); else { link.send({ t: 'buzz', ms: 30 }); if (rally % 5 === 0) { pop('RALLY ' + rally); cheer(false); } }
    hud();
  }
  function drive() {
    power = true; const big = gold, u = clamp((g - t0) / T, 0, .6), x = ball.position.x; fire = fuel >= 1; gold = false;
    const ms = fire ? 470 : big ? 540 : ball.good ? 720 : 830;
    to.x = clamp(swingV * 3.4 + off * .8 + rand(.4), -3.3, 3.3); from.x = (x - bend * Math.sin(Math.PI * u) - to.x * u) / (1 - u);
    T = ms; t0 = g - u * ms; high = clamp(ms / 950, .75, 3); seeT = g + foe.react * 1000;
    if (fire) { pop('FIREBALL!'); fuel = 0; } else if (big) pop('SMASH!'); else if (ball.good) pop('PERFECT');
    if (fire || big) { score += 50 * mult(); stop = 90; shake = .45; tone(140, 38, .4, .6); hiss(500, .4, .5); burst(ball.position, fire ? 0xff6a1f : 0xffd23d, 50, 15); link.send({ t: 'buzz', ms: 120 }); }
    else { fuel = Math.min(1, fuel + .1); shake = .14; hiss(1800, .12, .4); burst(ball.position, 0xffffff, 14, 10); link.send({ t: 'buzz', ms: 60 }); }
    hud();
  }
  function reply(d) { // the opponent's return: a scrambling reply floats up as a smash chance
    swat = 1; thock(.3); burst(ball.position, foe.c, 10, 7);
    const late = d > .7, lob = Math.random() < (late ? .6 : .08), away = -Math.sign(me.position.x || 1) * (.5 + Math.random() * .5) * foe.wide;
    const x = lob ? rand(1.6) : Math.random() < foe.smart ? away : rand(foe.wide), fast = !lob && !late && Math.random() < foe.atk;
    launch(1, x, lob ? 1900 : foe.T * (fast ? .72 : 1) * Math.max(.82, 1 - rally * .012), !lob && Math.random() < foe.bend ? (Math.random() < .5 ? -1 : 1) * (1.2 + Math.random()) : 0);
    if (lob) { gold = true; high = 3; tone(880, 1320, .25, .15, 'triangle'); } else if (fast) hiss(1800, .12, .35);
  }
  function point(mine) {
    state = 'point'; mine ? a++ : b++; best = Math.max(best, rally); if (mine) score += 100 * (level + 1) + rally * 20; hud(); shake = .3;
    burst(ball.position, mine ? 0x22e4ff : foe.c, 50, 14);
    if (mine) [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .22, .16, 'square', i * .09)); else [392, 330, 262].forEach((f, i) => tone(f, f * .9, .3, .14, 'sawtooth', i * .14));
    cheer(mine); later(0, () => {}); setTimeout(() => pop(mine ? (fire ? 'BURNED!' : 'POINT!') : 'MISSED'), 250); link.send({ t: 'buzz', ms: mine ? [60, 60, 60] : 200 });
    server = Math.floor((a + b) / 2) % 2;
    if (b >= WIN) return end(false);
    if (a >= WIN) { score += 500 * (level + 1); hud(); if (level === FOES.length - 1) return end(true); return later(1600, () => { pop(foe.n + ' BEATEN'); cheer(true); later(1500, () => meet(level + 1)); }); }
    later(1500, ready);
  }
  function end(won) { state = 'over'; later(1100, () => pop(won ? 'CHAMPION!' : foe.n + ' WINS')); link.send({ t: 'over', s: score, l: level + 1, n: foe.n, r: best, won }); }
  function meet(l) {
    level = l; foe = FOES[l]; a = b = rally = server = 0; cpu.skin.color.set(foe.c); glow.color.set(foe.c); sun.material.color.set(foe.c).lerp(new THREE.Color(0xff3d8b), .4);
    state = 'intro'; hud(); pop('LEVEL ' + (l + 1) + ': ' + foe.n); link.send({ t: 'say', s: 'Level ' + (l + 1) + ': ' + foe.n }); tone(220, 440, .4, .2, 'sawtooth'); later(1700, ready);
  }
  function swing(d) {
    swingT = now(); swingV = clamp(+d.v || 0, -1, 1); lunge = 1; hiss(1200, .18, .18, .05);
    if (state === 'serve') serve(swingV);
    else if (state === 'toCpu' && !power && rally && now() - hitT < 260 + Math.min(200, link.lat)) drive(); // swing arrived just after the ball did
  }

  const code = Math.random().toString(36).slice(2, 7).toUpperCase();
  const link = new Link(PRE + code, true, {
    ready() {
      const url = location.origin + location.pathname + '?room=' + code, w = Math.min(260, innerHeight * .3);
      $('msg').textContent = 'Scan to grab your paddle. Room ' + code; new QRCode($('qr'), { text: url, width: w, height: w });
    },
    join() { seq = 0; $('lobby').hidden = true; $('hud').hidden = false; if (!score) { fuel = 0; meet(0); } else { rally = 0; ready(); } },
    leave() { turn++; state = 'lobby'; $('lobby').hidden = false; $('hud').hidden = true; },
    move(d) {
      if (!Array.isArray(d) || d[0] <= seq) return; seq = d[0]; posT = now();
      tx = clamp(+d[1] || 0, -1.2, 1.2) * EDGE; ty = clamp(+d[2] || 0, -1, 1); tr = clamp(+d[3] || 0, -1.5, 1.5); tv = clamp(+d[4] || 0, -8, 8) * EDGE;
    },
    data(d) { if (d.t === 'swing') swing(d); if (d.t === 'again' && state === 'over') { const l = level === FOES.length - 1 && a >= WIN ? 0 : level; score = fuel = best = 0; meet(l); } }
  });
  window.SP = () => ({ state, x: me.position.x, tx, cx: cpu.position.x, target: to.x, e: g - t0 - T, gold, a, b, rally, score, level, fuel, lat: link.lat, scale });

  let frames = 0, spent = 0;
  (function frame() {
    requestAnimationFrame(frame);
    const t = now(), dt = Math.min(100, t - prev); prev = t;
    // drop resolution when the screen can't keep up
    if (state !== 'lobby') { frames++; spent += dt; if (frames === 50) { const ms = spent / 50; if (ms > 24 && scale > .45) { scale *= .8; size(); } $('net').textContent = (link.via || '') + ' ' + Math.round(link.lat) + ' ms · ' + Math.round(1000 / ms) + ' fps'; frames = spent = 0; } }
    let rate = window.SPF || 1; if (stop > 0) { stop -= dt; rate = 0; } else if (gold && state === 'toMe' && g - t0 - T > -520) rate *= .6;
    const gd = dt * rate; g += gd;

    // my paddle: last known spot plus the phone's own speed, to cover the network delay
    const ahead = clamp(t - posT + link.lat * .8, 0, 150) / 1000, raw = clamp(tx + tv * ahead * .8, -4.2, 4.2); let gx = raw, gy = 1.3 + ty * .9;
    const e = g - t0 - T, near = Math.abs(raw - to.x) < REACH;
    if (state === 'toMe' && e > -200 && near) { if (nearT < 0 || e < 0) off = to.x - raw; nearT = g; const k = clamp((e + 200) / 200, 0, 1) * .8; gx = lerp(raw, to.x, k); gy = lerp(gy, to.y, k); }
    me.position.x += (gx - me.position.x) * ease(dt, 28); me.position.y += (gy - me.position.y) * ease(dt, 45);

    // the opponent runs to where it thinks the ball will land; curve and speed can beat it
    const cu = (g - t0) / T, home = -me.position.x * .12;
    let want = cpu.position.x, v = 0;
    if (state === 'toCpu') { if (g > seeT) { want = to.x + bend * (1 - cu) * 1.2; v = foe.v; } } else if (state !== 'point') { want = home; v = foe.v * .75; }
    cpu.position.x += clamp(want - cpu.position.x, -v * gd / 1000, v * gd / 1000);

    if (state === 'toMe' || state === 'toCpu') {
      const u = cu, k = .67, dir = state === 'toMe' ? 1 : -1, p = ball.position; p.x = across(u);
      if (u < k) { const q = u / k; p.z = lerp(from.z, dir * 3.5, q); p.y = lerp(from.y, .28, q) + Math.sin(Math.PI * q) * high; }
      else { const q = (u - k) / (1 - k); p.z = lerp(dir * 3.5, dir * 7, q); p.y = lerp(.28, to.y, q) + Math.sin(Math.PI * Math.min(q, 1)) * high * .35; }
      if (!bounced && u >= k) { bounced = true; tone(950, 420, .07, .35); burst(p, 0xffffff, 6, 4); }
      if (state === 'toCpu' && u >= 1) { const d = Math.abs(cpu.position.x - to.x); if (d < 1.25 && Math.random() > foe.err * (power ? 2 : 1)) reply(d); else { swat = 1; point(true); } }
      else if (state === 'toMe' && e >= 0) { if (g - nearT < 250) hit(); else if (e > 180 + Math.min(250, link.lat)) point(false); }
    } else if (state === 'serve') ball.position.set(me.position.x, me.position.y + .2, 6.7);
    else if (state === 'point') { ball.position.y = Math.max(-3, ball.position.y - dt * .006); ball.position.z += Math.sign(ball.position.z) * dt * .006; }
    else if (state === 'intro') ball.position.set(0, 1.4 + Math.sin(t / 200) * .2, 0);

    // dressing
    const play = state === 'toMe' || state === 'toCpu';
    ball.material.color.set(fire ? 0xff5a1f : gold ? 0xffc21a : 0xffffff); ball.scale.setScalar(gold || fire ? 1.35 : 1);
    mark.visible = state === 'toMe'; if (mark.visible) { mark.position.set(to.x, .03, 6.2); mark.scale.setScalar(1 + Math.max(0, -e) / 1100); mark.material.color.set(near ? 0x5dff8f : gold ? 0xffc21a : 0xffffff); }
    for (let i = trail.length - 1; i >= 0; i--) { trail[i].position.lerp(i ? trail[i - 1].position : ball.position, ease(dt, 13)); trail[i].visible = play; trail[i].material.color.set(fire ? 0xff3b10 : power ? 0x22e4ff : 0xffa21f); }
    shade.position.set(ball.position.x, .02, clamp(ball.position.z, -6.9, 6.9)); shade.visible = play || state === 'serve'; shadeMe.position.set(me.position.x, .02, 6.5);
    swat = Math.max(0, swat - dt / 280); cpu.position.z = -7.3 + Math.sin(swat * Math.PI) * .9; cpu.rotation.set(Math.sin(swat * Math.PI) * .6, 0, clamp((want - cpu.position.x) * -.25, -.35, .35)); cpu.position.y = 1.3 + Math.sin(t / 260) * .06;
    const mad = b < a ? .45 : state === 'point' ? -.3 : .1;
    face.forEach(f => { f.p.position.x = clamp((ball.position.x - cpu.position.x) * .05, -.11, .11); f.p.position.y = clamp((ball.position.y - 1.5) * .05, -.1, .1); f.w.rotation.z = f.s * mad; });
    lunge = Math.max(0, lunge - dt / 260); const q = Math.sin(lunge * Math.PI);
    me.position.z = 7.2 - q * 1.1; me.rotation.set(-q * .8, clamp(-tv * .02, -.4, .4), -tr * .9 - me.position.x * .05);
    const s = gd / 1000;
    for (let i = 0; i < N; i++) { const w = sv[i]; if (w[3] <= 0) continue; w[3] -= s * 1.8; w[1] -= s * 14; if (w[3] <= 0) sp[i * 3 + 1] = -99; else { sp[i * 3] += w[0] * s; sp[i * 3 + 1] += w[1] * s; sp[i * 3 + 2] += w[2] * s; } }
    sg.attributes.position.needsUpdate = true;
    crowd.position.y = Math.sin(t / (play ? 180 : 500)) * .08; shake *= Math.exp(-dt / 130);
    const idle = state === 'lobby' ? Math.sin(t / 3000) * 5 : 0;
    cam.position.set(idle + me.position.x * .2 + (Math.random() - .5) * shake, 5.6 + (Math.random() - .5) * shake, 14.5 - clamp(rally, 0, 12) * .06); cam.lookAt(me.position.x * .08, .3, -1);
    R.render(S, cam);
  })();
}
if (location.search.includes('cricket')) window.SwingKit = { Link, $, clamp, now, room }; else room ? phone() : tv();
})();
