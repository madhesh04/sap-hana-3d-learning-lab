/* ============================================================
   MODULE 2: 3D ENGINE
   One renderer is shared by every lab. Each lab builds a Ctx (its own
   objects, tweens and labels) that is fully disposed when the lab changes.
   ============================================================ */
const COL = { app: 0x9a86ff, db: 0x3f7bf0, cpu: 0xf2b04b, mem: 0x2fc3e6, sto: 0x93a6c4, sql: 0xe08af0, net: 0x4fd6a2, sec: 0xff7d6e, base: 0x1a2946, dark: 0x101b30, text: 0xe8eef9, bad: 0xff5d5d };
const ROLE = [['app', 'Application server'], ['db', 'Database server'], ['cpu', 'CPU processing'], ['mem', 'Memory'], ['sto', 'Storage (disk)'], ['sql', 'SQL execution'], ['net', 'Data transfer'], ['sec', 'Security']];
const hex = c => '#' + c.toString(16).padStart(6, '0');
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const HAS3D = typeof THREE !== 'undefined' && !!THREE.Scene;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- 2D canvas renderer: used when WebGL is missing or "light graphics" is on.
   It projects the same scene graph and paints shaded box faces back to front. ---------- */
class SoftRenderer {
  constructor() { this.domElement = document.createElement('canvas'); this.g = this.domElement.getContext('2d'); this.pr = Math.min(devicePixelRatio || 1, 1.5); }
  setSize(w, hh) { this.w = w; this.h = hh; const c = this.domElement; c.width = w * this.pr; c.height = hh * this.pr; c.style.width = w + 'px'; c.style.height = hh + 'px'; }
  setPixelRatio() { }
  dispose() { }
  render(scene, cam) {
    const g = this.g, W = this.w, H = this.h; g.setTransform(this.pr, 0, 0, this.pr, 0, 0); g.clearRect(0, 0, W, H);
    scene.updateMatrixWorld(); cam.updateMatrixWorld();
    const list = [], L = V(.45, .8, .5).normalize(), P = cam.position, v = V(0, 0, 0);
    const proj = p => { v.copy(p).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; };
    const walk = o => { if (!o.visible) return; if (o.isMesh && !o.userData.noSoft && o.material.opacity > .02) list.push(o); o.children.forEach(walk); };
    walk(scene);
    const items = list.map(m => {
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      const b = m.geometry.boundingBox, c = b.getCenter(V(0, 0, 0)).applyMatrix4(m.matrixWorld);
      return { m, b, d: c.distanceTo(P) + (m.userData.floor ? 1000 : 0) - (m.userData.face ? .35 : 0) };
    }).sort((a, b) => b.d - a.d);
    for (const { m, b } of items) {
      const mat = m.material, col = mat.color.clone(); if (mat.emissive) col.add(mat.emissive.clone().multiplyScalar(mat.emissiveIntensity * .6));
      g.globalAlpha = Math.min(1, mat.opacity);
      if (m.userData.pts) { g.beginPath(); m.userData.pts.forEach((p, i) => { const q = proj(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.strokeStyle = '#' + col.getHexString(); g.lineWidth = 2; g.stroke(); continue; }
      const X = [b.min.x, b.max.x], Y = [b.min.y, b.max.y], Z = [b.min.z, b.max.z], c = [];
      for (let i = 0; i < 8; i++) c.push(V(X[i & 1], Y[i >> 1 & 1], Z[i >> 2 & 1]).applyMatrix4(m.matrixWorld));
      const s = c.map(proj); if (s.some(q => q[2] > 1)) continue;
      if (m.userData.face) { // textured text plane: affine map of the canvas
        const img = mat.map && mat.map.image; if (!img) continue; const [a, bb, dd] = [s[2], s[3], s[0]];
        const n = V(0, 0, 1).transformDirection(m.matrixWorld); if (n.dot(P.clone().sub(c[0])) < 0) continue;
        g.save(); g.transform((bb[0] - a[0]) / img.width, (bb[1] - a[1]) / img.width, (dd[0] - a[0]) / img.height, (dd[1] - a[1]) / img.height, a[0], a[1]); g.drawImage(img, 0, 0); g.restore(); continue;
      }
      if (m.geometry.type === 'SphereGeometry') { const r = Math.abs(s[1][0] - s[0][0]) / 2, q = proj(b.getCenter(V(0, 0, 0)).applyMatrix4(m.matrixWorld)); g.beginPath(); g.arc(q[0], q[1], Math.max(1, r), 0, 7); g.fillStyle = '#' + col.getHexString(); g.fill(); continue; }
      for (const f of [[0, 1, 3, 2, 0, 0, -1], [4, 5, 7, 6, 0, 0, 1], [0, 1, 5, 4, 0, -1, 0], [2, 3, 7, 6, 0, 1, 0], [0, 2, 6, 4, -1, 0, 0], [1, 3, 7, 5, 1, 0, 0]]) {
        const n = V(f[4], f[5], f[6]).transformDirection(m.matrixWorld); if (n.dot(P.clone().sub(c[f[0]])) <= 0) continue;
        const k = .5 + .55 * Math.max(0, n.dot(L)); g.beginPath(); [0, 1, 2, 3].forEach(i => { const q = s[f[i]]; i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath();
        g.fillStyle = '#' + col.clone().multiplyScalar(k).getHexString(); g.fill();
      }
    }
    g.globalAlpha = 1;
  }
}

/* ---------- Ctx: everything one lab owns ---------- */
class Ctx {
  constructor(stage) {
    this.stage = stage; this.root = new THREE.Group(); this.dyn = new THREE.Group(); this.root.add(this.dyn);
    this.nodes = new Map(); this.tweens = []; this.timers = []; this.frames = []; this.geos = new Map(); this.labels = [];
    this.home = { p: V(0, 6, 13), t: V(0, 1.5, 0) };
  }
  /* geometry is cached per lab so repeated blocks share buffers */
  geo(key, make) { if (!this.geos.has(key)) this.geos.set(key, make()); return this.geos.get(key); }
  mat(color, o = {}) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? .42, metalness: o.metal ?? .15, transparent: (o.op ?? 1) < 1, opacity: o.op ?? 1, emissive: o.emc ?? color, emissiveIntensity: o.emi ?? .06, envMapIntensity: .55 });
    if (m.transparent) m.depthWrite = false;
    m.userData = { op: m.opacity, emi: m.emissiveIntensity }; return m;
  }
  block(w, hh, d, color, o = {}) {
    const r = Math.min(o.r ?? .07, w / 2.1, hh / 2.1, d / 2.1);
    const m = new THREE.Mesh(this.geo(`b${w}|${hh}|${d}|${r}`, () => o.sharp ? new THREE.BoxGeometry(w, hh, d) : new THREE.RoundedBoxGeometry(w, hh, d, 2, r)), this.mat(color, o));
    const solid = (o.op ?? 1) > .6; m.castShadow = solid && !o.noShadow; m.receiveShadow = solid; if (o.at) m.position.set(...o.at); return m;
  }
  cyl(r, hh, color, o = {}) { const m = new THREE.Mesh(this.geo(`c${r}|${hh}|${o.r2 ?? r}`, () => new THREE.CylinderGeometry(o.r2 ?? r, r, hh, 36)), this.mat(color, o)); m.castShadow = m.receiveShadow = true; if (o.at) m.position.set(...o.at); return m; }
  ball(r, color, o = {}) { const m = new THREE.Mesh(this.geo(`s${r}`, () => new THREE.SphereGeometry(r, 20, 14)), this.mat(color, o)); m.castShadow = true; if (o.at) m.position.set(...o.at); return m; }
  group(...k) { const g = new THREE.Group(); k.flat().forEach(x => x && g.add(x)); return g; }
  /** Text drawn on a canvas and mapped to a plane, for values inside the scene. */
  text(str, o = {}) {
    const W = o.w ?? 1.4, H = o.h ?? .5, k = 128, c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const g = c.getContext('2d'); const draw = (s, col) => {
      g.clearRect(0, 0, c.width, c.height); if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, c.width, c.height); }
      let fs = (o.size ?? .3) * k; g.textAlign = 'center'; g.textBaseline = 'middle'; const lines = String(s).split('\n');
      do { g.font = `600 ${fs}px "Archivo Variable", "Segoe UI", sans-serif`; if (Math.max(...lines.map(l => g.measureText(l).width)) < c.width * .94) break; fs *= .92; } while (fs > 8);
      g.fillStyle = col || o.color || '#fff'; lines.forEach((l, i) => g.fillText(l, c.width / 2, c.height / 2 + (i - (lines.length - 1) / 2) * fs * 1.12));
    }; draw(str);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = new THREE.Mesh(this.geo(`p${W}|${H}`, () => new THREE.PlaneGeometry(W, H)), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
    m.material.userData = { op: 1 }; m.userData.face = true; m.set = (s, col) => { draw(s, col); t.needsUpdate = true; this.stage.dirty = true; }; if (o.at) m.position.set(...o.at); return m;
  }
  /** A data cell: a block with its value on the front face. */
  cell(str, color, o = {}) { const w = o.w ?? 1.4, hh = o.h ?? .56, d = o.d ?? .4; const b = this.block(w, hh, d, color, { r: .05, ...o, at: null }), t = this.text(str, { w: w * .96, h: hh * .92, size: o.size ?? .27, color: o.tc || ((q => q.r * .213 + q.g * .715 + q.b * .072)(new THREE.Color(color)) > .19 ? '#071222' : '#ffffff') }); t.position.z = d / 2 + .012; const g = this.group(b, t); g.body = b; g.txt = t; g.str = str; if (o.at) g.position.set(...o.at); return g; }
  /* ---------- hardware models ---------- */
  slab(w, d, color = COL.base, o = {}) { const g = this.group(this.block(w, .22, d, color, { rough: .7, metal: .1, r: .1, emi: .02, ...o, at: [0, -.11, 0] })); g.children[0].userData.floor = true; const e = this.block(w - .16, .03, .05, o.edge ?? COL.db, { emi: .5, at: [0, -.03, d / 2 - .02], noShadow: true }); e.userData.floor = true; g.add(e); if (o.at) g.position.set(...o.at); return g; }
  rack(color, o = {}) {
    const w = o.w ?? 1.5, hh = o.h ?? 2.8, d = o.d ?? 1.3, n = o.units ?? 7, g = new THREE.Group();
    g.add(this.block(w, hh, d, 0x16233d, { metal: .5, rough: .35, r: .08, emi: .02, at: [0, hh / 2, 0] }));
    const uh = (hh - .3) / n;
    for (let i = 0; i < n; i++) { const y = .15 + uh * (i + .5); g.add(this.block(w * .86, uh * .72, .1, 0x2a3c60, { metal: .55, rough: .3, r: .03, emi: .02, at: [0, y, d / 2 + .02], noShadow: true }), this.block(w * .34, .05, .04, color, { emi: .9, r: .01, at: [-w * .2, y, d / 2 + .09], noShadow: true }), this.block(.06, .06, .04, i % 3 ? COL.net : color, { emi: .9, r: .01, at: [w * .34, y, d / 2 + .09], noShadow: true })); }
    g.add(this.block(w, .1, d, color, { emi: .25, at: [0, hh + .05, 0] })); if (o.at) g.position.set(...o.at); return g;
  }
  dimm(o = {}) { const c = o.color ?? COL.mem, L = o.len ?? 2, g = this.group(this.block(.07, .62, L, 0x123a4d, { r: .02, emi: .1, emc: c, at: [0, .36, 0] }), this.block(.075, .07, L * .92, 0xd9b45c, { metal: .8, rough: .25, r: .01, at: [0, .05, 0] })); const n = o.chips ?? 5; for (let i = 0; i < n; i++) g.add(this.block(.13, .34, L / n * .7, c, { r: .02, emi: .16, at: [0, .4, -L / 2 + L / n * (i + .5)] })); if (o.at) g.position.set(...o.at); return g; }
  cpu(s = 1, o = {}) { const g = this.group(this.block(1.5 * s, .12 * s, 1.5 * s, 0x23402f, { r: .03, at: [0, .06 * s, 0] }), this.block(1.1 * s, .2 * s, 1.1 * s, 0xc9cfda, { metal: .75, rough: .28, r: .06, at: [0, .22 * s, 0] }), this.block(.62 * s, .05 * s, .62 * s, COL.cpu, { emi: .5, r: .03, at: [0, .34 * s, 0] })); for (let i = -2; i <= 2; i++) for (const z of [-1, 1]) g.add(this.block(.1 * s, .05 * s, .16 * s, COL.cpu, { metal: .7, r: .01, at: [i * .28 * s, .1 * s, z * .66 * s] })); if (o.at) g.position.set(...o.at); return g; }
  disk(o = {}) { const c = o.color ?? COL.sto, r = o.r ?? .75, n = o.n ?? 3, g = new THREE.Group(); for (let i = 0; i < n; i++) g.add(this.cyl(r, .34, c, { metal: .45, rough: .35, at: [0, .2 + i * .44, 0] }), this.cyl(r * .985, .07, 0x2b3d5f, { at: [0, .4 + i * .44, 0] })); if (o.at) g.position.set(...o.at); return g; }
  user(color = COL.text, o = {}) { const g = this.group(this.ball(.3, color, { at: [0, 1.5, 0] })); const b = new THREE.Mesh(this.geo('cap', () => new THREE.CapsuleGeometry(.34, .55, 6, 18)), this.mat(color)); b.position.y = .68; b.castShadow = true; g.add(b); if (o.at) g.position.set(...o.at); return g; }
  monitor(color, o = {}) { const w = o.w ?? 2, hh = o.h ?? 1.25, g = this.group(this.block(w, hh, .12, 0x1a2743, { metal: .5, at: [0, .55 + hh / 2, 0] }), this.block(w * .92, hh * .86, .03, 0x0d1930, { r: .02, emi: .3, emc: color, at: [0, .55 + hh / 2, .07], noShadow: true }), this.block(.16, .5, .12, 0x33476e, { at: [0, .3, -.02] }), this.block(.9, .08, .55, 0x33476e, { at: [0, .04, 0] }), this.block(w * .92, .06, .04, color, { emi: .7, r: .01, at: [0, .55 + hh * .93, .08], noShadow: true })); if (o.text) g.add(g.txt = this.text(o.text, { w: w * .86, h: hh * .6, size: o.size ?? .2, at: [0, .55 + hh * .46, .1] })); if (o.at) g.position.set(...o.at); return g; }
  shield(color = COL.sec, s = 1, o = {}) {
    const g = new THREE.Mesh(this.geo('sh', () => { const p = new THREE.Shape(); p.moveTo(0, 1.05); p.bezierCurveTo(.35, .85, .62, .8, .85, .78); p.lineTo(.85, 0); p.bezierCurveTo(.85, -.55, .4, -.9, 0, -1.1); p.bezierCurveTo(-.4, -.9, -.85, -.55, -.85, 0); p.lineTo(-.85, .78); p.bezierCurveTo(-.62, .8, -.35, .85, 0, 1.05); return new THREE.ExtrudeGeometry(p, { depth: .18, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 10 }); }), this.mat(color, { metal: .35, rough: .3, emi: .12, ...o }));
    g.scale.setScalar(s); g.castShadow = true; const w = this.group(g); if (o.icon) w.add(this.text(o.icon, { w: 1.1 * s, h: .9 * s, size: .5 * s, at: [0, .05 * s, .27 * s] })); if (o.at) w.position.set(...o.at); return w;
  }
  tube(pts, color, o = {}) { const c = pts.getPointAt ? pts : new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p))); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, o.r ?? .035, 8), this.mat(color, { emi: .5, op: o.op ?? .5 })); m.userData.pts = c.getPoints(18); m.curve = c; m.userData.own = true; return m; }
  /* ---------- nodes: selectable components ---------- */
  node(id, obj, o = {}) {
    obj.userData.node = id; if (!obj.parent) this.root.add(obj); const mats = []; obj.traverse(m => { if (m.isMesh) mats.push(m.material); });
    this.root.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(obj), a = box.getCenter(V(0, 0, 0));
    const n = { id, obj, mats, box, a: o.anchor ? V(...o.anchor) : a, g: 0, dim: false, hov: false, ghost: false, ...o }; this.nodes.set(id, n);
    if (o.label) n.lab = this.label(o.label, o.lp ? V(...o.lp) : V(a.x, box.max.y + (o.dy ?? .3), a.z), { color: o.color, node: n, cls: o.cls }); return n;
  }
  look(n) { n.mats.forEach(m => { const b = m.userData; m.opacity = b.op * (n.dim ? .08 : 1); const tr = m.opacity < 1 || !!m.map; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; /* the shader must be rebuilt to blend */ } m.depthWrite = m.opacity > .95 && !m.map; if (m.emissive) m.emissiveIntensity = b.emi + (n.dim ? 0 : n.g * .5 + (n.hov ? .22 : 0) + (this.sel === n.id ? .3 : 0)); }); n.obj.traverse(m => { if (m.isMesh && m.material.opacity < .5) m.castShadow = false; else if (m.isMesh && !m.userData.face) m.castShadow = true; }); this.stage.dirty = true; }
  /** Pulse a set of components for the current step; the others return to rest. */
  glow(...ids) { this.nodes.forEach(n => { const g = ids.includes(n.id) ? 1 : 0; if (g !== n.g) { n.g = g; this.look(n); } n.lab && n.lab.el.classList.toggle('hot', !!g); }); }
  isolate(id) { this.iso = this.iso === id ? null : id; this.nodes.forEach(n => { n.dim = !!this.iso && n.id !== this.iso && !n.always; this.look(n); }); return this.iso; }
  label(text, pos, o = {}) { const el = h('div.lab3' + (o.cls ? '.' + o.cls : ''), text); if (o.color != null) el.style.setProperty('--c', typeof o.color === 'number' ? hex(o.color) : o.color); this.stage.labs.append(el); const l = { el, pos, node: o.node, obj: o.obj, on: true }; this.labels.push(l); return l; }
  unlabel(l) { l.el.remove(); this.labels = this.labels.filter(x => x !== l); }
  at(p) { return typeof p === 'string' ? this.nodes.get(p).a.clone() : p.isVector3 ? p.clone() : V(...p); }
  arc(a, b, lift = 1.3) { const p = this.at(a), q = this.at(b), m = p.clone().lerp(q, .5); m.y = Math.max(p.y, q.y) + lift; return new THREE.QuadraticBezierCurve3(p, m, q); }
  /* ---------- time ---------- */
  tween(o) { if (reduced() && !o.loop) { o.update && o.update(1); o.done && o.done(); return o; } if (reduced()) return o; o.t = -(o.delay || 0); this.tweens.push(o); return o; }
  move(obj, to, dur = .9, delay = 0, done) { const f = obj.position.clone(), q = to.isVector3 ? to : V(...to); return this.tween({ dur, delay, update: k => obj.position.lerpVectors(f, q, ease(k)), done }); }
  after(sec, fn) { this.timers.push({ t: sec, fn }); }
  finish() { let g = 0; while (this.tweens.some(t => !t.loop) && g++ < 60) { const ts = this.tweens.filter(t => !t.loop); this.tweens = this.tweens.filter(t => t.loop); ts.forEach(t => { t.update && t.update(1); t.done && t.done(); }); } this.timers = []; this.stage.dirty = true; }
  update(dt) {
    let act = false; for (const t of [...this.tweens]) { t.t += dt; if (t.t < 0) { act = true; continue; } act = true; let k = Math.min(1, t.t / t.dur); if (t.loop) { t.update((t.t / t.dur) % 1); continue; } t.update && t.update(k); if (k >= 1) { this.tweens = this.tweens.filter(x => x !== t); t.done && t.done(); } }
    for (const t of [...this.timers]) { t.t -= dt; if (t.t <= 0 && this.timers.includes(t)) { this.timers = this.timers.filter(x => x !== t); t.fn(); act = true; } }
    if (!reduced()) this.frames.forEach(f => { f(dt); act = true; }); return act;
  }
  /** Data packets travelling along an arc between two components. */
  send(a, b, o = {}) {
    const n = o.n ?? 5, dur = o.dur ?? 1.3, c = o.curve || this.arc(a, b, o.lift ?? 1.2), col = o.color ?? COL.net, s = o.size ?? .17, g = new THREE.Group();
    const tube = this.tube(c, col, { op: .38 }); g.add(tube); const ps = []; for (let i = 0; i < n; i++) { const p = this.block(s, s, s, col, { emi: .6, r: .04, noShadow: true }); p.visible = false; g.add(p); ps.push(p); }
    this.dyn.add(g); let lab; if (o.text) lab = this.label(o.text, c.getPoint(.5).add(V(0, .3, 0)), { cls: 'pk', color: col });
    const lag = n > 1 ? .55 : 0, sp = o.spread ?? 0;
    return this.tween({ dur, delay: o.delay || 0, update: k => { ps.forEach((p, i) => { const q = (k * (1 + lag) - (n > 1 ? i / (n - 1) * lag : 0)); p.visible = q > 0 && q < 1; if (p.visible) { c.getPoint(ease(q), p.position); if (sp) { p.position.y += Math.sin(i * 7.1) * sp; p.position.z += Math.cos(i * 4.3) * sp; } p.rotation.y = q * 3; } }); }, done: () => { this.remove(g); lab && this.unlabel(lab); o.done && o.done(); } });
  }
  /** Endless light traffic along a path (pauses with the scene). */
  stream(a, b, o = {}) { const c = this.arc(a, b, o.lift ?? 1), n = o.n ?? 4, col = o.color ?? COL.net; this.root.add(this.tube(c, col, { op: .22 })); if (reduced()) return; const ps = Array.from({ length: n }, () => { const p = this.block(o.size ?? .14, o.size ?? .14, o.size ?? .14, col, { emi: .6, r: .03, noShadow: true }); this.root.add(p); return p; }); return this.tween({ loop: true, dur: o.dur ?? 3, update: k => ps.forEach((p, i) => c.getPoint((k + i / n) % 1, p.position)) }); }
  remove(o) { o.traverse(m => { if (m.isMesh) { if (m.userData.own) m.geometry.dispose(); m.material.map && m.material.map.dispose(); m.material.dispose(); } }); o.parent && o.parent.remove(o); this.stage.dirty = true; }
  clear() { [...this.dyn.children].forEach(c => this.remove(c)); this.labels.filter(l => l.el.classList.contains('pk')).forEach(l => this.unlabel(l)); this.glow(); }
  view(p, t) { this.home = { p: V(...p), t: V(...t) }; }
  dispose() { this.tweens = []; this.timers = []; this.frames = []; this.remove(this.root); this.geos.forEach(g => g.dispose()); this.geos.clear(); this.labels.forEach(l => l.el.remove()); this.labels = []; this.nodes.clear(); this.dead = true; }
}

/* ---------- Stage: renderer, camera, controls, picking, render loop ---------- */
class Stage {
  constructor() {
    this.el = h('div.stage3'); this.labs = h('div.labs', { 'aria-hidden': 'true' }); this.playing = true; this.dirty = true; this.showLabels = true; this.vis = true; this.mode = 'none';
    if (!HAS3D) return;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(36, 1.7, .1, 200);
    this.scene.add(new THREE.HemisphereLight(0xbcd2ff, 0x0b1424, 1.1));
    const s = new THREE.DirectionalLight(0xffffff, 2.1); s.position.set(7, 14, 9); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 45 }); s.shadow.bias = -.0006; s.shadow.normalBias = .03; this.scene.add(s);
    const r = new THREE.DirectionalLight(0x8f7bff, .9); r.position.set(-10, 6, -8); this.scene.add(r);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ opacity: .32 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -.23; fl.receiveShadow = true; fl.userData.noSoft = true; this.scene.add(fl);
    const gr = new THREE.GridHelper(60, 60, 0x2b4270, 0x1c2c4c); gr.position.y = -.24; gr.material.transparent = true; gr.material.opacity = .5; this.scene.add(gr);
    this.ray = new THREE.Raycaster(); this.makeRenderer();
    this.ro = new ResizeObserver(() => this.resize()); this.io = new IntersectionObserver(e => { this.vis = e[e.length - 1].isIntersecting; this.wake(); }); this.ro.observe(this.el); this.io.observe(this.el);
    document.addEventListener('visibilitychange', () => this.wake()); this.tick = this.tick.bind(this);
  }
  makeRenderer() {
    if (this.r) { this.controls.dispose(); this.r.domElement.remove(); this.scene.environment && this.scene.environment.dispose(); this.scene.environment = null; this.r.dispose(); this.r.forceContextLoss && this.r.forceContextLoss(); }
    this.mode = 'soft';
    if (!Store.d.light) try {
      this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap; this.r.toneMapping = THREE.NeutralToneMapping; this.r.toneMappingExposure = 1.12;
      const pm = new THREE.PMREMGenerator(this.r); this.scene.environment = pm.fromScene(new THREE.RoomEnvironment(), .04).texture; pm.dispose(); this.mode = 'webgl';
      this.r.domElement.addEventListener('webglcontextlost', e => { if (this.mode !== 'webgl') return; e.preventDefault(); this.lost = true; toast('The graphics context was lost. Switched to light graphics.'); Store.d.light = true; this.makeRenderer(); this.resize(); });
    } catch (e) { this.mode = 'soft'; this.failed = true; }
    if (this.mode === 'soft') this.r = new SoftRenderer();
    const c = this.r.domElement; c.className = 'gl'; c.tabIndex = 0; c.setAttribute('role', 'application'); c.setAttribute('aria-label', '3D scene. Arrow keys rotate, plus and minus zoom, 0 resets the view. The component buttons below select parts.'); this.el.prepend(c); this.el.append(this.labs);
    const o = this.controls = new THREE.OrbitControls(this.cam, c); o.enableDamping = true; o.dampingFactor = .09; o.maxPolarAngle = Math.PI * .495; o.minDistance = 3; o.maxDistance = 46; o.addEventListener("change", () => { this.dirty = true; }); o.addEventListener("start", () => { this.touched = true; });
    let d = null; c.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY]; this.cm = null; });
    c.addEventListener('pointerup', e => { if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 6) this.select(this.pick(e)); d = null; });
    c.addEventListener('pointermove', e => { if (d || !this.ctx) return; const id = this.pick(e); if (id !== this.hid) { this.ctx.nodes.forEach(n => { const v = n.id === id; if (n.hov !== v) { n.hov = v; this.ctx.look(n); } }); this.hid = id; c.style.cursor = id ? 'pointer' : 'grab'; } });
    c.addEventListener('dblclick', e => { const id = this.pick(e); id && this.focus(id); });
    c.addEventListener('keydown', e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[e.key]; if (k) { this.orbit(...k); e.preventDefault(); e.stopPropagation(); } else if (e.key === '+' || e.key === '=') this.zoom(.85); else if (e.key === '-') this.zoom(1.18); else if (e.key === '0') this.resetView(); });
    this.dirty = true;
  }
  mount(host, o = {}) { host.append(this.el); if (!HAS3D) return; this.controls.enableZoom = o.zoom !== false; this.shift = o.shift || 0; this.resize(); this.wake(); }
  resize() { if (!this.r) return; const w = this.el.clientWidth, hh = this.el.clientHeight; if (!w || !hh) return; this.w = w; this.h = hh; this.cam.aspect = w / hh; this.cam.updateProjectionMatrix(); this.r.setSize(w, hh, true); if (this.ctx && !this.touched) this.resetView(true); this.dirty = true; this.wake(); }
  /** Swap in a new lab; everything the previous one created is released. */
  load(build) {
    if (!HAS3D) return null; if (this.ctx) { this.scene.remove(this.ctx.root); this.ctx.dispose(); } this.hid = null; this.setPlaying(true); this.controls.autoRotate = false;
    const c = this.ctx = new Ctx(this); this.scene.add(c.root); build(c); this.touched = false; this.resetView(true); this.dirty = true; this.wake(); return c;
  }
  fitK() { return Math.max(1, 1.75 / this.cam.aspect); }
  /** Frame the whole model for the current stage shape: slide the target, then scale the distance until it fits. */
  frame() {
    const c = this.ctx, cam = this.cam, dir = c.home.p.clone().sub(c.home.t), t = c.home.t.clone(); let d = dir.length(); dir.normalize(); const pts = [...(c.extra || []).map(e => V(...e))], v = V(0, 0, 0);
    c.root.updateMatrixWorld(true); const add = m => { if (m === c.dyn) return; m.children.forEach(add); if (!m.isMesh || m.userData.own) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; for (let i = 0; i < 8; i++) pts.push(V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld)); }; add(c.root);
    const top = 1 - (c.head || 84) / this.h, R = this.shift ? [-.5, -.62, .52, .74] : [-.93, -.86, .93, Math.max(.45, top)]; const P0 = cam.position.clone(), Q0 = cam.quaternion.clone(); cam.clearViewOffset(); cam.updateProjectionMatrix();
    for (let k = 0; k < 9; k++) {
      cam.position.copy(t).addScaledVector(dir, d); cam.lookAt(t); cam.updateMatrixWorld(); let a = 9, b = 9, e = -9, f = -9; for (const p of pts) { v.copy(p).project(cam); a = Math.min(a, v.x); e = Math.max(e, v.x); b = Math.min(b, v.y); f = Math.max(f, v.y); }
      const hh = Math.tan(cam.fov * Math.PI / 360) * d; t.addScaledVector(V(1, 0, 0).applyQuaternion(cam.quaternion), ((a + e) / 2 - (R[0] + R[2]) / 2) * hh * cam.aspect).addScaledVector(V(0, 1, 0).applyQuaternion(cam.quaternion), ((b + f) / 2 - (R[1] + R[3]) / 2) * hh); d *= clamp(Math.max((e - a) / (R[2] - R[0]), (f - b) / (R[3] - R[1])), .6, 1.7);
    }
    cam.position.copy(P0); cam.quaternion.copy(Q0); if (this.shift) cam.setViewOffset(this.w, this.h, -this.w * this.shift, 0, this.w, this.h); cam.updateProjectionMatrix(); return { t, q: t.clone().addScaledVector(dir, d) };
  }
  resetView(now) { if (!this.w) return; const { t, q } = this.frame(); if (this.ctx.iso) { this.ctx.isolate(this.ctx.iso); this.onIso && this.onIso(null); } this.fly(q, t.clone(), now); }
  fly(p, t, now) { this.controls.enableDamping = false; this.controls.update(); this.controls.enableDamping = true; /* drop leftover spin */ if (now || reduced()) { this.cam.position.copy(p); this.controls.target.copy(t); this.controls.update(); this.dirty = true; return; } this.cm = { k: 0, p0: this.cam.position.clone(), t0: this.controls.target.clone(), p, t }; this.wake(); }
  focus(id) { const n = this.ctx.nodes.get(id); if (!n) return; const s = n.box.getBoundingSphere(new THREE.Sphere()), dir = this.cam.position.clone().sub(this.controls.target).normalize(); this.touched = true; this.fly(n.a.clone().add(dir.multiplyScalar(Math.max(5, s.radius * 4.2) * this.fitK())), n.a.clone()); this.select(id); }
  zoom(f) { const t = this.controls.target, v = this.cam.position.clone().sub(t); v.setLength(clamp(v.length() * f, 3, 46)); this.touched = true; this.fly(t.clone().add(v), t.clone()); }
  orbit(a, b) { const t = this.controls.target, v = this.cam.position.clone().sub(t), r = v.length(); let th = Math.atan2(v.x, v.z) + a, ph = clamp(Math.acos(v.y / r) + b, .15, 1.54); v.set(r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph), r * Math.sin(ph) * Math.cos(th)); this.cam.position.copy(t).add(v); this.controls.update(); this.dirty = true; this.touched = true; this.wake(); }
  pick(e) {
    if (!this.ctx) return null; const b = this.r.domElement.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1), this.cam);
    for (const x of this.ray.intersectObject(this.ctx.root, true)) { let o = x.object, id = null, ok = true; while (o) { if (!o.visible) ok = false; if (o.userData.node && !id) id = o.userData.node; o = o.parent; } if (!ok || !id) continue; const n = this.ctx.nodes.get(id); if (n && !n.ghost && !n.dim && n.title) return id; }
    let best = null, bd = 1e9; const h3 = V(0, 0, 0); // forgiving second try: the ray passes through a component's bounding box
    this.ctx.nodes.forEach(n => { if (!n.title || n.ghost || n.dim || !n.box || !n.obj.visible) return; const q = this.ray.ray.intersectBox(n.box, h3); if (q && q.distanceTo(this.cam.position) < bd) { bd = q.distanceTo(this.cam.position); best = n.id; } }); return best;
  }
  select(id) { const c = this.ctx; if (!c) return; const old = c.sel; c.sel = id || null; [old, id].forEach(i => i && c.nodes.has(i) && c.look(c.nodes.get(i))); this.onSelect && this.onSelect(id ? c.nodes.get(id) : null); id && c.onSelect && c.onSelect(id); }
  setPlaying(p) { if (this.playing === p) return; this.playing = p; this.onPlay && this.onPlay(p); this.wake(); }
  setLabels(v) { this.showLabels = v; this.labs.classList.toggle('off', !v); this.dirty = true; }
  wake() { if (this.run || !this.r) return; this.run = true; this.last = performance.now(); requestAnimationFrame(this.tick); }
  tick(now) {
    if (document.hidden || !this.vis || !this.el.isConnected || !this.ctx) { this.run = false; return; } // stop the loop when nothing is visible
    requestAnimationFrame(this.tick); const dt = Math.min(.05, (now - this.last) / 1000); this.last = now;
    if (this.playing && this.ctx.update(dt)) this.dirty = true;
    if (this.cm) { const c = this.cm; c.k = Math.min(1, c.k + dt / .8); const e = ease(c.k); this.cam.position.lerpVectors(c.p0, c.p, e); this.controls.target.lerpVectors(c.t0, c.t, e); if (c.k >= 1) this.cm = null; this.dirty = true; }
    this.controls.update(dt); if (!this.dirty) return; this.dirty = false; this.draw();
  }
  draw() { this.r.render(this.scene, this.cam); if (this.showLabels) this.place(); }
  /** Position HTML labels over the canvas and nudge apart any that collide. */
  place() {
    const v = V(0, 0, 0), done = [], items = []; for (const l of this.ctx.labels) {
      const n = l.node; let show = l.on && !(n && (n.dim || !n.obj.visible)); if (show) { v.copy(l.obj ? l.obj.getWorldPosition(V(0, 0, 0)).add(l.pos) : l.pos).project(this.cam); if (v.z > 1) show = false; }
      if (!show) { l.el.style.display = 'none'; continue; } l.el.style.display = ''; items.push({ l, fix: /ttl|sm|left/.test(l.el.className), below: l.el.classList.contains('ttl'), x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h });
    }
    items.forEach(i => { i.w = i.l.wd && i.l.tx === i.l.el.textContent ? i.l.wd : (i.l.tx = i.l.el.textContent, i.l.wd = i.l.el.offsetWidth); }); items.sort((a, b) => b.y - a.y);
    for (const i of items) { let g = 0; while (!i.fix && g++ < 6 && done.some(d => Math.abs(d.x - i.x) < (d.w + i.w) / 2 + 4 && Math.abs(d.y - i.y) < 23)) i.y -= 12; done.push(i); const x = clamp(i.x - i.w / 2, 4, Math.max(4, this.w - i.w - 4)); i.l.el.style.transform = `translate(${Math.round(x)}px,${Math.round(Math.max(3, i.y + (i.below ? 13 : -22)))}px)`; }
  }
}
