// Turns the emblem mesh into 66,000 dots off the main thread.
// Input: { positions: Float32Array (xyz per vertex, model units), index: Uint32Array | null }
// Output: { pos, nor, rand, shade, parts, minX, maxX } (typed arrays are transferred back)
import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';

let TOTAL = 66000;
let EDGE_DOTS = 7000;   // silhouette walls: the accent outline that catches the glint
const SCALE = 2.6;        // model units -> world units

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function build({ positions, index, total }) {
  // Phones and low-power devices ask for fewer dots; keep the same body/edge ratio.
  TOTAL = total || 66000;
  EDGE_DOTS = Math.round(TOTAL * 7000 / 66000);
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  if (index) g.setIndex(new THREE.BufferAttribute(index, 1));
  if (g.index) g = g.toNonIndexed();
  g.computeVertexNormals(); // flat face normals keep the bevels crisp

  // Split triangles by facing: front faces (body) and side walls (outline). Back faces are never seen.
  const P = g.attributes.position.array, N = g.attributes.normal.array;
  const fr = [], ed = [];
  for (let t = 0; t < P.length; t += 9) {
    const nz = N[t + 2];
    const dst = Math.abs(nz) < 0.35 ? ed : nz > 0 ? fr : null;
    if (dst) for (let k = 0; k < 9; k++) dst.push(P[t + k]);
  }
  const makeSampler = arr => {
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    sg.computeVertexNormals();
    return new MeshSurfaceSampler(new THREE.Mesh(sg)).build();
  };
  const sFront = makeSampler(fr), sEdge = makeSampler(ed);

  const needBody = TOTAL - EDGE_DOTS;
  const NF = needBody * 3, NE = EDGE_DOTS * 3, NC = NF + NE;
  const cp = new Float32Array(NC * 3), cn = new Float32Array(NC * 3);
  const v = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < NC; i++) {
    (i < NF ? sFront : sEdge).sample(v, n);
    cp[i * 3] = v.x; cp[i * 3 + 1] = v.y; cp[i * 3 + 2] = v.z;
    cn[i * 3] = n.x; cn[i * 3 + 1] = n.y; cn[i * 3 + 2] = n.z;
  }

  // Even density: smallest per-voxel cap whose pool reaches 1.8x the dots needed.
  const key3 = (x, y, z, s) => (Math.floor(x / s) + 512) * 1048576 + (Math.floor(y / s) + 512) * 1024 + (Math.floor(z / s) + 512);
  const VOX = 0.022, vox = new Map();
  for (let i = 0; i < NF; i++) {
    const key = key3(cp[i * 3], cp[i * 3 + 1], cp[i * 3 + 2], VOX);
    let arr = vox.get(key); if (!arr) vox.set(key, arr = []); arr.push(i);
  }
  const counts = [...vox.values()].map(a => a.length);
  const want = needBody * 1.8;
  const poolSize = c => { let s = 0; for (const x of counts) s += Math.min(x, c); return s; };
  let lo = 1, hi = counts.reduce((m, x) => Math.max(m, x), 1);
  while (lo < hi) { const mid = (lo + hi) >> 1; if (poolSize(mid) >= want) hi = mid; else lo = mid + 1; }
  const pool = [];
  for (const arr of vox.values()) for (let k = 0; k < Math.min(arr.length, lo); k++) pool.push(arr[k]);
  const body = shuffle(pool).slice(0, needBody);
  while (body.length < needBody) body.push((Math.random() * NF) | 0);
  const ids = body;
  for (let i = NF; i < NF + EDGE_DOTS; i++) ids.push(i);
  const parts = new Float32Array(TOTAL);
  for (let k = needBody; k < TOTAL; k++) parts[k] = 2;

  // Depth values: ridge (proud vs crease) and thin (loose tips).
  const R = 0.03, R2 = R * R, grid = new Map();
  const addToGrid = i => {
    const key = key3(cp[i * 3], cp[i * 3 + 1], cp[i * 3 + 2], R);
    let arr = grid.get(key); if (!arr) grid.set(key, arr = []); arr.push(i);
  };
  for (let i = 0; i < NF / 4; i++) addToGrid(i);
  for (let i = NF; i < NF + NE / 2; i++) addToGrid(i);
  const ridge = new Float32Array(TOTAL), cnt = new Float32Array(TOTAL);
  for (let k = 0; k < TOTAL; k++) {
    const i = ids[k];
    const px = cp[i * 3], py = cp[i * 3 + 1], pz = cp[i * 3 + 2];
    const base = key3(px, py, pz, R);
    let sx = 0, sy = 0, sz = 0, c = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let d = -1; d <= 1; d++) {
      const arr = grid.get(base + a * 1048576 + b * 1024 + d); if (!arr) continue;
      for (let q = 0; q < arr.length; q++) {
        const j = arr[q] * 3;
        const dx = cp[j] - px, dy = cp[j + 1] - py, dz = cp[j + 2] - pz;
        if (dx * dx + dy * dy + dz * dz <= R2) { sx += dx; sy += dy; sz += dz; c++; }
      }
    }
    cnt[k] = c;
    ridge[k] = c ? -((sx / c) * cn[i * 3] + (sy / c) * cn[i * 3 + 1] + (sz / c) * cn[i * 3 + 2]) / R : 0;
  }
  const absSorted = Array.from(ridge, Math.abs).sort((a, b) => a - b);
  const p90 = absSorted[Math.floor(absSorted.length * 0.9)] || 1;
  const median = Array.from(cnt).sort((a, b) => a - b)[TOTAL >> 1] || 1;

  const pos = new Float32Array(TOTAL * 3), nor = new Float32Array(TOTAL * 3);
  const rand = new Float32Array(TOTAL), shade = new Float32Array(TOTAL * 2);
  let minX = Infinity, maxX = -Infinity;
  for (let k = 0; k < TOTAL; k++) {
    const i = ids[k];
    pos[k * 3] = cp[i * 3] * SCALE;
    pos[k * 3 + 1] = cp[i * 3 + 1] * SCALE;
    pos[k * 3 + 2] = cp[i * 3 + 2] * SCALE;
    nor[k * 3] = cn[i * 3]; nor[k * 3 + 1] = cn[i * 3 + 1]; nor[k * 3 + 2] = cn[i * 3 + 2];
    rand[k] = Math.random();
    shade[k * 2] = Math.max(-1, Math.min(1, ridge[k] / p90));
    shade[k * 2 + 1] = Math.max(0, Math.min(1, 1 - cnt[k] / (0.55 * median)));
    if (parts[k] > 1) { minX = Math.min(minX, pos[k * 3]); maxX = Math.max(maxX, pos[k * 3]); }
  }
  return { pos, nor, rand, shade, parts, minX, maxX };
}

self.onmessage = e => {
  try {
    const out = build(e.data);
    self.postMessage(out, [out.pos.buffer, out.nor.buffer, out.rand.buffer, out.shade.buffer, out.parts.buffer]);
  } catch (err) {
    self.postMessage({ error: String(err && err.message || err) });
  }
};
