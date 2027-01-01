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
  route(name, send) { this.routes.push({ name, send }); return this.routes.length - 1; }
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
    if (m.k === 'ping') { this.best = i; this.out({ k: 'pong', s: m.s }); }
    if (m.k === 'pong') { const l = (now() - m.s) / 2; this.lat = this.lat ? this.lat * .7 + l * .3 : l; this.via = this.routes[i].name; }
    if (m.k === 'd') this.on.data(m.d);
  }
}

// ---------- phone ----------
function phone() {
  $('pad').hidden = false;
  let link, head = 0, elev = 0, roll = 0, h0 = null, e0 = 0, seq = 0, last = 0, drag = null, result, px = 0, py = 0;
  const D = Math.PI / 180, say = t => $('ps').textContent = t;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function orient(e) {
    if (e.alpha == null && e.beta == null) return;
    const a = (e.alpha || 0) * D, b = (e.beta || 0) * D, g = (e.gamma || 0) * D;
    const sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), sg = Math.sin(g), cg = Math.cos(g);
    // where the phone points: its top edge, blended with its back when held upright
    const w = Math.abs(sb), vx = -cb * sa - w * (ca * sg + cg * sa * sb), vy = ca * cb - w * (sa * sg - ca * cg * sb);
    head = Math.atan2(-vx, vy); elev = Math.asin(clamp(sb, -1, 1)); roll = Math.asin(clamp(cb * sg, -1, 1));
    if (h0 == null) centre();
  }
  function centre() { h0 = head; e0 = elev; }
  function motion(e) {
    const a = e.acceleration; if (!a || a.x == null) return;
    const m = Math.hypot(a.x, a.y, a.z);
    if (m > 11 && now() > last) {
      last = now() + 450; link && link.send({ t: 'swing' });
      $('face').classList.add('hit'); setTimeout(() => $('face').classList.remove('hit'), 150);
    }
  }
  function stream() {
    if (!link || !link.peer) return;
    if (drag) { px = drag.x; py = drag.y; }
    else if (h0 != null) {
      const R = 24 * D; let d = -wrap(head - h0);
      if (Math.abs(d) > R * 1.15) { h0 = wrap(h0 - (d - Math.sign(d) * R * 1.15)); d = Math.sign(d) * R * 1.15; } // drag the centre along past the edge
      px = d / R; py = clamp((elev - e0) / (22 * D), -1, 1);
    }
    $('dot').style.transform = 'translate(' + px * 70 + 'px,' + -py * 70 + 'px)';
    link.move([++seq, +px.toFixed(3), +py.toFixed(2), +roll.toFixed(2)]);
  }
  setInterval(stream, 40);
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
        if (d.t === 'over') { result = d; say((d.a > d.b ? 'You won ' : 'You lost ') + d.a + '–' + d.b + '. Longest rally: ' + d.r); $('again').hidden = $('share').hidden = false; }
      }
    });
  };
  // no motion sensor, or arm is tired: drag on the screen instead
  const at = e => ({ x: clamp(e.clientX / innerWidth * 2.6 - 1.3, -1.1, 1.1), y: clamp(1 - e.clientY / innerHeight * 2, -1, 1) });
  let down = null;
  $('pad').addEventListener('pointerdown', e => { if (e.target.tagName !== 'BUTTON') down = [e.clientX, e.clientY]; });
  addEventListener('pointermove', e => { if (down && (drag || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 14)) drag = at(e); });
  addEventListener('pointerup', () => { if (down && !drag) link && link.send({ t: 'swing' }); down = null; if (h0 != null) drag = null; });
  $('cal').onclick = () => { centre(); navigator.vibrate && navigator.vibrate(30); };
  $('again').onclick = () => { link.send({ t: 'again' }); $('again').hidden = $('share').hidden = true; };
  $('share').onclick = async () => {
    const text = (result.a > result.b ? 'I beat the CPU ' : 'The CPU got me ') + result.a + '–' + result.b + ' in Swing Pong, longest rally ' + result.r + '. Tera score? ' + location.origin + location.pathname;
    try { if (navigator.share) return await navigator.share({ text }); } catch (e) { return; }
    try { await navigator.clipboard.writeText(text); say('Copied. Paste it in your group.'); } catch (e) { say(text); }
  };
}

// ---------- TV ----------
function tv() {
  $('lobby').hidden = false;
  const WIN = 7, REACH = 1.7, EDGE = 3.7;
  let ac, noise, state = 'lobby', a = 0, b = 0, rally = 0, best = 0, server = 0, t0 = 0, T = 1700, shake = 0, lunge = 0, prev = now();
  let seq = 0, tx = 0, ty = 0, tr = 0, vel = 0, posT = 0, nearT = -1e9, swingT = -1e9, hitT = -1e9, power = false, miss = false, turn = 0;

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
  box(8, .3, 14, lam(0x1356c8), 0, -.15, 0);
  const white = bas(0xffffff);
  [-3.95, 0, 3.95].forEach(x => box(x ? .1 : .05, .02, 14, white, x, .01, 0));
  [-6.95, 6.95].forEach(z => box(8, .02, .1, white, 0, .01, z));
  box(.14, .3, 14, bas(0x22e4ff), -4.07, -.15, 0); box(.14, .3, 14, bas(0xff3da6), 4.07, -.15, 0);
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
    const g = new THREE.Group(), h = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .14, 28), lam(c)); h.rotation.x = Math.PI / 2; g.add(h);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(.95, .06, 6, 28), white));
    const k = new THREE.Mesh(new THREE.CylinderGeometry(.14, .17, .9, 8), lam(0xe0a868)); k.position.y = -1.3; g.add(k); S.add(g); return g;
  }
  const me = paddle(0xff2f5e), cpu = paddle(0x6a5cff); me.position.set(0, 1.2, 7.2); cpu.position.set(0, 1.2, -7.3);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 12), bas(0xffe04a)); S.add(ball);
  const shade = disc(.3, 0x000000, .35), shadeMe = disc(.8, 0x000000, .25);
  const mark = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 32), bas(0xffffff, .9)); mark.rotation.x = -Math.PI / 2; S.add(mark);
  const trail = [...Array(8)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.24 * (1 - i / 9), 8, 6), bas(0xffa21f, .4 * (1 - i / 8))); S.add(m); return m; });
  const N = 120, sp = new Float32Array(N * 3).fill(-99), sc = new Float32Array(N * 3), sv = [...Array(N)].map(() => [0, 0, 0, 0]), sg = new THREE.BufferGeometry(); let si = 0;
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ size: .2, vertexColors: true })); sparks.frustumCulled = false; S.add(sparks);
  function burst(p, color, n, v) {
    const c = new THREE.Color(color);
    while (n--) { const i = si = (si + 1) % N; sp.set([p.x, p.y, p.z], i * 3); sc.set([c.r, c.g, c.b], i * 3); sv[i] = [(Math.random() - .5) * v, (Math.random() - .2) * v, (Math.random() - .5) * v, 1]; }
    sg.attributes.color.needsUpdate = true;
  }

  // sound
  function tone(f, to, len, vol, type, delay) {
    if (!ac) return; const s = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine';
    o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(to, s + len);
    g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(.001, s + len); o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + len);
  }
  function hiss(freq, len, vol, attack) {
    if (!ac) return; const s = ac.currentTime, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .9;
    g.gain.setValueAtTime(.001, s); g.gain.linearRampToValueAtTime(vol, s + (attack || .003)); g.gain.exponentialRampToValueAtTime(.001, s + len);
    src.connect(f); f.connect(g); g.connect(ac.destination); src.start(s); src.stop(s + len);
  }
  const wake = () => {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; tone(520, 1040, .15, .2, 'triangle'); }
    ac.resume();
  };
  addEventListener('pointerdown', wake); addEventListener('keydown', wake);
  const thock = p => { tone(620 + p * 300, 180, .11, .5, 'triangle'); hiss(2600, .06, .6); };
  const cheer = big => hiss(900, big ? 2 : 1, big ? .45 : .22, .3);

  // rules
  function pop(s) { const e = $('pop'); e.textContent = s; e.className = ''; void e.offsetWidth; e.className = 'go'; }
  function hud() { $('a').textContent = a; $('b').textContent = b; $('rl').textContent = 'RALLY ' + rally; }
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  let from = V(0, 1, 7), mid = V(0, .28, -3), to = V(0, 1, -7), bounced = false;
  function launch(dir, x, ms) {
    from = ball.position.clone(); mid = V(from.x + (x - from.x) * .7, .28, dir * 3.4); to = V(x, 1.2, dir * 7);
    T = ms; t0 = now(); bounced = false; nearT = -1e9; state = dir > 0 ? 'toMe' : 'toCpu';
  }
  const pace = () => Math.max(1150, 1750 - rally * 35);
  function later(ms, f) { const id = ++turn; setTimeout(() => id === turn && f(), ms); }
  function ready() {
    rally = 0; hud(); state = server ? 'cpuServe' : 'serve';
    if (server) { ball.position.set(0, 1.3, -6.8); link.send({ t: 'say', s: 'CPU serves. Move to the ring.' }); later(1300, () => { thock(.3); launch(1, Math.random() * 3 - 1.5, 1900); }); }
    else { link.send({ t: 'say', s: 'Your serve. Swing or tap!' }); pop('SWING TO SERVE'); later(3500, serve); }
  }
  function serve() { turn++; thock(.5); burst(ball.position, 0x22e4ff, 14, 7); miss = false; launch(-1, clamp(tx * .6 + vel * .2, -2.8, 2.8), 1400); lunge = 1; }
  function smash() {
    power = true; shake = .3; pop('SMASH!'); tone(140, 40, .35, .5); burst(ball.position, 0xffd23d, 36, 12); link.send({ t: 'buzz', ms: 90 });
    if (Math.random() < .5) miss = true;
  }
  function hit() {
    rally++; hud(); hitT = now(); lunge = 1; power = false; thock(.4); shake = .08;
    miss = Math.random() < clamp(.2 + rally * .03, 0, .6);
    burst(ball.position, 0x22e4ff, 14, 7);
    launch(-1, clamp(vel * .35 + Math.random() * 3 - 1.5, -3.2, 3.2), pace() - 250);
    if (now() - swingT < 550) { T = 850; smash(); }
    else { link.send({ t: 'buzz', ms: 30 }); if (rally % 5 === 0) { pop('RALLY ' + rally); cheer(false); } }
  }
  function point(mine) {
    state = 'point'; mine ? a++ : b++; best = Math.max(best, rally); hud(); shake = .35;
    burst(ball.position, mine ? 0x22e4ff : 0xff3da6, 50, 14);
    if (mine) [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .22, .16, 'square', i * .09)); else [392, 330, 262].forEach((f, i) => tone(f, f * .9, .3, .14, 'sawtooth', i * .14));
    cheer(mine); pop(mine ? 'POINT!' : 'MISSED'); link.send({ t: 'buzz', ms: mine ? [60, 60, 60] : 200 });
    if (a >= WIN || b >= WIN) { state = 'over'; later(900, () => pop(a > b ? 'YOU WIN' : 'CPU WINS')); link.send({ t: 'over', a, b, r: best }); return; }
    server = Math.floor((a + b) / 2) % 2; later(1500, ready);
  }
  function swing() {
    swingT = now(); lunge = 1; hiss(1200, .18, .18, .05);
    if (state === 'serve') serve();
    else if (state === 'toCpu' && !power && rally && now() - hitT < 450) smash();
  }
  function fresh() { a = b = rally = best = server = 0; hud(); ready(); }

  const code = Math.random().toString(36).slice(2, 7).toUpperCase();
  const link = new Link(PRE + code, true, {
    ready() {
      const url = location.origin + location.pathname + '?room=' + code, w = Math.min(260, innerHeight * .3);
      $('msg').textContent = 'Scan to grab your paddle. Room ' + code; new QRCode($('qr'), { text: url, width: w, height: w });
    },
    join() { seq = 0; $('lobby').hidden = true; $('hud').hidden = false; fresh(); },
    leave() { turn++; state = 'lobby'; $('lobby').hidden = false; $('hud').hidden = true; },
    move(d) {
      if (!Array.isArray(d) || d[0] <= seq) return; seq = d[0];
      const x = clamp(+d[1] || 0, -1.2, 1.2) * EDGE, t = now(), dt = clamp((t - posT) / 1000, .02, .2); posT = t;
      vel = vel * .6 + clamp((x - tx) / dt, -20, 20) * .4; tx = x; ty = clamp(+d[2] || 0, -1, 1); tr = clamp(+d[3] || 0, -1.5, 1.5);
    },
    data(d) { if (d.t === 'swing') swing(); if (d.t === 'again' && state === 'over') fresh(); }
  });
  window.SP = () => ({ state, x: me.position.x, tx, target: to.x, a, b, rally, lat: link.lat, via: link.via, scale });

  const lerp = THREE.MathUtils.lerp, ease = (dt, tau) => 1 - Math.exp(-dt / tau);
  let frames = 0, spent = 0;
  (function frame() {
    requestAnimationFrame(frame);
    const t = now(), dt = Math.min(100, t - prev); prev = t;
    // drop resolution when the screen can't keep up
    if (state !== 'lobby') { frames++; spent += dt; if (frames === 50) { const ms = spent / 50; if (ms > 24 && scale > .45) { scale *= .8; size(); } $('net').textContent = (link.via || '') + ' ' + Math.round(link.lat) + ' ms · ' + Math.round(1000 / ms) + ' fps'; frames = spent = 0; } }
    if (t - posT > 200) vel *= .9;

    // my paddle: follow the phone, lead it by the network delay, and get pulled onto a ball that is in reach
    let gx = clamp(tx + vel * clamp(link.lat, 0, 120) / 1000 * .6, -4.3, 4.3), gy = 1.3 + ty * .9;
    const e = t - t0 - T, near = Math.abs(gx - to.x) < REACH;
    if (state === 'toMe' && e > -260 && near) { nearT = t; gx = lerp(gx, to.x, .75); gy = lerp(gy, to.y, .8); }
    me.position.x += (gx - me.position.x) * ease(dt, 45); me.position.y += (gy - me.position.y) * ease(dt, 60);

    if (state === 'toMe' || state === 'toCpu') {
      const u = (t - t0) / T, k = .66;
      if (u < k) { const v = u / k; ball.position.lerpVectors(from, mid, v); ball.position.y = lerp(from.y, mid.y, v) + Math.sin(Math.PI * v) * 1.6; }
      else { const v = (u - k) / (1 - k); ball.position.lerpVectors(mid, to, v); ball.position.y = lerp(mid.y, to.y, v) + Math.sin(Math.PI * Math.min(v, 1)) * .5; }
      if (!bounced && u >= k) { bounced = true; tone(950, 420, .07, .35); burst(mid, 0xffffff, 6, 4); }
      if (state === 'toCpu' && u >= 1) {
        if (miss) point(true); else { thock(.3); burst(ball.position, 0xff3da6, 10, 7); const w = Math.min(3, 1.6 + rally * .12); launch(1, Math.random() * 2 * w - w, pace()); }
      } else if (state === 'toMe' && e >= 0) { if (t - nearT < 300) hit(); else if (e > 200 + Math.min(300, link.lat)) point(false); }
    } else if (state === 'serve') ball.position.set(me.position.x, me.position.y + .2, 6.7);

    // dressing
    const play = state === 'toMe' || state === 'toCpu';
    mark.visible = state === 'toMe'; if (mark.visible) { mark.position.set(to.x, .03, 6.2); mark.scale.setScalar(1 + Math.max(0, -e) / 1400); mark.material.color.set(near ? 0x5dff8f : 0xffffff); }
    for (let i = trail.length - 1; i >= 0; i--) { trail[i].position.lerp(i ? trail[i - 1].position : ball.position, ease(dt, 14)); trail[i].visible = play; }
    shade.position.set(ball.position.x, .02, clamp(ball.position.z, -6.9, 6.9)); shade.visible = state !== 'lobby'; shadeMe.position.set(me.position.x, .02, 6.5);
    cpu.position.x += ((state === 'toCpu' ? to.x + (miss ? (to.x > 0 ? -2.2 : 2.2) : 0) : 0) - cpu.position.x) * ease(dt, 170);
    lunge = Math.max(0, lunge - dt / 260); const q = Math.sin(lunge * Math.PI);
    me.position.z = 7.2 - q * .9; me.rotation.set(-q * .7, clamp(-vel * .03, -.5, .5), -tr * .8 - me.position.x * .06);
    const s = dt / 1000;
    for (let i = 0; i < N; i++) { const v = sv[i]; if (v[3] <= 0) continue; v[3] -= s * 1.8; v[1] -= s * 14; if (v[3] <= 0) sp[i * 3 + 1] = -99; else { sp[i * 3] += v[0] * s; sp[i * 3 + 1] += v[1] * s; sp[i * 3 + 2] += v[2] * s; } }
    sg.attributes.position.needsUpdate = true;
    crowd.position.y = Math.sin(t / (play ? 180 : 500)) * .08; shake *= Math.exp(-dt / 130);
    const idle = state === 'lobby' ? Math.sin(t / 3000) * 5 : 0;
    cam.position.set(idle + me.position.x * .18 + (Math.random() - .5) * shake, 5.8 + (Math.random() - .5) * shake, 14.5); cam.lookAt(me.position.x * .08, .2, -1);
    R.render(S, cam);
  })();
}
room ? phone() : tv();
})();
