// komi 3d: the pieces of a komi matcha, modelled in code (three.js) so they can be lit, spun and taken apart by the scroll.
// Nothing here is a downloaded asset. The cat on the cup is Komi's traced logo, drawn onto a texture.
window.K3 = (() => {
  const T = THREE, C = h => new T.Color(h);
  const COL = { milk: 0xf7efdc, matcha: 0x6c9c2b, foam: 0x97bf4c, dark: 0x46741f, bamboo: 0xe2c58e, cream: 0xf4efe1, glaze: 0x7b5a3a, ink: 0x1b1a17 };
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // a soft studio: a grey room with a few bright panels, baked into an environment map for reflections
  function env(renderer) {
    const s = new T.Scene(), room = new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: 0x5d5c55, side: T.BackSide })); s.add(room);
    const panel = (w, h, x, y, z, i, col = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: C(col).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    panel(9, 6, -6, 4.5, 5, 5); panel(7, 5, 7, 3, 3, 2.6, 0xfff3dc); panel(8, 3, 0, 5.8, -2, 3.2); panel(6, 6, 2, -1, -8, 1.2, 0xdfeecb); panel(12, 12, 0, -5.9, 0, .5, 0xfff6e6);
    const pm = new T.PMREMGenerator(renderer), tex = pm.fromScene(s, .035).texture; pm.dispose(); return tex;
  }

  // ---- ink: a dark hand line around things, so the 3D sits with Komi's doodles
  const INK = new T.MeshBasicMaterial({ color: COL.ink });
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // a wobbly tube along points (a pen line in 3D)
  function inkLine(pts, w = .016, j = .01) {
    const v = pts.map((p, i) => new T.Vector3(p[0] + (i && i < pts.length - 1 ? (rnd() - .5) * j : 0), p[1] + (rnd() - .5) * j * .5, p[2] + (rnd() - .5) * j));
    return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(v, pts.closed), Math.max(12, pts.length * 4), w, 5, !!pts.closed), INK);
  }
  const ring = (r, y, n = 28) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283; p.push([Math.sin(a) * r, y, Math.cos(a) * r]); } p.closed = true; return p; };
  // outline for solid things: the back faces pushed out a little, with a wavering width like a brush
  function hull(mesh, w = .022) {
    const m = new T.MeshBasicMaterial({ color: COL.ink, side: T.BackSide });
    m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float kw = ${w.toFixed(4)} * (0.65 + 0.55 * sin(position.y * 9.0 + position.x * 7.0) * sin(position.z * 8.0 + position.y * 3.0));
      transformed += normalize(normal) * kw;`); };
    const o = new T.Mesh(mesh.geometry, m); o.renderOrder = -1; mesh.add(o); return mesh;
  }

  // ---- the real komi cup (from their posts): a short, wide 12oz clear cup with a rolled rim, filled to the top,
  // syrup at the bottom, oat milk, then whisked matcha clouding down into it, and a cream label with the cat and "komi cafe"
  const H = 1.8, RB = .63, RT = .9, cupR = y => RB + (RT - RB) * (y / H);
  function labelTexture(L) {
    const c = document.createElement('canvas'); c.width = 900; c.height = 900; const x = c.getContext('2d');
    const rr = (X, Y, W, Hh, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + Hh, r); x.arcTo(X + W, Y + Hh, X, Y + Hh, r); x.arcTo(X, Y + Hh, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); };
    rr(10, 10, 880, 880, 120); x.fillStyle = '#f2eedd'; x.fill();
    // a little paper tooth
    let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(120,110,80,${R() * .05})`; x.fillRect(10 + R() * 880, 10 + R() * 880, 2, 2); }
    x.fillStyle = '#26241f';
    x.save(); x.translate(450 - 1630 * .43 / 2 + 10, 40); x.scale(.43, .43); x.fill(new Path2D(L.bodyc.match(/M[^M]*/g).slice(0, 24).join(' ')), 'evenodd'); x.restore();
    const sc = .64, tw = (590 + 70 + 550) * sc; x.save(); x.translate(450 - tw / 2, 650); x.scale(sc, sc); x.fill(new Path2D(L.komi), 'evenodd'); x.translate(660, 4); x.fill(new Path2D(L.cafe), 'evenodd'); x.restore();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function foamTexture(dust) {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512);
    let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 160; i++) { const px = R() * 512, py = R() * 512, r = 14 + R() * 46, g = x.createRadialGradient(px, py, 0, px, py, r); const d = R() < .5; g.addColorStop(0, d ? 'rgba(40,70,10,.16)' : 'rgba(255,255,230,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
    for (let i = 0; i < 700; i++) { const r = .8 + R() * R() * 5, px = R() * 512, py = R() * 512; x.beginPath(); x.arc(px, py, r, 0, 7); x.fillStyle = `rgba(40,70,10,${.06 + R() * .1})`; x.fill(); x.beginPath(); x.arc(px - r * .3, py - r * .3, r * .5, 0, 7); x.fillStyle = 'rgba(255,255,240,.4)'; x.fill(); }
    if (dust) for (let i = 0; i < 1600; i++) { const px = 256 + (R() - .5) * 380, py = 256 + (R() - .5) * 380; x.fillStyle = `rgba(${120 + R() * 40 | 0},${60 + R() * 20 | 0},20,${.4 + R() * .5})`; x.fillRect(px, py, 2 + R() * 3, 2 + R() * 3); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  let LBL = null; const FOAM = {};
  function blob(r, col, sq = .55, rough = .8) {
    const geo = new T.IcosahedronGeometry(r, 2), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = .75 + rnd() * .5; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * sq, p.getZ(i) * k); }
    geo.computeVertexNormals(); return new T.Mesh(geo, new T.MeshStandardMaterial({ color: col, roughness: rough, flatShading: true }));
  }
  // what sits on top, by drink: freeze-dried strawberries, a cloud of cream and dango, cinnamon, or just ice
  function toppings(id, lv) {
    const g = new T.Group(), top = lv + .02;
    const ices = id === 'earl' ? [] : id === 'berry' ? [[-.42, .0, -.1, .4, .3], [.35, .02, -.38, 1.3, .28]] : [[-.32, .02, .18, .4, .38], [.3, .05, -.2, 1.3, .34], [.05, .03, -.42, 2.2, .3]];
    ices.forEach((p, i) => { const m = ice(p[4]); m.position.set(p[0], top + p[1], p[2]); m.rotation.set(p[3], p[3] * 1.7, i); g.add(m); });
    if (id === 'berry') [[.15, .05], [-.12, .3], [.42, .2], [-.4, -.15], [.05, -.25], [.28, .42], [-.18, .55]].forEach(([px, pz], i) => { const b = blob(.1 + (i % 3) * .03, i % 2 ? 0xc5303f : 0xd8485a, .45); b.material.flatShading = false; b.geometry.computeVertexNormals(); b.position.set(px, top + .06, pz); b.rotation.set(rnd(), rnd() * 6, rnd()); g.add(b); });
    if (id === 'earl') {
      const cr = new T.MeshStandardMaterial({ color: 0xfbf7ee, roughness: .9 });
      [[0, 0, 0, .55, .22], [-.1, .14, .05, .42, .2], [.08, .27, -.03, .28, .17]].forEach(([px, py, pz, r, h]) => { const m = new T.Mesh(new T.SphereGeometry(1, 32, 16), cr); m.scale.set(r, h, r); m.position.set(px, top + py, pz); g.add(hull(m, .018)); });
      const dm = new T.MeshStandardMaterial({ color: 0xf6f0de, roughness: .7 });
      const stick = new T.Mesh(new T.CylinderGeometry(.018, .018, 1.3, 8), new T.MeshStandardMaterial({ color: 0xd9bf8a })); const sk = new T.Group(); sk.add(stick);
      [-.3, 0, .3].forEach(y => { const d = new T.Mesh(new T.SphereGeometry(.15, 24, 16), dm); d.position.y = y + .15; sk.add(hull(d, .016)); });
      sk.position.set(.12, top + .62, .05); sk.rotation.z = -.55; g.add(sk);
    }
    return g;
  }
  // a liquid surface: a disc that ripples outward from the middle, dips into a vortex when stirred, and catches the light
  function surface(color, map) {
    const geo = new T.RingGeometry(.0001, 1, 64, 14); geo.rotateX(-Math.PI / 2);
    const U = { uT: { value: 0 }, uAmp: { value: .012 }, uVort: { value: 0 } };
    const m = new T.MeshPhysicalMaterial({ color, roughness: .6, clearcoat: .6, clearcoatRoughness: .25, envMapIntensity: .7, map: map || null });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT, uAmp, uVort;')
        .replace('#include <beginnormal_vertex>', `float kr = length(position.xz), ke = 1. - kr * kr; vec2 kd = kr > .0001 ? position.xz / kr : vec2(0.);
          float kw = uAmp * (sin(kr * 11. - uT * 6.) * .6 + sin(kr * 5. + uT * 3.3 + position.x * 3.) * .4) * ke - uVort * ke;
          float ks = uAmp * (11. * cos(kr * 11. - uT * 6.) * .6 + 5. * cos(kr * 5. + uT * 3.3 + position.x * 3.) * .4) * ke + 2. * kr * uVort;
          vec3 objectNormal = normalize(vec3(-ks * kd.x, 1., -ks * kd.y));
          #ifdef USE_TANGENT
          vec3 objectTangent = vec3(tangent.xyz);
          #endif`)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += kw;');
    };
    const mesh = new T.Mesh(geo, m); mesh.userData.U = U; return mesh;
  }
  // syrup colour, logo paths ({bodyc, komi, cafe}), options {id}
  function cup(syrup, logo, o = {}) {
    const g = new T.Group(), sy = C(syrup), mk = C(COL.milk), ma = C(COL.matcha), dk = C(COL.dark), id = o.id || 'berry';
    const pts = [[0, 0], [RB - .03, 0], [RB, .025], [RB + .004, .06], [RT, H], [RT - .02, H], [RB - .02, .07], [0, .07]].map(p => new T.Vector2(p[0], p[1]));
    const shell = new T.Mesh(new T.LatheGeometry(pts, 72), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .12, roughness: .05, clearcoat: 1, clearcoatRoughness: .05, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.5 }));
    shell.renderOrder = 3; g.add(shell);
    const lip = new T.Mesh(new T.TorusGeometry(RT + .005, .03, 10, 72), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .4, roughness: .05, clearcoat: 1, envMapIntensity: 1.8 })); lip.rotation.x = Math.PI / 2; lip.position.y = H; lip.renderOrder = 3; g.add(lip);
    const LH = H - .05, lg = new T.CylinderGeometry(cupR(LH) - .025, cupR(.07) - .025, LH - .07, 96, 40, true); lg.translate(0, (LH + .07) / 2, 0);
    const k = new T.Color(), cl = new T.Color();
    const lay = (t, a) => { // (for the surface colour) jagged syrup line, soft milk, matcha clouding down in streaks
      const n1 = .025 * Math.sin(a * 5 + 1) + .02 * Math.sin(a * 13 + t * 9) + .012 * Math.sin(a * 29);
      const n2 = .05 * Math.sin(a * 3 + 2) + .035 * Math.sin(a * 9 - 1) + .02 * Math.sin(a * 21 + t * 30);
      k.copy(sy).lerp(mk, smooth(.12, .2, t + n1 * .6));
      k.lerp(ma, smooth(.4, .66, t + n2 * .8) * (.8 + .2 * Math.sin(a * 5 + t * 12)));
      k.lerp(ma, smooth(.6, .7, t + n2 * .4)); k.lerp(dk, smooth(.68, 1, t) * (.45 + .25 * Math.sin(a * 4 + t * 10)));
      return k;
    };
    // the drink is a liquid: its layers are painted in the shader so the matcha keeps drifting down into the milk,
    // its surface stays level with the world when the cup leans, sloshes on a spring when the cup is moved, and ripples
    const LU = { uT: { value: 0 }, uTilt: { value: new T.Vector2() }, uLH: { value: LH }, uSy: { value: sy }, uMk: { value: mk }, uMa: { value: ma }, uDk: { value: dk } };
    const plane = new T.Plane(new T.Vector3(0, -1, 0), LH), lm = new T.MeshPhysicalMaterial({ roughness: .3, clearcoat: .5, clearcoatRoughness: .2, envMapIntensity: .6, clippingPlanes: [plane], side: T.DoubleSide });
    lm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, LU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vLp; uniform float uT, uLH; uniform vec2 uTilt; uniform vec3 uSy, uMk, uMa, uDk;
        vec3 komiLayers(vec3 p) {
          float a = atan(p.z, p.x), t = (p.y + dot(uTilt, p.xz) * .55) / uLH;
          float n1 = .025 * sin(a * 5. + 1. + uT * .3) + .02 * sin(a * 13. + t * 9. - uT * .22) + .012 * sin(a * 29. + uT * .15);
          float n2 = .05 * sin(a * 3. + 2. + uT * .21) + .035 * sin(a * 9. - 1. - uT * .33) + .02 * sin(a * 21. + t * 30. + uT * .5);
          vec3 c = mix(uSy, uMk, smoothstep(.12, .2, t + n1 * .6));
          c = mix(c, uMa, smoothstep(.4, .66, t + n2 * .8) * (.8 + .2 * sin(a * 5. + t * 12. - uT * .6)));
          c = mix(c, uMa, smoothstep(.6, .7, t + n2 * .4));
          return mix(c, uDk, smoothstep(.68, 1., t) * (.45 + .25 * sin(a * 4. + t * 10. + uT * .4)));
        }`).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = komiLayers(vLp);');
    };
    const liquid = new T.Mesh(lg, lm); g.add(liquid);
    const base = new T.Mesh(new T.CircleGeometry(cupR(.07) - .025, 48), new T.MeshStandardMaterial({ color: sy, roughness: .4 })); base.rotation.x = Math.PI / 2; base.position.y = .071; g.add(base);
    FOAM[id === 'banana' ? 'b' : 'm'] = FOAM[id === 'banana' ? 'b' : 'm'] || foamTexture(id === 'banana');
    const foamMap = FOAM[id === 'banana' ? 'b' : 'm'];
    const cap = surface(0x7aa936, foamMap); g.add(cap);
    if (logo && logo.komi) {
      LBL = LBL || labelTexture(logo);
      const y0 = .43, y1 = 1.13, sg = new T.CylinderGeometry(cupR(y1) + .03, cupR(y0) + .03, y1 - y0, 40, 1, true, -.6, 1.2);
      const st = new T.Mesh(sg, new T.MeshStandardMaterial({ map: LBL, transparent: true, roughness: .7, alphaTest: .05 })); st.position.y = (y0 + y1) / 2; st.renderOrder = 4; g.add(st);
    }
    // ink: rim, base, and two side lines that always sit on the silhouette (turned to the camera before each render)
    const ink = new T.Group(); ink.add(inkLine(ring(RT + .04, H + .005), .014, .012), inkLine(ring(RB + .012, .005), .013, .01));
    const side = new T.Group(); [-1, 1].forEach(sd => side.add(inkLine([[sd * (RB + .014), .01, 0], [sd * (cupR(H * .35) + .014), H * .35, 0], [sd * (cupR(H * .7) + .016), H * .7, 0], [sd * (RT + .03), H, 0]], .014, .014)));
    ink.add(side); g.add(ink);
    // the toppings float: they ride the surface as it tilts and bob a little
    const ices = new T.Group(), fl = new T.Group(), tp = toppings(id, LH); tp.position.y = -LH; fl.position.y = LH; fl.add(tp); ices.add(fl); g.add(ices);
    const straw = new T.Group(); g.add(straw); // their cups go out without straws
    const S = { x: 0, z: 0, vx: 0, vz: 0, amp: 0, vort: 0, lv: LH, f: 1, t0: -1, wp: new T.Vector3(), wv: new T.Vector3(), has: false };
    const v1 = new T.Vector3(), v2 = new T.Vector3(), N = new T.Vector3(), q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0);
    g.userData = { ices, straw, LH, level: f => .07 + (LH - .07) * f,
      slosh(ix, iz) { S.vx = Math.max(-2.2, Math.min(2.2, S.vx + ix)); S.vz = Math.max(-2.2, Math.min(2.2, S.vz + iz)); }, agitate(a, vort = 0) { S.amp = Math.max(S.amp, a); S.vort = Math.max(S.vort, vort); },
      // called before every render: spring the surface, keep it level with the world, move the clip plane and the cap with it
      faceCam(cam) {
        const lc = g.worldToLocal(cam.getWorldPosition(v1)); side.rotation.y = Math.atan2(lc.x, lc.z);
        const now = performance.now() / 1000, dt = S.t0 < 0 ? 0 : Math.min(.05, now - S.t0); S.t0 = now;
        g.getWorldPosition(v1);
        if (dt > 0 && S.has) { v2.copy(v1).sub(S.wp).divideScalar(dt); const ax = (v2.x - S.wv.x) / dt, az = (v2.z - S.wv.z) / dt; S.wv.copy(v2);
          const tx = Math.max(-.2, Math.min(.2, -ax * .012)), tz = Math.max(-.2, Math.min(.2, -az * .012));
          S.vx += (-70 * (S.x - tx) - 4.2 * S.vx) * dt; S.vz += (-70 * (S.z - tz) - 4.2 * S.vz) * dt; S.x += S.vx * dt; S.z += S.vz * dt;
          S.x = Math.max(-.24, Math.min(.24, S.x)); S.z = Math.max(-.24, Math.min(.24, S.z));
          S.amp = Math.max(S.amp * Math.exp(-dt * 1.6), Math.min(1, Math.hypot(S.vx, S.vz) * .9)); S.vort *= Math.exp(-dt * 1.4);
        }
        if (!(isFinite(S.x + S.z + S.vx + S.vz + S.amp + S.vort))) { S.x = S.z = S.vx = S.vz = S.amp = S.vort = 0; } // never let one bad number empty the cup
        S.wp.copy(v1); S.has = true;
        N.set(S.x, 1, S.z).normalize(); // the surface normal, in the world
        g.localToWorld(v1.set(0, S.lv, 0)); plane.normal.copy(N).negate(); plane.constant = N.dot(v1);
        g.getWorldQuaternion(q).invert(); v2.copy(N).applyQuaternion(q); // and as the cup sees it
        cap.quaternion.setFromUnitVectors(UP, v2); fl.quaternion.copy(cap.quaternion);
        fl.position.y = LH + Math.sin(now * 1.7) * .012 + S.amp * Math.sin(now * 9) * .02;
        LU.uT.value = now; LU.uTilt.value.set(v2.x, v2.z);
        const cu = cap.userData.U; cu.uT.value = now; cu.uAmp.value = S.f > .002 ? .012 + S.amp * .075 : 0; cu.uVort.value = S.vort * .12;
      },
      setFill(f) {
        const lv = .07 + (LH - .07) * Math.max(.0001, f); S.lv = lv; S.f = f; cap.position.y = lv; cap.scale.setScalar(cupR(lv) - .025); cap.visible = liquid.visible = base.visible = f > .002;
        const t = lv / LH; cl.copy(lay(t, 1.3)); cap.material.color.copy(f > .95 ? C(0x7aa936) : cl); const foam = f > .95; if ((cap.material.map === foamMap) !== foam) { cap.material.map = foam ? foamMap : null; cap.material.needsUpdate = true; } cap.material.roughness = foam ? .6 : .22;
      } };
    g.userData.setFill(1); g.updateMatrixWorld(true); plane.constant = LH; return g;
  }
  // loose toppings (for the last section, where they rain)
  function berry(r = .24) {
    const geo = new T.SphereGeometry(r, 14, 10), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .16 * Math.sin(x * 19 + y * 7) + .12 * Math.sin(z * 23 + y * 11); p.setXYZ(i, x * k, y * k * .6, z * k); }
    geo.computeVertexNormals(); return hull(new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xcf3b4d, roughness: .85 })), .018);
  }
  function dango(r = .26) { return hull(new T.Mesh(new T.SphereGeometry(r, 24, 16), new T.MeshStandardMaterial({ color: 0xf6f0de, roughness: .7 })), .018); }
  // turn every cup's ink to the camera, then draw
  function render(r, s, cam) { s.traverse(o => o.userData && o.userData.faceCam && o.userData.faceCam(cam)); r.render(s, cam); }

  function ice(s = .45) {
    const geo = new T.BoxGeometry(s, s, s, 6, 6, 6), p = geo.attributes.position, v = new T.Vector3(), n = new T.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); n.copy(v).normalize().multiplyScalar(s * .66); v.lerp(n, .42); p.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals();
    return new T.Mesh(geo, new T.MeshPhysicalMaterial({ color: 0xeaf6fb, transparent: true, opacity: .5, roughness: .06, clearcoat: 1, envMapIntensity: 1.8 }));
  }

  // the chawan: a cream bowl with a darker glaze running down from the rim, and matcha that can go from powder-dark to foam
  function bowl() {
    const g = new T.Group();
    const prof = [[0, 0], [.4, 0], [.44, .05], [.44, .13], [.52, .17], [.82, .42], [1.0, .78], [1.09, 1.08], [1.11, 1.17], [1.08, 1.2], [1.04, 1.17], [1.0, 1.04], [.9, .74], [.7, .42], [.42, .26], [0, .22]].map(p => new T.Vector2(p[0], p[1]));
    const geo = new T.LatheGeometry(prof, 96), pos = geo.attributes.position, col = new Float32Array(pos.count * 3), a = C(COL.cream), b = C(COL.glaze), k = new T.Color();
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), an = Math.atan2(pos.getZ(i), pos.getX(i)), drip = .86 + .1 * Math.sin(an * 5) + .05 * Math.sin(an * 11 + 2); k.copy(a).lerp(b, smooth(drip, drip + .09, y)); col[i * 3] = k.r; col[i * 3 + 1] = k.g; col[i * 3 + 2] = k.b; }
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    g.add(hull(new T.Mesh(geo, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .35, clearcoat: .4, clearcoatRoughness: .3, side: T.FrontSide })), .03));
    FOAM.m = FOAM.m || foamTexture(false);
    const tea = surface(COL.dark, FOAM.m); g.add(tea);
    const dk = C(COL.dark), fm = C(COL.foam);
    const B = { amp: 0, vort: 0, y: .85, r: .88 }, bq = new T.Quaternion(), bv = new T.Vector3(), UPb = new T.Vector3(0, 1, 0);
    g.userData = { tea, agitate(a, vort = 0) { B.amp = Math.max(B.amp, a); B.vort = Math.max(B.vort, vort); },
      setTea(level, foam) { tea.visible = level > .01; B.y = .3 + .55 * level; B.r = .48 + (B.y - .26) * .68; tea.material.color.copy(dk).lerp(fm, foam); tea.material.map.repeat.setScalar(1.6 - foam * .4); tea.material.roughness = .3 + foam * .35; },
      // before each render: the tea stays level with the world (up to a point) and slides toward the low lip
      faceCam() {
        const now = performance.now() / 1000; g.getWorldQuaternion(bq).invert(); bv.set(0, 1, 0).applyQuaternion(bq);
        const tilt = Math.hypot(bv.x, bv.z), kk = tilt > .34 ? .34 / tilt : 1; bv.x *= kk; bv.z *= kk; bv.y = Math.sqrt(Math.max(.01, 1 - bv.x * bv.x - bv.z * bv.z));
        tea.quaternion.setFromUnitVectors(UPb, bv); const sh = Math.min(1, tilt / .34);
        tea.position.set(-bv.x * .55 * sh, B.y - sh * .04, -bv.z * .55 * sh); tea.scale.setScalar(B.r * (1 - sh * .12));
        B.amp *= .96; B.vort *= .96; const U = tea.userData.U; U.uT.value = now; U.uAmp.value = .01 + B.amp * .06; U.uVort.value = B.vort * .1;
      } };
    g.userData.setTea(1, 1); return g;
  }

  // the chasen: a bamboo handle and a crown of fine tines that curl in at the tips
  function whisk() {
    const g = new T.Group(), m = new T.MeshStandardMaterial({ color: COL.bamboo, roughness: .55 });
    const h = hull(new T.Mesh(new T.CylinderGeometry(.17, .15, 1.05, 32), m), .02); h.position.y = .55; g.add(h);
    const top = new T.Mesh(new T.SphereGeometry(.17, 24, 12, 0, 7, 0, 1.2), m); top.position.y = 1.0; top.scale.y = .5; g.add(top);
    const band = new T.Mesh(new T.TorusGeometry(.165, .028, 10, 40), new T.MeshStandardMaterial({ color: COL.ink, roughness: .7 })); band.rotation.x = Math.PI / 2; band.position.y = .04; g.add(band);
    const tine = (a, r1, r2, len, w) => { const c = Math.cos(a), s = Math.sin(a), cv = new T.CatmullRomCurve3([[.14, .04], [.17, -.2], [r1 * .8, -len * .55], [r1, -len * .86], [r2, -len]].map(p => new T.Vector3(c * p[0], p[1], s * p[0]))); g.add(new T.Mesh(new T.TubeGeometry(cv, 12, w, 5), m)); };
    for (let i = 0; i < 40; i++) tine(i / 40 * 6.283, .46, .36, 1.12, .013);
    for (let i = 0; i < 14; i++) tine(i / 14 * 6.283 + .2, .12, .06, .98, .011);
    return g;
  }

  function leaf() {
    const s = new T.Shape(); s.moveTo(0, -1); s.bezierCurveTo(.62, -.55, .5, .5, 0, 1.05); s.bezierCurveTo(-.5, .5, -.62, -.55, 0, -1);
    const geo = new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2, curveSegments: 20, steps: 1 }), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, p.getZ(i) + .55 * x * x + .16 * Math.sin(y * 1.7) - Math.abs(x) * .06); }
    geo.computeVertexNormals(); geo.center();
    const g = new T.Group(); g.add(hull(new T.Mesh(geo, new T.MeshPhysicalMaterial({ color: 0x5f9a2c, roughness: .5, clearcoat: .2, side: T.DoubleSide })), .02));

    return g;
  }

  // 3g of matcha: a soft mound
  function powder() {
    const geo = new T.SphereGeometry(.5, 40, 20), p = geo.attributes.position; let s = 3; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + (R() - .5) * .08; p.setXYZ(i, p.getX(i) * k, Math.max(0, y) * .62 * k, p.getZ(i) * k); }
    geo.computeVertexNormals();
    return hull(new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0x6f9f2e, roughness: 1, envMapIntensity: .25 })), .02);
  }

  // a soft blob of shadow to sit things on
  function shadow(r = 1.6, o = .32) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, `rgba(20,25,10,${o})`); gr.addColorStop(.55, `rgba(20,25,10,${o * .35})`); gr.addColorStop(1, 'rgba(20,25,10,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m;
  }
  function lights(scene) { const d = new T.DirectionalLight(0xffffff, 1.1); d.position.set(-3, 6, 5); scene.add(d); scene.add(new T.HemisphereLight(0xfffbf0, 0xc9d3ae, .75)); }
  function renderer(canvas, alpha = true) {
    const phone = matchMedia('(pointer: coarse)').matches; // phones: no multisampling. three full-screen canvases at 2x with 4x samples is more graphics memory than a phone will give a page
    const r = new T.WebGLRenderer({ canvas, antialias: !phone, alpha, powerPreference: phone ? 'default' : 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = .92; r.localClippingEnabled = true; return r;
  }
  return { COL, env, cup, ice, bowl, whisk, leaf, powder, shadow, lights, renderer, render, hull, inkLine, ring, berry, dango, H };
})();
