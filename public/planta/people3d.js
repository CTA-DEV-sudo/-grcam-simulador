/* Personagens 3D: modelos base Quaternius (Universal Base Characters, licença CC0) vestidos com roupas modeladas (malhas próprias, com volume),
   suaviza a musculatura, põe botas e EPIs e posa os braços. three.js r128. */
function dressCharacter(T, gltf, o = {}) {
  const root = gltf.scene, L = (h) => new T.Color(h).convertSRGBToLinear();
  const C = { purple: L(o.suit ?? 0x3b2b80), purpleD: L(o.suit ?? 0x3b2b80).multiplyScalar(0.72), yellow: L(o.top ?? o.suit ?? 0xf2c21a), glove: L(o.glove ?? 0xc9ccce), refl: L(0xb9bcbf), lime: L(0xd4ee36), boot: L(0x1d1e21), sole: L(0x0e0e10), skin: L(o.skin ?? 0xd6a07c), brow: L(0x2a1810) };
  root.updateMatrixWorld(true);
  const B = {}; root.traverse(b => { if (b.isBone) B[b.name] = b; });
  const wp = (n) => B[n].getWorldPosition(new T.Vector3());
  const top = new T.Box3().setFromObject(root).max.y;
  const fem = !!o.fem, fr = o.front ?? -1;
  const neckP = wp('neck_01'), neckY = neckP.y, nz0 = neckP.z, sh = Math.abs(wp('upperarm_l').x), wr = Math.abs(wp('hand_l').x), ankle = wp('foot_l').y, hip = wp('thigh_l').y;
  const meshes = []; root.traverse(m => { if (m.isSkinnedMesh) meshes.push(m); });
  const body = meshes.find(m => /Superhero|SuperHero/.test(m.name));
  const v = new T.Vector3();
  const weave = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), im = x.createImageData(128, 128);
    for (let i = 0; i < 128; i++) for (let j = 0; j < 128; j++) { const k = (i * 128 + j) * 4, val = 128 + ((i + j) % 4 < 2 ? 14 : -14) + (Math.random() - 0.5) * 24; im.data[k] = im.data[k + 1] = im.data[k + 2] = val; im.data[k + 3] = 255; }
    x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(40, 40); return t; })();
  const fabricM = new T.MeshStandardMaterial({ skinning: true, vertexColors: true, roughness: 0.85, bumpMap: weave, bumpScale: 0.0006 });

  // ---------- olhos e sobrancelhas
  meshes.filter(m => m !== body).forEach(m => {
    const P = m.geometry.attributes.position, col = new Float32Array(P.count * 3), isEye = /Eyes/.test(m.name);
    let cx = [0, 0], cn = [0, 0], cy = 0, cz = 0;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); const k = v.x > 0 ? 1 : 0; cx[k] += v.x; cn[k]++; cy += v.y; cz += v.z; }
    cy /= P.count; cz /= P.count;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); let c = C.brow;
      if (isEye) { const ex = v.x > 0 ? cx[1] / cn[1] : cx[0] / cn[0], d = Math.hypot(v.x - ex, v.y - cy), front = (v.z - cz) * fr > 0; c = front && d < 0.0042 ? L(0x0c0806) : front && d < 0.0072 ? L(o.iris ?? 0x5a3218) : L(0xf0ebe4); }
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    m.geometry.setAttribute('color', new T.BufferAttribute(col, 3));
    m.material = new T.MeshStandardMaterial({ skinning: true, vertexColors: true, roughness: isEye ? 0.15 : 0.7 });
  });

  // ---------- corpo: posições na pose de repouso, soldagem e vizinhança
  const G = body.geometry, P = G.attributes.position, n = P.count, M = body.matrixWorld, Mi = new T.Matrix4().copy(M).invert();
  const W = []; for (let i = 0; i < n; i++) W.push(v.fromBufferAttribute(P, i).applyMatrix4(M).clone());
  const key = new Map(), wid = new Int32Array(n), reps = []; // vértice → id soldado
  for (let i = 0; i < n; i++) { const k = Math.round(W[i].x * 2000) + ',' + Math.round(W[i].y * 2000) + ',' + Math.round(W[i].z * 2000); let id = key.get(k); if (id === undefined) { id = reps.length; key.set(k, id); reps.push(i); } wid[i] = id; }
  const nw = reps.length, idx = G.index.array, nb = Array.from({ length: nw }, () => new Set());
  for (let t = 0; t < idx.length; t += 3) { const a = wid[idx[t]], b = wid[idx[t + 1]], c = wid[idx[t + 2]]; nb[a].add(b); nb[a].add(c); nb[b].add(a); nb[b].add(c); nb[c].add(a); nb[c].add(b); }
  const nbA = nb.map(s => [...s]);
  // regiões (pose em T)
  const REG = new Array(nw);
  for (let w = 0; w < nw; w++) { const p = W[reps[w]], ax = Math.abs(p.x), rd = Math.hypot(p.x, p.z - nz0);
    let r = 'legs';
    if (ax > sh * 0.98 && p.y > neckY - 0.24 && p.y < neckY + 0.07) r = ax > wr - 0.004 ? 'hand' : 'arm';
    else if (p.y > neckY + 0.04) r = 'head';
    else if (p.y > neckY - 0.07 && rd < 0.066) r = 'neck';
    else if (p.y < ankle + 0.07) r = 'foot';
    else if (p.y >= hip) r = 'torso';
    REG[w] = r; }
  // suavização de Taubin (tira o excesso de definição muscular sem encolher)
  function taubin(pos, sel, it, lam = 0.5, mu = -0.53) {
    const tmp = pos.map(p => p.clone());
    for (let k = 0; k < it * 2; k++) { const f = k % 2 ? mu : lam;
      for (let w = 0; w < nw; w++) { if (!sel(w)) continue; const ns = nbA[w]; if (!ns.length) continue; let sx = 0, sy = 0, sz = 0; for (const q of ns) { sx += pos[q].x; sy += pos[q].y; sz += pos[q].z; } const m = ns.length;
        tmp[w].set(pos[w].x + f * (sx / m - pos[w].x), pos[w].y + f * (sy / m - pos[w].y), pos[w].z + f * (sz / m - pos[w].z)); }
      for (let w = 0; w < nw; w++) if (sel(w)) pos[w].copy(tmp[w]); }
  }
  const wNormals = (pos) => { const nr = pos.map(() => new T.Vector3()), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
    for (let t = 0; t < idx.length; t += 3) { const i0 = wid[idx[t]], i1 = wid[idx[t + 1]], i2 = wid[idx[t + 2]]; a.subVectors(pos[i1], pos[i0]); b.subVectors(pos[i2], pos[i0]); c.crossVectors(a, b); nr[i0].add(c); nr[i1].add(c); nr[i2].add(c); }
    nr.forEach(x => x.normalize()); return nr; };
  // corpo suavizado (pescoço, mãos e partes sob a roupa)
  const BW = reps.map(i => W[i].clone());
  taubin(BW, w => REG[w] !== 'head' && REG[w] !== 'hand' && REG[w] !== 'foot', o.smooth ?? 10);
  // ---------- silhueta feminina menos atlética: ombros, braços, busto e quadril
  if (o.soft) { const s = o.soft;
    for (let w2 = 0; w2 < nw; w2++) { const p = BW[w2], r = REG[w2];
      if (r === 'torso' || r === 'neck') { const ks = Math.max(0, 1 - Math.abs(p.y - (neckY - 0.08)) / 0.16); p.x *= (1 - 0.22 * s * ks) * (1 - 0.06 * s);                // ombros e trapézio
        const kb = Math.max(0, 1 - Math.abs(p.y - (neckY - 0.2)) / 0.12) * Math.max(0, 1 - Math.abs(p.x) / 0.2); if ((p.z - nz0) * fr > 0) p.z = nz0 + (p.z - nz0) * (1 - 0.4 * s * kb);   // busto
        if (r === 'neck' && p.y < neckY + 0.02) { const dx = p.x, dz = p.z - nz0; p.x = dx * (1 - 0.15 * s); p.z = nz0 + dz * (1 - 0.1 * s); } }
      if (r === 'legs' || (r === 'torso' && p.y < hip + 0.15)) { const kh = Math.max(0, 1 - Math.abs(p.y - (hip - 0.04)) / 0.25); p.x *= 1 - 0.22 * s * kh; if ((p.z - nz0) * fr < 0) p.z = nz0 + (p.z - nz0) * (1 - 0.12 * s * kh); }   // quadril e glúteos
      if (r === 'arm') { const S = wp(p.x * Math.sign(wp('upperarm_l').x) > 0 ? 'upperarm_l' : 'upperarm_r'); const t = Math.max(0, Math.min(1, (Math.abs(p.x) - sh) / (wr - sh))); const k = 1 - 0.22 * s * Math.max(0, 1 - t / 0.6);  // deltoide e bíceps
        const cy = S.y, cz = S.z; p.y = cy + (p.y - cy) * k; p.z = cz + (p.z - cz) * k; if (Math.abs(p.x) < sh + 0.05) p.x = Math.sign(p.x) * (sh + (Math.abs(p.x) - sh) * 1); } }
    taubin(BW, w2 => REG[w2] !== 'head' && REG[w2] !== 'hand' && REG[w2] !== 'foot', 4); }
  // ---------- eixos de membros (pose em T)
  const lerpV = (a, b, t) => a.clone().lerp(b, Math.min(1, Math.max(0, t)));
  const armAxis = (x) => { const s = Math.sign(x), sd = s > 0 ? 'r' : 'l'; const S = wp('upperarm_' + sd), E = wp('lowerarm_' + sd), H = wp('hand_' + sd); const ax = Math.abs(x);
    return ax < Math.abs(E.x) ? lerpV(S, E, (ax - Math.abs(S.x)) / (Math.abs(E.x) - Math.abs(S.x))) : lerpV(E, H, (ax - Math.abs(E.x)) / (Math.abs(H.x) - Math.abs(E.x))); };
  const legAxis = (x, y) => { const sd = (x > 0) === (wp('thigh_r').x > 0) ? 'r' : 'l'; const Hh = wp('thigh_' + sd), K = wp('calf_' + sd), F = wp('foot_' + sd);
    return y > K.y ? lerpV(K, Hh, (y - K.y) / (Hh.y - K.y)) : lerpV(F, K, (y - F.y) / (K.y - F.y)); };
  const sideL = (x) => (x > 0) === (wp('thigh_r').x > 0) ? 'r' : 'l';
  // ---------- monta uma peça de roupa a partir da superfície do corpo
  const fit = fem ? (o.soft ? 0.86 : 0.93) : 1;
  function garment(sel, shape, colorOf) {
    const pos = BW.map(p => p.clone()); taubin(pos, sel, 14);
    const nr = wNormals(pos);
    for (let w = 0; w < nw; w++) if (sel(w)) shape(w, pos[w], nr[w], W[reps[w]]);
    taubin(pos, sel, 4);
    const keep = new Int32Array(n).fill(-1), at = { position: [], normal: [], skinIndex: [], skinWeight: [], color: [] }; let k = 0;
    const SI = G.attributes.skinIndex, SW = G.attributes.skinWeight;
    for (let i = 0; i < n; i++) { const w = wid[i]; if (!sel(w)) continue; keep[i] = k++; v.copy(pos[w]).applyMatrix4(Mi); at.position.push(v.x, v.y, v.z);
      at.skinIndex.push(SI.getX(i), SI.getY(i), SI.getZ(i), SI.getW(i)); at.skinWeight.push(SW.getX(i), SW.getY(i), SW.getZ(i), SW.getW(i)); const c = colorOf(w, W[i]); at.color.push(c.r, c.g, c.b); }
    const ix = []; for (let t = 0; t < idx.length; t += 3) { const a = keep[idx[t]], b = keep[idx[t + 1]], c = keep[idx[t + 2]]; if (a >= 0 && b >= 0 && c >= 0) ix.push(a, b, c); }
    const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(at.position, 3)); g2.setAttribute('skinIndex', new T.Uint16BufferAttribute(at.skinIndex, 4)); g2.setAttribute('skinWeight', new T.Float32BufferAttribute(at.skinWeight, 4)); g2.setAttribute('color', new T.Float32BufferAttribute(at.color, 3)); g2.setIndex(ix);
    // normais soldadas (sem quebra nas costuras de UV)
    const nr2 = wNormals(pos), NA = []; for (let i = 0; i < n; i++) if (keep[i] >= 0) { const q = nr2[wid[i]].clone().transformDirection(Mi); NA.push(q.x, q.y, q.z); }
    g2.setAttribute('normal', new T.Float32BufferAttribute(NA, 3));
    const sm = new T.SkinnedMesh(g2, fabricM); sm.bind(body.skeleton, body.bindMatrix); sm.castShadow = sm.receiveShadow = true; sm.frustumCulled = false; body.parent.add(sm);
    return { pos, sel };
  }
  const TUCK = hip + 0.075, WAIST = hip + 0.14;   // a camisa termina por dentro da calça; o cós fica por fora
  const isShirt = (w) => (REG[w] === 'arm' || (REG[w] === 'torso' && W[reps[w]].y > TUCK));
  const isPants = (w) => (REG[w] === 'legs' || (REG[w] === 'torso' && W[reps[w]].y < WAIST)) && W[reps[w]].y > ankle + 0.035;
  const armT = (p) => (Math.abs(p.x) - sh) / (wr - sh);
  // camisa: mangas retas e tronco folgado
  const shirt = garment(isShirt, (w, p, nrm, p0) => {
    if (REG[w] === 'arm') { const c = armAxis(p0.x), d = new T.Vector3(0, p.y - c.y, p.z - c.z), r = d.length(), t = armT(p0), R = (0.064 - 0.018 * t) * fit; d.setLength(r + (R - r) * 0.7 + 0.008); p.set(p.x, c.y + d.y, c.z + d.z); }
    else { const tk = Math.max(0, Math.min(1, (p0.y - TUCK) / 0.1)); p.addScaledVector(nrm, 0.007 + (o.soft ? 0.01 : 0.014) * tk); if (!fem && o.narrow) p.x *= 1 - o.narrow * tk; }
  }, (w, p0) => { if (REG[w] === 'arm') { const t = armT(p0); return t > 0.93 ? C.purpleD : t < 0.22 ? C.yellow : C.purple; }
    const u = (p0.y - (hip + 0.1)) / (neckY - (hip + 0.1)); return u < 0.2 ? C.purple : C.yellow; });
  // calça: pernas retas (corte reto de uniforme)
  const pz0 = wp('pelvis').z;
  const pants = garment(isPants, (w, p, nrm, p0) => {
    if (p0.y < hip - 0.04) { const c = legAxis(p0.x, p0.y), d = new T.Vector3(p.x - c.x, 0, p.z - c.z), r = d.length(), tt = Math.min(1, Math.max(0, (p0.y - ankle) / (hip - ankle))), R = (0.072 + 0.03 * tt) * fit;
      d.setLength(r + (R - r) * 0.78 + 0.01); p.set(c.x + d.x, p.y, c.z + d.z); }
    else p.addScaledVector(nrm, p0.y > hip + 0.04 ? 0.022 : 0.014);   // cós por fora da camisa
    { const k = Math.max(0, 1 - Math.abs(p0.y - (hip - 0.06)) / 0.2); if (k > 0 && (p.z - pz0) * fr < 0) p.z = pz0 + (p.z - pz0) * (1 - 0.28 * k); }   // glúteo menos marcado
  }, () => C.purple);
  // ---------- faixas refletivas costuradas: fitas com volume que contornam a roupa, presas ao osso
  function ribbon(gm, filt, c, d, h, mat, bone, off = 0.004) {
    const u = Math.abs(d.y) > 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0), wv = new T.Vector3().crossVectors(d, u).normalize(); u.crossVectors(wv, d).normalize();
    const NB = 64, rmax = new Float32Array(NB), q = new T.Vector3();
    for (let w2 = 0; w2 < nw; w2++) { if (!gm.sel(w2) || !filt(w2)) continue; q.subVectors(gm.pos[w2], c); const along = q.dot(d); if (Math.abs(along) > h * 0.9) continue; const x = q.dot(u), y = q.dot(wv), r = Math.hypot(x, y); if (r > (Math.abs(d.y) > 0.9 && c.x !== 0 ? 0.15 : 0.3)) continue; const k = Math.floor(((Math.atan2(y, x) + Math.PI) / (Math.PI * 2)) * NB) % NB; rmax[k] = Math.max(rmax[k], r); }
    for (let it = 0; it < 3; it++) for (let k = 0; k < NB; k++) if (!rmax[k]) rmax[k] = Math.max(rmax[(k + 1) % NB], rmax[(k + NB - 1) % NB]);
    const rs = Array.from(rmax), sm2 = rs.map((r, k) => (rs[(k + NB - 1) % NB] + 2 * r + rs[(k + 1) % NB]) / 4);
    const pos = [], ix = [];
    for (let k = 0; k <= NB; k++) { const kk = k % NB, ang = (kk + 0.5) / NB * Math.PI * 2 - Math.PI, r = sm2[kk] + off; [-h / 2, h / 2].forEach(s => { q.copy(c).addScaledVector(d, s).addScaledVector(u, Math.cos(ang) * r).addScaledVector(wv, Math.sin(ang) * r); pos.push(q.x, q.y, q.z); }); }
    for (let k = 0; k < NB; k++) { const a0 = k * 2; ix.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2); }
    const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g2.setIndex(ix); g2.computeVertexNormals();
    const m = new T.Mesh(g2, mat); m.castShadow = true; root.add(m); bone.attach(m); return m;
  }
  const reflM = new T.MeshStandardMaterial({ color: C.refl, roughness: 0.4, metalness: 0.25, side: T.DoubleSide }), limeM = new T.MeshStandardMaterial({ color: C.lime, roughness: 0.5, emissive: L(0x5a6a10), emissiveIntensity: 0.3, side: T.DoubleSide }), hemM = new T.MeshStandardMaterial({ color: C.purpleD, roughness: 0.85, side: T.DoubleSide });
  const notArm = (w2) => REG[w2] !== 'arm';
  const torsoC = (y) => { let sz = 0, k = 0; for (let w2 = 0; w2 < nw; w2++) if (shirt.sel(w2) && notArm(w2) && Math.abs(shirt.pos[w2].y - y) < 0.02) { sz += shirt.pos[w2].z; k++; } return new T.Vector3(0, y, sz / Math.max(1, k)); };
  const Y = new T.Vector3(0, 1, 0), uY = (u2) => hip + 0.1 + u2 * (neckY - hip - 0.1);
  ribbon(shirt, notArm, torsoC(uY(0.2)), Y, 0.032, reflM, B['spine_01']);
  ribbon(shirt, notArm, torsoC(uY(0.82)), Y, 0.03, reflM, B['spine_03']);
  { const beltM = new T.MeshStandardMaterial({ color: L(0x2a1d14), roughness: 0.55, side: T.DoubleSide }), bc = (() => { let sz = 0, k = 0; for (let w2 = 0; w2 < nw; w2++) if (pants.sel(w2) && Math.abs(pants.pos[w2].y - (hip + 0.1)) < 0.02) { sz += pants.pos[w2].z; k++; } return new T.Vector3(0, hip + 0.1, sz / Math.max(1, k)); })();
    ribbon(pants, () => true, bc, Y, 0.036, beltM, B['pelvis'], 0.004);
    let fz = -1e9, fy = hip + 0.1; for (let w2 = 0; w2 < nw; w2++) if (pants.sel(w2) && Math.abs(pants.pos[w2].y - fy) < 0.02 && Math.abs(pants.pos[w2].x) < 0.03) fz = Math.max(fz, pants.pos[w2].z * fr);
    const buckle = new T.Mesh(new (T.RoundedBoxGeometry || T.BoxGeometry)(0.055, 0.04, 0.012, 3, 0.005), new T.MeshStandardMaterial({ color: L(0xb8bcc0), roughness: 0.3, metalness: 0.8 })); buckle.position.set(0, fy, fr * (fz + 0.008)); root.add(buckle); B['pelvis'].attach(buckle); }
  ['l', 'r'].forEach(sd => { const S = wp('upperarm_' + sd), E = wp('lowerarm_' + sd), Hh = wp('hand_' + sd), sx = Math.sign(S.x);
    const at = (t) => armAxis(sx * (sh + t * (wr - sh)));
    ribbon(shirt, (w2) => REG[w2] === 'arm', at(0.25), new T.Vector3(sx, 0, 0), 0.03, reflM, B['upperarm_' + sd], 0.003);
    ribbon(shirt, (w2) => REG[w2] === 'arm', at(0.955), new T.Vector3(sx, 0, 0), 0.022, hemM, B['lowerarm_' + sd], 0.004);
    const F = wp('foot_' + sd), sb = ankle + 0.17, lx = legAxis(F.x, sb);
    ribbon(pants, (w2) => Math.sign(W[reps[w2]].x) === Math.sign(F.x), new T.Vector3(lx.x, sb, lx.z), Y, 0.03, limeM, B['calf_' + sd], 0.003);
    ribbon(pants, (w2) => Math.sign(W[reps[w2]].x) === Math.sign(F.x), new T.Vector3(lx.x, sb + 0.031, lx.z), Y, 0.03, reflM, B['calf_' + sd], 0.003);
    const hx = legAxis(F.x, ankle + 0.05); ribbon(pants, (w2) => Math.sign(W[reps[w2]].x) === Math.sign(F.x), new T.Vector3(hx.x, ankle + 0.05, hx.z), Y, 0.025, hemM, B['calf_' + sd], 0.004);
  });
  // ---------- cinto paraquedista (EPI de trabalho em altura), moldado sobre a roupa
  if (o.harness) {
    const hM = new T.MeshStandardMaterial({ color: L(0xf26a14), roughness: 0.6, side: T.DoubleSide }), metM = new T.MeshStandardMaterial({ color: L(0xb8bcc0), roughness: 0.3, metalness: 0.85 });
    const sn = wNormals(shirt.pos), torsoW = []; for (let w2 = 0; w2 < nw; w2++) if (shirt.sel(w2) && REG[w2] !== 'arm') torsoW.push(w2);
    const surf = (x, y, side) => { let best = -1, bd = 1e9; for (const w2 of torsoW) { const p = shirt.pos[w2]; if ((p.z - nz0) * fr * side <= 0) continue; const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = w2; } } return best; };
    const top = (x) => { let best = -1, by = -1e9; for (const w2 of torsoW) { const p = shirt.pos[w2]; if (Math.abs(p.x - x) < 0.018 && p.y > by) { by = p.y; best = w2; } } return best; };
    function strap(ids, width, bone) {
      const pts = ids.filter(i => i >= 0).map(i => shirt.pos[i].clone().addScaledVector(sn[i], 0.009)), nrs = ids.filter(i => i >= 0).map(i => sn[i]);
      const cv = new T.CatmullRomCurve3(pts), N = 60, pos = [], ix = [], q = new T.Vector3(), tg = new T.Vector3(), sd = new T.Vector3();
      for (let k = 0; k <= N; k++) { const t = k / N, p = cv.getPointAt(t); cv.getTangentAt(t, tg); const nr = nrs[Math.min(nrs.length - 1, Math.round(t * (nrs.length - 1)))]; sd.crossVectors(tg, nr).normalize().multiplyScalar(width / 2);
        pos.push(p.x - sd.x, p.y - sd.y, p.z - sd.z, p.x + sd.x, p.y + sd.y, p.z + sd.z); }
      for (let k = 0; k < N; k++) { const a = k * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g2.setIndex(ix); g2.computeVertexNormals();
      const m = new T.Mesh(g2, hM); m.castShadow = true; root.add(m); bone.attach(m); return m;
    }
    const yB = hip + 0.1, yS = neckY - 0.02, xs = 0.085 * (fem ? 0.92 : 1);
    [-1, 1].forEach(s => {
      const front = [yB + 0.02, yB + 0.1, yB + 0.2, neckY - 0.16, neckY - 0.08].map((y, k) => surf(s * (xs - 0.012 * k * 0.3), y, 1));
      const back = [neckY - 0.1, neckY - 0.17].map(y => surf(s * 0.06, y, -1)).concat([surf(0, neckY - 0.22, -1)]);
      strap(front.concat([top(s * xs)]).concat(back), 0.042, B['spine_03']);
    });
    { const a = surf(-0.085, neckY - 0.19, 1), b = surf(0, neckY - 0.195, 1), c = surf(0.085, neckY - 0.19, 1); strap([a, b, c], 0.03, B['spine_03']); }   // fita peitoral
    { const d = surf(0, neckY - 0.2, -1), p = shirt.pos[d].clone().addScaledVector(sn[d], 0.016); const ring = new T.Mesh(new T.TorusGeometry(0.022, 0.005, 8, 24), metM); ring.position.copy(p); ring.lookAt(p.clone().add(sn[d])); root.add(ring); B['spine_03'].attach(ring); }   // argola dorsal
    // cinturão e perneiras
    const bc = (() => { let sz = 0, k = 0; for (let w2 = 0; w2 < nw; w2++) if (pants.sel(w2) && Math.abs(pants.pos[w2].y - yB) < 0.02) { sz += pants.pos[w2].z; k++; } return new T.Vector3(0, yB, sz / Math.max(1, k)); })();
    ribbon(pants, () => true, bc, Y, 0.05, hM, B['pelvis'], 0.013);
    ['l', 'r'].forEach(sd2 => { const F = wp('foot_' + sd2), yl = hip - 0.13, lx = legAxis(F.x, yl);
      const lp = ribbon(pants, (w2) => Math.sign(W[reps[w2]].x) === Math.sign(F.x), new T.Vector3(lx.x, yl, lx.z), Y, 0.04, hM, B['thigh_' + sd2], 0.006); });
    [-1, 1].forEach(s => { const i = surf(s * xs, yB, 1); if (i < 0) return; const p = shirt.pos[i].clone().addScaledVector(sn[i], 0.02); const bk = new T.Mesh(new T.TorusGeometry(0.014, 0.004, 6, 18), metM); bk.position.copy(p); bk.lookAt(p.clone().add(sn[i])); root.add(bk); B['pelvis'].attach(bk); });
  }
  // ---------- corpo: pele, sem as partes cobertas, com o pescoço e as mãos suavizados
  { const col = new Float32Array(n * 3), hn = wNormals(BW); for (let i = 0; i < n; i++) { const w2 = wid[i], gl = o.glove != null && REG[w2] === 'hand', c = gl ? C.glove : C.skin; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; v.copy(BW[w2]); if (gl) v.addScaledVector(hn[w2], 0.004); v.applyMatrix4(Mi); P.setXYZ(i, v.x, v.y, v.z); }
    const cov = (w) => isShirt(w) || isPants(w) || REG[w] === 'foot';
    const ix = []; for (let t = 0; t < idx.length; t += 3) { const a = wid[idx[t]], b = wid[idx[t + 1]], c = wid[idx[t + 2]]; if (!(cov(a) && cov(b) && cov(c))) ix.push(idx[t], idx[t + 1], idx[t + 2]); }
    G.setIndex(ix); G.computeVertexNormals(); P.needsUpdate = true; G.setAttribute('color', new T.BufferAttribute(col, 3));
    body.material = new T.MeshStandardMaterial({ skinning: true, vertexColors: true, roughness: 0.55 }); body.castShadow = body.receiveShadow = true; body.frustumCulled = false; }
  // ---------- gola, bolsos, botões e barra (presos aos ossos)
  const purpleM = new T.MeshStandardMaterial({ color: C.purple, roughness: 0.85, side: T.DoubleSide }), yellowM = new T.MeshStandardMaterial({ color: C.yellow, roughness: 0.82 }), btnM = new T.MeshStandardMaterial({ color: L(0x8a7a20), roughness: 0.4, metalness: 0.4 });
  { const sp = B['spine_03'], cg = new T.Group(); cg.position.set(0, neckY - 0.045, nz0); root.add(cg);
    const col = new T.Mesh(new T.CylinderGeometry(0.07, 0.085, 0.045, 40, 1, true), purpleM); col.rotation.x = fr * 0.15; col.position.y = 0.012; cg.add(col); const cr = new T.Mesh(new T.TorusGeometry(0.07, 0.005, 8, 40), purpleM); cr.rotation.x = Math.PI / 2 + fr * 0.15; cr.position.y = 0.034; cg.add(cr);
    [-1, 1].forEach(s => { const fl = new T.Mesh(new T.BoxGeometry(0.06, 0.055, 0.006), purpleM); fl.position.set(s * 0.035, -0.03, fr * 0.07); fl.rotation.set(fr * 0.5, 0, s * fr * -0.6); cg.add(fl); });
    // frente do peito: acha a superfície da camisa
    const surf = (x, y) => { let best = null, bd = 1e9; for (let w = 0; w < nw; w++) { if (!isShirt(w) || REG[w] === 'arm') continue; const p = shirt.pos[w]; if ((p.z - nz0) * fr <= 0) continue; const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = p; } } return best; };
    const RB = T.RoundedBoxGeometry || T.BoxGeometry;
    [-1, 1].forEach(s => { const y = neckY - 0.2, p = surf(s * 0.075, y); const pk = new T.Mesh(new RB(0.085, 0.08, 0.012, 3, 0.005), yellowM); pk.position.set(p.x, p.y, p.z + fr * 0.004); pk.rotation.y = -s * fr * 0.25; root.add(pk); sp.attach(pk);
      const flp = new T.Mesh(new RB(0.09, 0.026, 0.016, 3, 0.005), yellowM); flp.position.set(p.x, p.y + 0.045, p.z + fr * 0.007); flp.rotation.y = pk.rotation.y; root.add(flp); sp.attach(flp); });
    for (let k = 0; k < 4; k++) { const y = neckY - 0.1 - k * 0.09, p = surf(0, y); if (!p) continue; const b = new T.Mesh(new T.SphereGeometry(0.0055, 10, 8), btnM); b.scale.z = 0.5; b.position.set(p.x, p.y, p.z + fr * 0.004); root.add(b); sp.attach(b); }
    sp.attach(cg); }
  // ---------- botas
  { const bm = new T.MeshStandardMaterial({ color: C.boot, roughness: 0.42 }), sm = new T.MeshStandardMaterial({ color: C.sole, roughness: 0.85 }), RB = T.RoundedBoxGeometry || T.BoxGeometry;
    ['l', 'r'].forEach(sd => { const fp = wp('foot_' + sd), bg = new T.Group(); bg.position.set(fp.x, 0, fp.z); root.add(bg);
      const sh2 = new T.Mesh(new T.CylinderGeometry(0.06, 0.066, 0.14, 32), bm); sh2.scale.set(1, 1, 1.15); sh2.position.set(0, 0.1, 0.005); bg.add(sh2);
      const vamp = new T.Mesh(new RB(0.114, 0.08, 0.2, 4, 0.036), bm); vamp.position.set(0, 0.05, fr * 0.09); bg.add(vamp);
      const cap = new T.Mesh(new T.SphereGeometry(0.058, 32, 20), bm); cap.scale.set(1.0, 0.7, 1.05); cap.position.set(0, 0.045, fr * 0.17); bg.add(cap);
      const sole = new T.Mesh(new RB(0.122, 0.024, 0.34, 3, 0.01), sm); sole.position.set(0, 0.012, fr * 0.07); bg.add(sole);
      for (let k = 0; k < 4; k++) { const lc = new T.Mesh(new T.BoxGeometry(0.05, 0.005, 0.008), sm); lc.position.set(0, 0.07 + k * 0.022, fr * (0.075 - k * 0.006)); lc.rotation.z = k % 2 ? 0.3 : -0.3; bg.add(lc); }
      bg.traverse(x => { if (x.isMesh) x.castShadow = true; }); B['foot_' + sd].attach(bg); }); }
  // ---------- EPIs na cabeça
  const head = B['Head'], hp = wp('Head'), hy = top - 0.115;
  const hat = new T.Group(); hat.position.set(0, hy, hp.z); root.add(hat);
  const helmetM = new T.MeshPhysicalMaterial({ color: L(o.helmet ?? 0x1b4fd0), roughness: 0.25, clearcoat: 0.8 });
  const shell = new T.Mesh(new T.SphereGeometry(0.128, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), helmetM); shell.scale.set(0.98, 0.9, 1.12); shell.position.y = 0.026; hat.add(shell);
  const rim = new T.Mesh(new T.TorusGeometry(0.128, 0.007, 10, 64), helmetM); rim.rotation.x = Math.PI / 2; rim.scale.set(0.98, 1.12, 1); rim.position.y = 0.027; hat.add(rim);
  const peak = new T.Mesh(new T.CylinderGeometry(0.17, 0.128, 0.007, 48, 1, false, fr < 0 ? Math.PI - 0.85 : -0.85, 1.7), helmetM); peak.scale.set(0.92, 1, 1.18); peak.position.y = 0.027; hat.add(peak);
  [-1, 1].forEach(s => { const rib = new T.Mesh(new T.TorusGeometry(0.115, 0.005, 8, 40, Math.PI * 0.5), helmetM); rib.rotation.set(0, Math.PI / 2, Math.PI * 0.25); rib.scale.set(1, 0.9, 1.12); rib.position.set(s * 0.028, 0.026, 0); hat.add(rib); });
  const cream = new T.MeshStandardMaterial({ color: L(0xeedcae), roughness: 0.38 }), blk = new T.MeshStandardMaterial({ color: L(0x1c1d20), roughness: 0.45 });
  if (o.earmuff !== false) [-1, 1].forEach(s => {
    const arm = new T.Mesh(new T.BoxGeometry(0.01, 0.075, 0.014), blk); arm.position.set(s * 0.122, -0.005, 0); arm.rotation.z = s * 0.12; hat.add(arm);
    const cup = new T.Mesh(new T.CylinderGeometry(0.034, 0.037, 0.03, 32), cream); cup.rotation.z = Math.PI / 2; cup.position.set(s * 0.097, -0.045, 0); hat.add(cup);
    const cap = new T.Mesh(new T.SphereGeometry(0.035, 24, 16), cream); cap.scale.set(0.42, 1, 1); cap.position.set(s * 0.112, -0.045, 0); hat.add(cap);
    const cu = new T.Mesh(new T.TorusGeometry(0.029, 0.009, 10, 28), blk); cu.rotation.y = Math.PI / 2; cu.position.set(s * 0.082, -0.045, 0); hat.add(cu);
  });
  const lens = new T.Mesh(new T.CylinderGeometry(0.098, 0.098, 0.036, 48, 1, true, fr < 0 ? Math.PI - 1.05 : -1.05, 2.1), new T.MeshPhysicalMaterial({ color: 0xeef6fa, roughness: 0.05, transparent: true, opacity: 0.05, envMapIntensity: 0.15, side: T.DoubleSide, depthWrite: false })); lens.scale.set(0.84, 1, 1.02); lens.position.set(0, -0.032, fr * 0.008); hat.add(lens);
  { const hairM = new T.MeshStandardMaterial({ color: L(o.hair ?? 0x2e1c12), roughness: 0.55 }); const back = new T.Mesh(new T.SphereGeometry(0.1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.62), hairM); back.scale.set(0.93, 1.0, 1.05); back.rotation.x = -fr * 0.95; back.position.set(0, 0, -fr * 0.005); hat.add(back);
    if (fem) { const bun = new T.Mesh(new T.SphereGeometry(0.045, 24, 16), hairM); bun.position.set(0, -0.06, -fr * 0.1); hat.add(bun); } }
  hat.traverse(x => { if (x.isMesh) x.castShadow = true; });
  head.attach(hat);
  if (o.mask) { const sp = B['spine_03'], mm = new T.MeshStandardMaterial({ color: L(0x3a5a78), roughness: 0.5 }), cart = new T.MeshStandardMaterial({ color: L(0xe07a1f), roughness: 0.5 }), RB = T.RoundedBoxGeometry || T.BoxGeometry;
    const mg = new T.Group(); mg.position.set(0, neckY - 0.1, nz0 + fr * 0.15); root.add(mg);
    mg.add(new T.Mesh(new RB(0.1, 0.07, 0.05, 3, 0.022), mm)); [-1, 1].forEach(s => { const c = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 0.04, 16), cart); c.rotation.x = Math.PI / 2; c.position.set(s * 0.048, -0.005, fr * 0.03); mg.add(c); });
    const st = new T.Mesh(new T.TorusGeometry(0.085, 0.004, 6, 32), blk); st.rotation.x = Math.PI / 2 - fr * 0.6; st.position.set(0, 0.07, -fr * 0.07); mg.add(st);
    mg.traverse(x => { if (x.isMesh) x.castShadow = true; }); sp.attach(mg); }
  // ---------- pose: braços ao lado do corpo
  const rot = (nm, axis, a) => { const b = B[nm]; if (!b) return; root.updateMatrixWorld(true); const pq = b.parent.getWorldQuaternion(new T.Quaternion()); const qa = new T.Quaternion().setFromAxisAngle(axis, a); b.quaternion.premultiply(pq.clone().invert().multiply(qa).multiply(pq)); b.updateMatrixWorld(true); };
  const Z = new T.Vector3(0, 0, 1), X = new T.Vector3(1, 0, 0);
  const sL = Math.sign(wp('upperarm_l').x);
  rot('upperarm_l', Z, -sL * (o.armDown ?? 1.42)); rot('upperarm_r', Z, sL * (o.armDown ?? 1.42));
  rot('lowerarm_l', X, fr * 0.32); rot('lowerarm_r', X, fr * 0.32);
  return { root, B, top };
}


/* ---------- gerenciador: carrega os modelos uma vez, veste uma variante por papel e clona por pessoa.
   O boneco antigo continua existindo como "esqueleto de controle" invisível: andar, inclinar, alcançar e
   olhar continuam iguais, e a cada quadro a rotação de cada articulação é copiada para os ossos do modelo. */
(function () {
  const T = window.THREE; if (!T || !T.GLTFLoader) return;
  const URL = { f: '/planta/models/mantenedora.glb', m: '/planta/models/mantenedor.glb' };
  const bufs = {}, protos = {}, pend = [];
  let loading = false;
  function fetchModels() { if (loading) return; loading = true; window.__p3dT0 = performance.now();
    Promise.all(Object.entries(URL).map(([k, u]) => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.arrayBuffer(); }).then(b => { bufs[k] = b; })))
      .then(() => { pend.splice(0).forEach(([g, o]) => build(g, o)); }).catch(e => console.warn('[personagens 3D] mantidos os bonecos simples:', e.message)); }
  function proto(o, cb) {
    if (o.vest && o.top == null) o = Object.assign({}, o, { top: o.vest });
    const fem = !!o.fem, key = JSON.stringify([fem, o.top, o.suit, o.glove, o.skin, o.earmuff, o.mask, o.helmet, !!o.harness]);
    if (protos[key]) return cb(protos[key]);
    new T.GLTFLoader().parse(bufs[fem ? 'f' : 'm'].slice(0), '/planta/models/', (gl) => {
      try { const D = dressCharacter(T, gl, Object.assign({}, o, fem ? { fem: true, soft: 1, smooth: 16 } : { narrow: 0.05, soft: 0.6, smooth: 14 })); protos[key] = D.root; cb(D.root); } catch (e) { console.warn('[personagens 3D]', e); } });
  }
  const PAIRS = [['spine', 'spine_01'], ['head', 'Head'], ['arm', 'upperarm'], ['elbow', 'lowerarm'], ['hand', 'hand'], ['leg', 'thigh'], ['knee', 'calf']];
  function build(g, o) {
    proto(o, (pr) => {
      const model = T.SkeletonUtils.clone(pr); model.rotation.y = Math.PI; model.userData.p3d = true;
      g.add(model); g.updateMatrixWorld(true);
      const B = {}; model.traverse(b => { if (b.isBone) B[b.name] = b; });
      const gq = g.getWorldQuaternion(new T.Quaternion()), gqi = gq.clone().invert(), gi = new T.Matrix4().copy(g.matrixWorld).invert();
      const side = (obj) => new T.Vector3().setFromMatrixPosition(obj.matrixWorld).applyMatrix4(gi).x;
      const boneSide = (base) => { const a = B[base + '_l'], b = B[base + '_r']; return side(a) * 1 < side(b) ? [a, b] : [b, a]; };   // [lado -x, lado +x]
      const U = g.userData, rig = [];
      const add = (px, bone) => { if (!px || !bone || !px.userData.q0) return; rig.push({ px, bone, q0: px.userData.q0, b0: gqi.clone().multiply(bone.getWorldQuaternion(new T.Quaternion())) }); };
      add(U.spine, B['spine_01']); add(U.head, B['Head']);
      const sortX = (arr) => arr.slice().sort((a, b) => side(a) - side(b));
      const arms = sortX(U.arms), legs = sortX(U.legs), hands = U.hands.slice().sort((a, b) => side(a) - side(b));
      const [ua0, ua1] = boneSide('upperarm'), [la0, la1] = boneSide('lowerarm'), [h0, h1] = boneSide('hand'), [t0, t1] = boneSide('thigh'), [c0, c1] = boneSide('calf');
      add(arms[0], ua0); add(arms[0].userData.elbow, la0); add(hands[0], h0); add(arms[1], ua1); add(arms[1].userData.elbow, la1); add(hands[1], h1);
      add(legs[0], t0); add(legs[0].userData.knee, c0); add(legs[1], t1); add(legs[1].userData.knee, c1);
      g.traverse(m => { if (m.isMesh && m.userData.proc && !m.userData.keep3d) m.visible = false; });
      U.rig = rig; U.model = model;
      window.P3D.tick([g]);
      // objetos que a cena pôs na mão do boneco de controle (rádio, botoeira pendente...) passam para a mão do modelo
      [[hands[0], h0], [hands[1], h1]].forEach(([ph, hb]) => { const extra = ph.children.filter(c => { let proc = false; c.traverse(m => { if (m.userData.proc) proc = true; }); return !proc; }); if (!extra.length) return;
        const sock = new T.Object3D(); hb.getWorldPosition(sock.position); ph.getWorldQuaternion(sock.quaternion); sock.updateMatrixWorld(true); hb.attach(sock); extra.forEach(c => sock.add(c)); });
    });
  }
  const qa = new T.Quaternion(), qb = new T.Quaternion(), qc = new T.Quaternion();
  if (/\/sa/.test(location.pathname) && !/[?&]q=low/.test(location.search)) fetchModels();   // começa a baixar junto com a cena
  window.P3D = {
    attach(g, o) { if (o.simple) return; if (Object.keys(bufs).length === 2) build(g, o); else { pend.push([g, o]); fetchModels(); } },
    tick(people) { people.forEach(p => { const rig = p.userData.rig; if (!rig) return; p.updateMatrixWorld(true);
      const gq = p.getWorldQuaternion(qc), gqi = gq.clone().invert();
      rig.forEach(r => { r.px.getWorldQuaternion(qa); qa.premultiply(gqi);                       // articulação de controle, no espaço da pessoa
        qa.multiply(qb.copy(r.q0).invert()).multiply(r.b0);                                       // mesma variação aplicada ao osso
        qa.premultiply(gq); r.bone.parent.getWorldQuaternion(qb); r.bone.quaternion.copy(qb.invert().multiply(qa)); r.bone.updateMatrixWorld(true); }); }); },
  };
})();
