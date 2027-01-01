// Swing Cricket: the TV runs the match, the phone is the bat. Uses the connection code from game4.js.
(() => {
const K = window.SwingKit; if (!K) return;
const { Link, $, clamp, now, room } = K, PRE = 'fienx-swingcricket-';
document.title = 'Swing Cricket';

// ---------- phone ----------
function phone() {
  $('pad').hidden = false; $('pad').querySelector('h1').textContent = 'BAT'; $('join').textContent = 'Grab the bat'; $('cal').textContent = 'Point at the TV, then tap'; $('again').textContent = 'Play again';
  const D = Math.PI / 180, say = t => $('ps').textContent = t; say('You need some space. Hold on tight.');
  let link, head = null, raw = null, d = null, w = [0, 0, 0], n = [0, 0, 1], oT = 0, seq = 0, sent = 0, peak = null, began = 0, rest = 0, result, H = null;
  const turn = v => { const s = Math.sin(H), c = Math.cos(H); return [v[0] * c + v[1] * s, v[2], v[0] * s - v[1] * c]; }; // phone's world to TV space: right, up, away from the TV
  const len = v => Math.hypot(v[0], v[1], v[2]);
  function orient(e) {
    if (e.alpha == null && e.beta == null) return;
    const a = (e.alpha || 0) * D, b = (e.beta || 0) * D, g = (e.gamma || 0) * D;
    const sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), sg = Math.sin(g), cg = Math.cos(g);
    const Y = [-cb * sa, ca * cb, sb], Z = [ca * sg + cg * sa * sb, sa * sg - ca * cg * sb, cb * cg], k = Math.abs(sb);
    head = Math.atan2(-(Y[0] - k * Z[0]), Y[1] - k * Z[1]);
    if (H == null) H = head;
    const nd = turn(Y), t = now(), dt = clamp((t - oT) / 1000, .004, .1);
    if (d && t - oT < 150) { const q = 1 - Math.exp(-dt / .02); for (let i = 0; i < 3; i++) w[i] += ((nd[i] - d[i]) / dt - w[i]) * q; } else w = [0, 0, 0];
    d = nd; n = turn(Z); oT = t; detect(t); stream(t);
  }
  // a swing is reported at its fastest point, and only when the bat is not being drawn back
  function detect(t) {
    const p = len(w), back = w[2] > .25 * p;
    if (peak) { if (p > peak.p) peak = { p, v: w.slice(), t }; if (p < peak.p * .82 || t - began > 120) { if (peak.v[2] <= .25 * peak.p) send(peak, t); peak = null; } }
    else if (p > 6.5 && !back && t > rest) { peak = { p, v: w.slice(), t }; began = t; }
  }
  function send(s, t) {
    rest = t + 550; link && link.send({ t: 'swing', v: s.v.map(x => +(x / s.p).toFixed(2)), p: +s.p.toFixed(1), ago: Math.round(t - s.t) });
    $('face').classList.add('hit'); setTimeout(() => $('face').classList.remove('hit'), 200);
  }
  function stream(t) {
    if (!link || !link.peer || !d || t - sent < (link.routes[link.best] && link.routes[link.best].name === 'direct' ? 15 : 30)) return;
    sent = t; $('dot').style.transform = 'translate(' + d[0] * 70 + 'px,' + -d[1] * 70 + 'px)';
    link.move([++seq, ...[...d, ...n, ...w].map(x => +x.toFixed(2))]);
  }
  const talk = s => { try { const u = new SpeechSynthesisUtterance(s); u.lang = 'en-IN'; u.rate = 1.1; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} };
  $('join').onclick = async () => {
    talk(' ');
    try {
      if (window.DeviceMotionEvent && DeviceMotionEvent.requestPermission) await DeviceMotionEvent.requestPermission();
      if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission();
    } catch (e) {}
    removeEventListener('deviceorientation', orient); addEventListener('deviceorientation', orient);
    navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {});
    $('join').hidden = true; say('Connecting…');
    const off = t => { say(t); $('join').hidden = false; $('face').hidden = $('cal').hidden = true; };
    link = new Link(PRE + room, false, {
      join() { H = null; say('Point the phone at the TV and tap the button. Then hold it like a bat.'); $('face').hidden = $('cal').hidden = false; },
      leave() { off('Lost the TV. Tap to reconnect.'); },
      fail(c) { off('Could not reach the TV. Refresh the TV page and scan again. (Relays reached: ' + c + ')'); },
      move() {},
      data(m) {
        if (m.t === 'buzz' && navigator.vibrate) navigator.vibrate(m.ms);
        if (m.t === 'say') say(m.s);
        if (m.t === 'call') talk(m.s);
        if (m.t === 'over') {
          result = m; let top = 0; try { top = +localStorage.getItem('sc_top') || 0; if (m.s > top) localStorage.setItem('sc_top', m.s); } catch (e) {}
          say((m.won ? 'You beat every team! ' : 'Lost to ' + m.n + '. ') + m.s + ' runs, ' + m.x + ' sixes' + (m.s > top ? '. New best!' : '. Best ' + top)); $('again').hidden = $('share').hidden = false;
        }
      }
    });
  };
  // no motion sensor: tap to hit straight, or flick in the direction of the shot
  let down = null;
  $('pad').addEventListener('pointerdown', e => { if (e.target.tagName !== 'BUTTON') down = [e.clientX, e.clientY]; });
  addEventListener('pointerup', e => {
    if (!down) return; const x = (e.clientX - down[0]) / 120, y = (down[1] - e.clientY) / 160, v = [x, clamp(y * .7, -.3, .7), -1], l = len(v); down = null;
    send({ p: 15, v: v.map(c => c / l * 15), t: now() }, now());
  });
  $('cal').onclick = () => { if (head != null) H = head; say('Good. Now hold it like a bat.'); navigator.vibrate && navigator.vibrate(30); };
  $('again').onclick = () => { link.send({ t: 'again' }); $('again').hidden = $('share').hidden = true; };
  $('share').onclick = async () => {
    const r = result, text = (r.won ? 'I beat all 5 teams in Swing Cricket' : 'I reached ' + r.n + ' (match ' + r.l + ' of 5) in Swing Cricket') + ': ' + r.s + ' runs, ' + r.x + ' sixes. Tera score? ' + location.origin + location.pathname + '?cricket';
    try { if (navigator.share) return await navigator.share({ text }); } catch (e) { return; }
    try { await navigator.clipboard.writeText(text); say('Copied. Paste it in your group.'); } catch (e) { say(text); }
  };
}

// ---------- TV ----------
// T: ball time in ms, win: how forgiving the timing is, mix: which balls they bowl
const TEAMS = [
  { n: 'GALLY XI', c: 0x35c98a, need: 14, T: 1300, win: 1.3, mix: ['pace', 'pace', 'slow'] },
  { n: 'SCHOOL XI', c: 0x3f9bff, need: 20, T: 1180, win: 1.2, mix: ['pace', 'pace', 'swing', 'spin'] },
  { n: 'CLUB XI', c: 0xb46bff, need: 27, T: 1080, win: 1.1, mix: ['pace', 'swing', 'spin', 'spin', 'bouncer'] },
  { n: 'STATE XI', c: 0xff8a3d, need: 34, T: 960, win: 1.02, mix: ['pace', 'swing', 'spin', 'yorker', 'bouncer', 'slow'] },
  { n: 'LEGENDS', c: 0xff2f5e, need: 42, T: 860, win: .95, mix: ['pace', 'swing', 'spin', 'yorker', 'yorker', 'bouncer', 'slow'] }
];
const BALLS = { // k: time factor, zb: where it pitches, y: height at the bat, cut: movement off the pitch, sw: movement in the air
  pace: { k: 1, zb: -6.5, y: .75, cut: .15, sw: 0 }, swing: { k: 1.02, zb: -5.5, y: .65, cut: .1, sw: .9 }, spin: { k: 1.4, zb: -5, y: .6, cut: .8, sw: .2 },
  slow: { k: 1.45, zb: -6, y: .7, cut: .1, sw: 0 }, yorker: { k: .95, zb: -2, y: .28, cut: 0, sw: .2 }, bouncer: { k: .95, zb: -10, y: 1.5, cut: .1, sw: 0 }
};
const HIT_Z = -1.2, STUMP_Z = 1.6, FROM_Z = -18, ROPE = 56, MID_Z = -10, TOTAL = 12, WKTS = 3;
function tv() {
  $('lobby').hidden = false; $('lobby').querySelector('h1').textContent = 'SWING CRICKET';
  $('lobby').querySelectorAll('p')[1].textContent = 'Hold your phone like a bat. Swing when the ring turns green. Swing up to loft it.';
  let ac, noise, hum, state = 'lobby', team = TEAMS[0], level = 0, runs = 0, wk = 0, bowled = 0, log = [], total = 0, sixes = 0, id = 0, prev = now();
  let g = 0, t0 = 0, T = 1200, ball = null, sw = null, stop = 0, shake = 0, seq = 0, posT = 0, past = [], run0 = 0, hitG = 0, caughtBy = null, slowmo = 1, bailsOff = 0;
  const dir = new THREE.Vector3(.15, -.97, .2), face = new THREE.Vector3(0, .2, -1), spd = new THREE.Vector3();

  // scene
  const S = new THREE.Scene(); S.fog = new THREE.Fog(0x8fc7ff, 70, 190);
  const cam = new THREE.PerspectiveCamera(50, 1, .1, 260);
  let R; try { R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { R = { domElement: document.createElement('canvas'), setClearColor() {}, setPixelRatio() {}, setSize() {}, render() {} }; }
  R.domElement.className = 'gl'; R.setClearColor(0x8fc7ff); document.body.prepend(R.domElement);
  let scale = Math.min(devicePixelRatio || 1, (/Android|TV|Tizen|Web0S/i.test(navigator.userAgent) ? 1280 : 1920) / innerWidth);
  const size = () => { R.setPixelRatio(scale); R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
  addEventListener('resize', size); size();
  const V = (x, y, z) => new THREE.Vector3(x, y, z), lam = c => new THREE.MeshLambertMaterial({ color: c }), bas = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o == null ? 1 : o });
  const put = (geo, mat, x, y, z, to) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); (to || S).add(m); return m; };
  const flat = (geo, mat, x, y, z) => { const m = put(geo, mat, x, y, z); m.rotation.x = -Math.PI / 2; return m; };
  const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return new THREE.CanvasTexture(c); };
  S.add(new THREE.HemisphereLight(0xffffff, 0x6f8f5f, .8)); const sun = new THREE.DirectionalLight(0xffffff, .5); sun.position.set(-20, 40, 20); S.add(sun);
  const grass = paint(512, 512, c => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#3f9a3c' : '#48a844'; c.fillRect(0, i * 32, 512, 32); } });
  flat(new THREE.CircleGeometry(90, 48), new THREE.MeshLambertMaterial({ map: grass }), 0, 0, MID_Z);
  const rope = put(new THREE.TorusGeometry(ROPE, .22, 6, 80), bas(0xffffff), 0, .2, MID_Z); rope.rotation.x = Math.PI / 2;
  flat(new THREE.PlaneGeometry(3.4, 23), lam(0xd8b878), 0, .015, -8.5);
  [[HIT_Z, 3], [STUMP_Z - .05, 2.6], [-17.3, 3], [-18.6, 2.6]].forEach(l => flat(new THREE.PlaneGeometry(l[1], .07), bas(0xffffff), 0, .03, l[0]));
  const crowdTex = paint(1024, 128, c => { c.fillStyle = '#26304f'; c.fillRect(0, 0, 1024, 128); const k = ['#ff5a5f', '#ffd23d', '#3f9bff', '#ffffff', '#ff9a3d', '#35c98a', '#c98a5a']; for (let i = 0; i < 5200; i++) { c.fillStyle = k[i % 7]; c.fillRect(Math.random() * 1024, 4 + Math.floor(Math.random() * 20) * 6, 4, 4); } });
  crowdTex.wrapS = THREE.RepeatWrapping; crowdTex.repeat.x = 5;
  const stand = put(new THREE.CylinderGeometry(84, 66, 17, 48, 1, true), new THREE.MeshBasicMaterial({ map: crowdTex, side: THREE.BackSide, fog: false }), 0, 9.5, MID_Z);
  const boards = put(new THREE.CylinderGeometry(65, 65, 1.6, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0x1b2140, side: THREE.BackSide, fog: false }), 0, .8, MID_Z);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = Math.sin(a) * 80, z = MID_Z + Math.cos(a) * 80; put(new THREE.CylinderGeometry(.5, .8, 36, 6), lam(0xb8c4d8), x, 18, z); const l = put(new THREE.PlaneGeometry(11, 6), new THREE.MeshBasicMaterial({ color: 0xfffbe0, side: THREE.DoubleSide, fog: false }), x, 37, z); l.lookAt(0, 5, MID_Z); }
  function wicket(z) { const s = new THREE.Group(), m = lam(0xf3d9a0); [-.11, 0, .11].forEach(x => put(new THREE.CylinderGeometry(.022, .022, .72, 6), m, x, .36, 0, s)); const b = put(new THREE.BoxGeometry(.26, .03, .03), lam(0xffffff), 0, .735, 0, s); s.position.z = z; s.bail = b; S.add(s); return s; }
  const wkt = wicket(STUMP_Z); wicket(-18.5);
  const kit = lam(team.c), skin = lam(0xa8714a), dark = lam(0x222a44);
  function man(x, z) {
    const p = new THREE.Group(); p.legs = [-.13, .13].map(s => { const l = new THREE.Group(); put(new THREE.BoxGeometry(.19, .85, .2), dark, 0, -.42, 0, l); l.position.set(s, .88, 0); p.add(l); return l; });
    put(new THREE.BoxGeometry(.56, .68, .3), kit, 0, 1.2, 0, p); put(new THREE.SphereGeometry(.18, 10, 8), skin, 0, 1.72, 0, p); put(new THREE.CylinderGeometry(.19, .2, .12, 10), kit, 0, 1.83, 0, p);
    p.arms = [-.35, .35].map(s => { const a = new THREE.Group(); put(new THREE.BoxGeometry(.14, .62, .16), skin, 0, -.3, 0, a); a.position.set(s, 1.48, 0); p.add(a); return a; });
    p.position.set(x, 0, z); p.home = V(x, 0, z); p.go = 0; S.add(p); return p;
  }
  const FIELD = [[24, -4], [21, -25], [8, -42], [-9, -40], [-24, -22], [-27, 2], [-34, 28], [30, 30], [-36, -42]], men = FIELD.map(f => man(f[0], f[1])), bowler = man(1, -30), keeper = man(.2, 9);
  const stride = (p, a) => { p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; p.arms[0].rotation.x = -a; if (p !== bowler || state !== 'run') p.arms[1].rotation.x = a; };

  // the bat: local +Y runs down the blade, so it can copy the phone exactly
  const bat = new THREE.Group(), wood = lam(0xe8c78a); put(new THREE.CylinderGeometry(.03, .03, .4, 8), lam(0x2a5cff), 0, .1, 0, bat); put(new THREE.BoxGeometry(.17, .72, .06), wood, 0, .64, 0, bat); put(new THREE.BoxGeometry(.05, .6, .05), wood, 0, .66, -.04, bat); put(new THREE.PlaneGeometry(.13, .2), bas(0xff3d6e), 0, .52, .035, bat);
  [.02, .17].forEach(y => put(new THREE.SphereGeometry(.085, 8, 6), lam(0xffffff), 0, y, 0, bat)); bat.scale.setScalar(1.2); S.add(bat);
  const leather = put(new THREE.SphereGeometry(.13, 14, 10), bas(0xe0202e), 0, -5, 0), shade = flat(new THREE.CircleGeometry(.2, 16), bas(0, .35), 0, .035, 0);
  const trail = [...Array(10)].map((_, i) => put(new THREE.SphereGeometry(.12 * (1 - i / 11), 6, 5), bas(0xffffff, .5 * (1 - i / 10)), 0, -5, 0));
  const spot = flat(new THREE.RingGeometry(.22, .34, 24), bas(0xffe04a, .9), 0, .04, 0), cue = put(new THREE.RingGeometry(.3, .36, 32), bas(0xffffff, .95), 0, 0, 0); spot.visible = cue.visible = false;
  const N = 160, sp = new Float32Array(N * 3).fill(-99), sc = new Float32Array(N * 3), sv = [...Array(N)].map(() => [0, 0, 0, 0]), sg = new THREE.BufferGeometry(); let si = 0;
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ size: .16, vertexColors: true })); sparks.frustumCulled = false; S.add(sparks);
  function burst(p, color, n, v) { const c = new THREE.Color(color); while (n--) { const i = si = (si + 1) % N; sp.set([p.x, p.y, p.z], i * 3); sc.set([c.r, c.g, c.b], i * 3); sv[i] = [(Math.random() - .5) * v, (Math.random() - .2) * v, (Math.random() - .5) * v, 1]; } sg.attributes.color.needsUpdate = true; }

  // sound
  function tone(f, to, len, vol, type, delay) { if (!ac) return; const s = ac.currentTime + (delay || 0), o = ac.createOscillator(), v = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(to, s + len); v.gain.setValueAtTime(vol, s); v.gain.exponentialRampToValueAtTime(.001, s + len); o.connect(v); v.connect(ac.destination); o.start(s); o.stop(s + len); }
  function hiss(freq, len, vol, attack) { if (!ac) return; const s = ac.currentTime, src = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); src.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .8; v.gain.setValueAtTime(.001, s); v.gain.linearRampToValueAtTime(vol, s + (attack || .003)); v.gain.exponentialRampToValueAtTime(.001, s + len); src.connect(f); f.connect(v); v.connect(ac.destination); src.start(s); src.stop(s + len); }
  const wake = () => {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)(); noise = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(); hum = ac.createGain(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = .6; hum.gain.value = .05; s.connect(f); f.connect(hum); hum.connect(ac.destination); s.start();
    } ac.resume();
  };
  addEventListener('pointerdown', wake); addEventListener('keydown', wake);
  const roar = big => { hiss(800, big ? 3.2 : 1.6, big ? .6 : .3, .25); if (big) [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, .16, .12, 'square', i * .1)); };
  const crack = q => { hiss(2400, .05, .9); tone(320, 110, .1, .7 * q + .2, 'triangle'); tone(1300, 500, .04, .3, 'square'); };

  // match
  const pick = a => a[Math.floor(Math.random() * a.length)], rand = w => (Math.random() * 2 - 1) * w, lerp = THREE.MathUtils.lerp, ease = (dt, tau) => 1 - Math.exp(-dt / tau);
  function pop(s) { const e = $('pop'); e.textContent = s; e.className = ''; void e.offsetWidth; e.className = 'go'; }
  const call = s => link.send({ t: 'call', s }), tell = s => link.send({ t: 'say', s }), buzz = ms => link.send({ t: 'buzz', ms });
  function later(ms, f) { const k = ++id; setTimeout(() => k === id && f(), ms / (window.SPF || 1)); }
  function hud() {
    const h = $('hud').children, need = Math.max(0, team.need - runs); h[0].textContent = 'NEED ' + need + ' OFF ' + (TOTAL - bowled); h[1].textContent = runs; h[2].textContent = log.slice(-6).join('  ') || 'FIRST BALL'; h[3].textContent = wk; h[4].textContent = 'WKTS  ' + team.n;
  }
  function meet(l) {
    level = l; team = TEAMS[l]; runs = wk = bowled = 0; log = []; kit.color.set(team.c); boards.material.color.set(team.c); ball = sw = null; state = 'intro'; reset(); hud();
    pop('MATCH ' + (l + 1) + ': ' + team.n); tell('Chase ' + team.need + ' off ' + TOTAL + ' balls. You have ' + WKTS + ' wickets.'); call('You need ' + team.need + ' runs from ' + TOTAL + ' balls against ' + team.n); later(2800, bowl);
  }
  function reset() { men.concat(keeper).forEach(p => { p.position.copy(p.home); p.lookAt(0, 0, 0); stride(p, 0); }); wkt.bail.position.set(0, .735, 0); wkt.rotation.x = 0; bailsOff = 0; leather.position.set(0, -5, 0); spot.visible = cue.visible = false; caughtBy = null; }
  function bowl() {
    reset(); hud(); state = 'run'; run0 = g; sw = null; past = [];
    const kind = pick(team.mix), b = BALLS[kind], side = Math.random() < .5 ? -1 : 1, x = rand(.42), cut = b.cut * (Math.random() < .5 ? -1 : 1) * (.5 + Math.random() * .5);
    T = team.T * b.k; ball = { kind, x0: side * .7, xb: x - cut, x, y: b.y + rand(.08), zb: b.zb + rand(.8), sw: b.sw * (Math.random() < .5 ? -1 : 1), live: false }; bowler.side = side;
  }
  function release() { state = 'ball'; t0 = g; spot.position.set(ball.xb, .04, ball.zb); hiss(1500, .1, .15); }
  function place(t) { // the delivery's path, t in ms since release
    const u = t / T, z = lerp(FROM_Z, HIT_Z, u), ub = (ball.zb - FROM_Z) / (HIT_Z - FROM_Z), p = leather.position;
    if (u < ub) { const q = u / ub; p.set(lerp(ball.x0, ball.xb, q) + ball.sw * Math.sin(Math.PI * q), lerp(2.15, .13, q * q * .6 + q * .4) + Math.sin(Math.PI * q) * .15, z); }
    else { if (!ball.live) { ball.live = true; tone(260, 120, .07, .35); burst(V(ball.xb, .1, ball.zb), 0xe8c78a, 12, 3); } const q = (u - ub) / (1 - ub); p.set(lerp(ball.xb, ball.x, q), q < 1 ? lerp(.13, ball.y, q) + Math.sin(Math.PI * q) * .12 : Math.max(.13, ball.y + (q - 1) * ball.y * .2), z); }
  }
  function when(real) { let b = past[0]; for (const p of past) { if (p[0] > real) break; b = p; } return b ? b[1] + Math.min(60, real - b[0]) * .5 : g; } // game time at a given real time
  function swing(d) {
    if (state !== 'ball' || sw || !Array.isArray(d.v)) { if (state !== 'field') hiss(900, .2, .2, .06); return; }
    const err = when(now() - clamp(link.lat, 0, 400) - clamp(+d.ago || 0, 0, 200)) - t0 - T; if (err < -650) return;
    hiss(900, .2, .3, .06); sw = { err, v: d.v.map(x => clamp(+x || 0, -1, 1)), p: clamp(+d.p || 0, 0, 30) };
  }
  const grade = e => { e = Math.abs(e) / team.win; return e < 70 ? 1 : e < 140 ? .86 : e < 200 ? .6 : e < 250 ? .2 : 0; };
  function contact(q) {
    const p = leather.position, early = sw.err < 0, vx = sw.v[0], lean = clamp(vx * 4, -1, 1) || 1;
    hitG = g; stop = q === 1 ? 110 : 45; shake = q * .12; state = 'field'; ball.hit = true; ball.bounced = false; ball.edge = q < .3; spot.visible = cue.visible = false; slowmo = 1; crack(q); burst(p, q === 1 ? 0xffe04a : 0xffffff, q === 1 ? 40 : 14, q === 1 ? 9 : 5); buzz(q === 1 ? 110 : 50);
    let az, el, v;
    if (ball.edge) { az = Math.PI + rand(.6); el = .12 + Math.random() * .3; v = 17 + Math.random() * 6; }
    else {
      az = clamp(Math.atan2(vx, Math.max(.35, -sw.v[2])) + (early ? 1 : -1) * lean * Math.min(.6, Math.abs(sw.err) / 330) + rand(.08), -1.9, 1.9);
      const pow = clamp((sw.p - 6.5) / 14, 0, 1), loft = sw.v[1]; el = clamp((loft < .08 ? .03 + Math.random() * .04 : .14 + loft * .7) + (1 - q) * .45 * Math.random(), .03, .85); v = lerp(13, 34, pow) * (q === 1 ? 1 : q + rand(.05));
    }
    ball.v = V(Math.sin(az) * Math.cos(el) * v, Math.sin(el) * v, -Math.cos(az) * Math.cos(el) * v); leather.position.z = Math.min(p.z, HIT_Z);
    pop(ball.edge ? 'EDGE!' : q === 1 ? 'PERFECT!' : sw.err < 0 ? 'EARLY' : 'LATE');
    if (ball.edge && Math.random() < .4) { ball.v.set(rand(.5), 3, 13); later(700, () => out('CAUGHT BEHIND')); state = 'nick'; }
  }
  function score(r, text) {
    state = 'dead'; bowled++; runs += r; total += r; log.push(r || '•'); if (r === 6) sixes++; hud();
    if (r === 6) { roar(true); pop('SIX!'); buzz([80, 50, 80, 50, 160]); burst(V(leather.position.x, 3, leather.position.z), 0xffd23d, 60, 16); call(pick(['That is huge! Six!', 'Out of the ground! Six runs!', 'Six! What a hit!', 'Into the crowd!'])); }
    else if (r === 4) { roar(true); pop('FOUR!'); buzz([60, 40, 60]); call(pick(['Four! Races away!', 'Cracking shot, four runs!', 'Through the gap for four!'])); }
    else { pop(text || (r ? r + (r > 1 ? ' RUNS' : ' RUN') : 'NO RUN')); if (r) { roar(false); call(pick(r > 1 ? ['Good running, ' + r + ' runs', r + ' more'] : ['Quick single', 'Just the one'])); } }
    next();
  }
  function out(how) { state = 'dead'; bowled++; wk++; log.push('W'); hud(); pop(how + '!'); tone(300, 70, .7, .3, 'sawtooth'); hiss(400, 1.4, .35, .2); buzz(450); call(how === 'BOWLED' ? pick(['Bowled him! Stumps everywhere!', 'Clean bowled!']) : pick(['Up in the air, and taken!', 'Gone! Caught!'])); next(); }
  function next() {
    if (runs >= team.need) return later(1900, () => { pop('CHASED IT!'); roar(true); if (level === TEAMS.length - 1) return end(true); call('You have won the match!'); later(2600, () => meet(level + 1)); });
    if (wk >= WKTS || bowled >= TOTAL) return later(1900, () => end(false));
    later(state === 'dead' ? 2100 : 1200, () => { const left = team.need - runs; if (bowled === 6 || (TOTAL - bowled <= 3)) call(left + ' needed from ' + (TOTAL - bowled)); bowl(); });
  }
  function end(won) { state = 'over'; pop(won ? 'CHAMPIONS!' : team.n + ' WIN'); link.send({ t: 'over', s: total, x: sixes, l: level + 1, n: team.n, won }); call(won ? 'You have beaten them all. Unbelievable!' : 'And that is the match. ' + team.n + ' win.'); }

  const code = Math.random().toString(36).slice(2, 7).toUpperCase();
  const link = new Link(PRE + code, true, {
    ready() { const url = location.origin + location.pathname + '?cricket&room=' + code, w = Math.min(260, innerHeight * .3); $('msg').textContent = 'Scan to grab your bat. Room ' + code; new QRCode($('qr'), { text: url, width: w, height: w }); },
    join() { seq = 0; $('lobby').hidden = true; $('hud').hidden = false; if (bowled || level) { state = 'dead'; later(2500, bowl); } else meet(0); },
    leave() { id++; state = 'lobby'; $('lobby').hidden = false; $('hud').hidden = true; },
    move(m) { if (!Array.isArray(m) || m.length < 10 || m[0] <= seq) return; const f = m.map(x => clamp(+x || 0, -1e9, 1e9)); seq = f[0]; posT = now(); dir.set(f[1], f[2], f[3]); face.set(f[4], f[5], f[6]); spd.set(clamp(f[7], -30, 30), clamp(f[8], -30, 30), clamp(f[9], -30, 30)); },
    data(d) { if (d.t === 'swing') swing(d); if (d.t === 'again' && state === 'over') { const l = runs >= team.need ? 0 : level; total = sixes = 0; meet(l); } }
  });
  window.SC = () => ({ state, e: g - t0 - T, T, kind: ball && ball.kind, runs, wk, bowled, log: log.join(''), level, lat: link.lat, last: sw && Math.round(sw.err), by: bat.getWorldDirection(V(0, 0, 0)).toArray() });

  // fielding: the two nearest men chase, anyone in range can catch or stop it
  function field(s) {
    const p = leather.position, v = ball.v, t = (g - hitG) / 1000; if (!v) return;
    v.y -= 9.8 * s; const drag = Math.exp(-.16 * s); v.x *= drag; v.z *= drag; p.addScaledVector(v, s);
    if (p.y < .13) { p.y = .13; if (v.y < -1.2) { v.y *= -.45; v.x *= .8; v.z *= .8; tone(180, 90, .05, .15); } else { v.y = 0; const sp2 = Math.hypot(v.x, v.z), k = Math.max(0, sp2 - 3.6 * s) / (sp2 || 1); v.x *= k; v.z *= k; } ball.bounced = true; }
    if (state !== 'field') return;
    if (Math.hypot(p.x, p.z - MID_Z) > ROPE) return score(ball.bounced ? 4 : 6);
    const fly = ball.bounced ? 0 : (v.y + Math.sqrt(Math.max(0, v.y * v.y + 19.6 * p.y))) / 9.8, lead = ball.bounced ? .5 : Math.min(fly, 3), ax = p.x + v.x * lead, az = p.z + v.z * lead;
    men.concat(bowler).map(m => [Math.hypot(m.position.x - ax, m.position.z - az), m]).sort((a, b) => a[0] - b[0]).forEach(([far, m], i) => {
      const near = Math.hypot(m.position.x - p.x, m.position.z - p.z);
      if (i < 2 && t > .25 && far > .3) { const k = Math.min(1, 6.3 * s / far); m.position.x += (ax - m.position.x) * k; m.position.z += (az - m.position.z) * k; m.lookAt(ax, 0, az); stride(m, Math.sin(g / 60) * .9); }
      if (state !== 'field' || near > 1.35 || p.y > 2.5 || t < .2 || m.tried === hitG) return;
      const pace = Math.hypot(v.x, v.z); m.tried = hitG;
      if (!ball.bounced) { if (Math.random() < (m === bowler ? .2 : pace > 25 ? .35 : .85)) { v.set(0, 0, 0); ball.v = null; caughtBy = m; p.set(m.position.x, 1.3, m.position.z); return out('CAUGHT'); } pop('DROPPED!'); v.multiplyScalar(m === bowler ? .8 : .35); ball.bounced = true; }
      else if (Math.random() < (m === bowler ? .75 : pace > 20 ? .5 : .05)) v.multiplyScalar(.85);
      else { ball.v = null; p.y = .5; score(clamp(Math.floor((t + Math.hypot(p.x, p.z + 8) / 30) / 2.15), 0, 3)); }
    });
    if (state === 'field' && t > 9) score(3);
  }

  let frames = 0, spent = 0; const Yb = V(0, 0, 0), Zb = V(0, 0, 0), Xb = V(0, 0, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), look = V(0, 1, -12), hands = V(0, 1, -.7);
  (function frame() {
    requestAnimationFrame(frame);
    const t = now(), dt = Math.min(100, t - prev); prev = t;
    if (state !== 'lobby') { frames++; spent += dt; if (frames === 50) { const ms = spent / 50; if (ms > 24 && scale > .45) { scale *= .8; size(); } $('net').textContent = (link.via || '') + ' ' + Math.round(link.lat) + ' ms · ' + Math.round(1000 / ms) + ' fps'; frames = spent = 0; } }
    // time slows as the ball reaches you, which also hides the delay from the phone
    const e = g - t0 - T; slowmo = state === 'ball' && !sw && e > -70 ? .32 : 1;
    let gd = dt * slowmo * (window.SPF || 1); if (stop > 0) { stop -= dt; gd = 0; } g += gd; past.push([t, g]); if (past.length > 90) past.shift(); const s = gd / 1000;

    if (state === 'run') {
      const u = clamp((g - run0) / 1700, 0, 1); bowler.position.set(-bowler.side * .2 + ball.x0, Math.abs(Math.sin(g / 75)) * .06, lerp(-33, FROM_Z - .6, u)); bowler.rotation.y = 0; stride(bowler, Math.sin(g / 75)); bowler.arms[1].rotation.x = u > .8 ? lerp(0, -Math.PI * 1.9, (u - .8) / .2) : Math.sin(g / 75);
      leather.position.set(bowler.position.x + .35, u > .8 ? 1.5 + Math.sin((u - .8) / .2 * Math.PI) * .6 : 1, bowler.position.z + .2); if (u >= 1) release();
    } else if (state === 'ball') {
      place(g - t0); spot.visible = !ball.live; const q = sw ? grade(sw.err) : 0;
      cue.visible = e < 60; cue.position.set(ball.x, ball.y, HIT_Z); cue.scale.setScalar(1 + clamp(-e / 300, 0, 3)); cue.material.color.set(Math.abs(e) < 140 * team.win ? 0x4dff88 : 0xffffff);
      if (q && e >= 0) contact(q);
      else if (leather.position.z > STUMP_Z - .1) {
        cue.visible = false; const p = leather.position;
        if (Math.abs(p.x) < .24 && p.y < .82) { bailsOff = 1; burst(V(0, .7, STUMP_Z), 0xffe04a, 30, 7); out('BOWLED'); }
        else { if (sw) call(pick(['Swing and a miss!', 'Beaten!'])); score(0, sw ? (sw.err < 0 ? 'TOO EARLY' : 'TOO LATE') : 'LEFT ALONE'); ball.gone = true; }
      }
    } else if (ball && (state === 'field' || state === 'nick' || state === 'dead')) {
      if (ball.v) field(s); else if (!ball.hit && leather.position.z < 9) leather.position.z += 14 * s;
      else if (caughtBy) { caughtBy.arms.forEach(a => a.rotation.x = Math.PI); leather.position.y = 2.1; }
    }
    if (bailsOff) { bailsOff += s; wkt.bail.position.set(.2 * bailsOff, .735 + bailsOff * .5 - bailsOff * bailsOff * .3, bailsOff * 1.2); wkt.rotation.x = Math.min(.5, (bailsOff - 1) * 3); }

    // bat follows the phone, led forward by its own speed to cover the delay
    const ahead = clamp(t - posT + link.lat * .7, 0, 110) / 1000;
    Yb.copy(dir).addScaledVector(spd, ahead * .8).normalize(); Zb.copy(face); Xb.crossVectors(Yb, Zb).normalize(); Zb.crossVectors(Xb, Yb); M.makeBasis(Xb, Yb, Zb); Q.setFromRotationMatrix(M); bat.quaternion.slerp(Q, ease(dt, 26));
    const aim = state === 'ball' ? ball : null; hands.x += ((aim ? ball.x * .9 : 0) - dir.x * .25 - hands.x) * ease(dt, 130); hands.y += ((aim ? .75 + ball.y * .4 : 1.02) - hands.y) * ease(dt, 130);
    bat.position.copy(hands);

    // dressing
    const p = leather.position, chase = ball && ball.hit && (state === 'field' || state === 'dead' || state === 'nick');
    for (let i = trail.length - 1; i >= 0; i--) trail[i].position.lerp(i ? trail[i - 1].position : p, ease(dt, 16));
    shade.position.set(p.x, .035, p.z); shade.visible = p.y > 0 && state !== 'run'; leather.scale.setScalar(chase ? clamp(cam.position.distanceTo(p) / 14, 1, 4) : 1); shade.scale.setScalar(leather.scale.x);
    for (let i = 0; i < N; i++) { const w = sv[i]; if (w[3] <= 0) continue; w[3] -= s * 1.5; w[1] -= s * 9; if (w[3] <= 0) sp[i * 3 + 1] = -99; else { sp[i * 3] += w[0] * s; sp[i * 3 + 1] += w[1] * s; sp[i * 3 + 2] += w[2] * s; } }
    sg.attributes.position.needsUpdate = true; stand.position.y = 9.5 + (state === 'dead' && log[log.length - 1] >= 4 ? Math.abs(Math.sin(t / 90)) * .5 : 0);
    if (hum) hum.gain.value += ((state === 'field' ? .12 : .05) - hum.gain.value) * .05;
    shake *= Math.exp(-dt / 120);
    const behind = chase && p.z > 3, cx = chase ? p.x * .3 : 0, cy = chase ? 5 : 1.95, cz = chase ? (behind ? -12 : clamp(p.z * .35 + 6, -24, 7)) : 4.1;
    cam.position.x += (cx - cam.position.x) * ease(dt, 420); cam.position.y += (cy - cam.position.y) * ease(dt, 420); cam.position.z += (cz - cam.position.z) * ease(dt, chase ? 420 : 260);
    look.lerp(chase ? V(p.x, Math.max(1, p.y * .8), p.z) : V(0, .95, -12), ease(dt, chase ? 110 : 200)); cam.lookAt(look.x + rand(shake), look.y + rand(shake), look.z);
    R.render(S, cam);
  })();
}
room ? phone() : tv();
})();
