// WebGL scene for the hero: the Hustlify emblem drawn from 66,000 glowing dots.
// Look: ember point cloud. The cursor is a hot spotlight that pushes the dots aside;
// the emblem floats in perspective, seen slightly from above, swaying side to side.
// Plain three.js (no React) so the component only has to mount it and dispose it.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { trackPhoneTilt } from './phoneTilt.js';

const SPIN_SECONDS = 18;    // one full swing: left -> right -> left
const SPIN_RANGE = 90;      // total swing in degrees, centred on the front
const TILT = -0.26;         // radians: top leans away, so we look at the emblem slightly from above
const TILT_SWAY = 0.25;     // how much of the automatic swing remains while the phone's tilt steers it
const DENSITY_GAIN = 0.62;  // keeps additive glow from clipping to white
const FIT_W = 4.4, FIT_H = 2.7; // world size the emblem (plus push room) must fit into
const TAN15 = Math.tan(THREE.MathUtils.degToRad(15));

const COLORS = { dust: '#e0803a', clear: 0x050505 };

const bustVert = /* glsl */`
uniform float uTime, uAssemble, uSize, uGlint, uShine, uSpin, uTilt, uFloat, uPush, uSpot;
uniform vec3 uLight, uCursor;
attribute float aRand, aPart;
attribute vec2 aShade;
varying float vB, vA, vHue, vGold;
mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
void main(){
  mat3 R = rotX(uTilt) * rotY(uSpin);
  vec3 home = R * position + vec3(0., uFloat, 0.);
  vec3 n = normalize(R * normal);
  vec3 turned = home;
  float r2 = fract(sin(aRand * 91.7) * 43758.5453);
  float r3 = fract(sin(aRand * 47.3) * 24634.6345);
  home += n * sin(uTime * 1.4 + aRand * 60.) * 0.006;

  // Cursor field: dots near the cursor are pushed aside and lifted toward the camera (a bulge, not a ripple).
  vec2 d = turned.xy - uCursor.xy;
  float dd = dot(d, d);
  float field = exp(-dd / 0.2) * uPush;
  vec2 dir = d / max(sqrt(dd), 1e-3);
  vec3 scatter = normalize(vec3(sin(aRand * 113.), cos(aRand * 71.), r3 - 0.3));
  home += (vec3(dir * 0.2, 0.14 + r2 * 0.18) + scatter * 0.06) * field * (0.6 + r2 * 0.7);
  // Spotlight: a hot pool of light under the cursor.
  float spot = exp(-dd / 0.3) * uSpot;

  // Entrance: dots condense out of a drifting cloud and swirl into place.
  float t = clamp((uAssemble - aRand * 0.45) / 0.55, 0., 1.);
  float e = t < 0.5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) / 2.;
  vec3 cloud = vec3((r2 - 0.5) * 4.6 + sin(aRand * 17.) * 0.9,
                    (r3 - 0.5) * 5.2,
                    (fract(aRand * 3.71) - 0.5) * 3.4);
  vec3 p = mix(cloud, home, e)
         + vec3(sin(aRand * 40. + uTime * 0.6), cos(aRand * 31. + uTime * 0.4), r2) * sin(e * 3.14159265) * 0.5;

  vec4 mv = modelViewMatrix * vec4(p, 1.);
  float facing = normalize(normalMatrix * n).z;
  if (facing < 0.) { n = -n; facing = -facing; }
  vec3 toL = uLight - p;
  float lit = max(dot(n, normalize(toL)), 0.) / (1. + dot(toL, toL) * 0.32);
  float key = max(dot(n, normalize(vec3(-0.5, 0.6, 0.7))), 0.);
  float rim = pow(1. - facing, 3.);

  // Embers everywhere, heat where the light is.
  float b = 0.2 + key * 0.14 + lit * 0.55 + rim * 0.12 + spot * (0.4 + key * 0.15);
  float ridge = aShade.x, thin = aShade.y;
  b *= ridge > 0. ? 1. + ridge * 0.7 : 1. + ridge * 0.5;
  b += thin * (0.16 + key * 0.2);
  b *= mix(0.55, 1., smoothstep(-1.6, 0.6, turned.z));   // far side of the turn falls back into shadow
  float accent = step(1.5, aPart);
  b *= 0.7 + r2 * 0.5;

  float glint = accent * smoothstep(0.09, 0., abs(position.x - uGlint));
  b += glint * 0.9;
  float band = turned.y - turned.x * 0.5 - uShine;
  b += exp(-band * band * 4.) * 1.0;
  b += field * 0.12 * e;

  vB = b * mix(0.25, 1., e);
  vHue = (step(0.68, fract(aRand * 57.31)) - 0.4) * 0.22;   // a third of the dots run a little hotter
  vGold = step(0.35, fract(aRand * 13.17)) * 0.85;   // ~65% of dots are gold; the rest keep the red-orange embers
  vA = mix(0.6, 1., e);
  gl_PointSize = uSize * (0.45 + r2 * r2 * 1.3) * (1. + spot * 0.2 + field * 0.3) / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const bustFrag = /* glsl */`
uniform float uGain;
varying float vB, vA, vHue, vGold;
// Heat ramp: deep red ember -> orange -> gold -> pale white-gold.
vec3 ember(float x){
  vec3 c = mix(vec3(0.42, 0.07, 0.02), vec3(0.92, 0.32, 0.07), smoothstep(0.05, 0.45, x));
  c = mix(c, vec3(0.98, 0.66, 0.22), smoothstep(0.4, 0.85, x));
  c = mix(c, vec3(1.0, 0.93, 0.72), smoothstep(0.85, 1.5, x));
  return c;
}
void main(){
  vec2 c = gl_PointCoord - 0.5; float r = length(c);
  if (r > 0.5) discard;
  float a = exp(-16. * r * r) * vA;
  vec3 gold = mix(vec3(0.82, 0.52, 0.12), vec3(1.0, 0.86, 0.48), smoothstep(0.2, 1.1, vB));
  vec3 col = mix(ember(vB + vHue), gold, vGold) * min(vB, 1.8) * (1. + vGold * 0.45);   // gold specks sparkle a touch brighter
  gl_FragColor = vec4(col * a * uGain, 1.);
}`;
const lightVert = /* glsl */`
uniform float uSize, uOn;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  gl_PointSize = uSize * uOn / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const lightFrag = /* glsl */`
uniform float uOn;
void main(){
  float r = length(gl_PointCoord - 0.5) * 2.;
  float v = smoothstep(0.14, 0.08, r) + exp(-4. * r) * 0.45 + exp(-12. * r) * 0.7;
  v *= 1. - smoothstep(0.9, 1., r);
  gl_FragColor = vec4(vec3(1., 0.93, 0.78) * v * uOn, 1.);
}`;
const dustVert = /* glsl */`
uniform float uTime, uSize;
attribute float aRand;
varying float vR;
void main(){
  vec3 p = position;
  p.y = mod(p.y + 7. + uTime * (0.03 + aRand * 0.05), 14.) - 7.;
  p.x += sin(uTime * 0.2 + aRand * 40.) * 0.15;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_PointSize = uSize * (0.5 + aRand) / -mv.z;
  gl_Position = projectionMatrix * mv;
  vR = aRand;
}`;
const dustFrag = /* glsl */`
uniform float uOn; uniform vec3 uInk;
varying float vR;
void main(){
  vec2 c = gl_PointCoord - 0.5; float r = length(c);
  if (r > 0.5) discard;
  float a = exp(-16. * r * r) * (0.08 + vR * 0.16) * uOn;
  vec3 col = mix(uInk, vec3(1., 0.95, 0.85), step(0.85, vR));   // a few specks are white, the rest warm
  gl_FragColor = vec4(col * a, 1.);
}`;

async function download(url, onProgress, signal) {
  const res = await fetch(url, { signal });
  if (!res.ok || !res.body) throw new Error('HTTP ' + res.status);
  const total = +res.headers.get('Content-Length') || 0;
  const reader = res.body.getReader();
  const chunks = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); got += value.length;
    onProgress(total ? Math.min(1, got / total) : Math.min(0.95, got / 1.5e6));
  }
  const buf = new Uint8Array(got); let o = 0;
  for (const c of chunks) { buf.set(c, o); o += c.length; }
  return buf.buffer;
}

function meshArrays(gltf) {
  let mesh = null;
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(o => { if (!mesh && o.isMesh) mesh = o; });
  const sp = mesh.geometry.attributes.position, v = new THREE.Vector3();
  const positions = new Float32Array(sp.count * 3);
  for (let i = 0; i < sp.count; i++) { // reads through the attribute, so quantised positions come out as floats
    v.fromBufferAttribute(sp, i).applyMatrix4(mesh.matrixWorld);
    positions[i * 3] = v.x; positions[i * 3 + 1] = v.y; positions[i * 3 + 2] = v.z;
  }
  const idx = mesh.geometry.index;
  const index = idx ? Uint32Array.from(idx.array) : null;
  return { positions, index };
}

/**
 * Mounts the emblem into `container`.
 * getFocus(w, h) -> { cx, cy, w, h }: the region (container px) the emblem must sit in.
 * Returns a dispose() function.
 */
// Lighter settings for phones and low-power machines: fewer dots and a lower render
// resolution keep the frame rate high; dots are drawn a little larger to keep the density.
const LITE = typeof window !== 'undefined' && (
  matchMedia('(max-width: 768px)').matches ||
  (navigator.hardwareConcurrency || 8) <= 4 ||
  (navigator.deviceMemory || 8) <= 4
);
const DOTS = LITE ? 38000 : 66000;
const DOT_SCALE = LITE ? 1.28 : 1;
const MAX_DPR = LITE ? 1.25 : 1.5;

export function mountEmblem({ container, eventTarget, url, getFocus, onProgress, onReady, onError, onTiltState }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const abort = new AbortController();
  let disposed = false, raf = 0, worker = null, cleanup = () => {};

  (async () => {
    let built;
    try {
      const buffer = await download(url, onProgress, abort.signal);
      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      const gltf = await new Promise((res, rej) => loader.parse(buffer, './', res, rej));
      const arrays = meshArrays(gltf);
      worker = new Worker(new URL('./buildDots.worker.js', import.meta.url), { type: 'module' });
      built = await new Promise((res, rej) => {
        worker.onmessage = e => (e.data.error ? rej(new Error(e.data.error)) : res(e.data));
        worker.onerror = rej;
        worker.postMessage({ ...arrays, total: DOTS }, [arrays.positions.buffer, ...(arrays.index ? [arrays.index.buffer] : [])]);
      });
      worker.terminate(); worker = null;
    } catch (err) {
      if (!disposed) { console.error(err); onError?.(err); }
      return;
    }
    if (disposed) return;
    onProgress(1);
    if (!reduced) await new Promise(r => setTimeout(r, 380));
    if (disposed) return;
    start(built);
  })();

  function start({ pos, nor, rand, shade, parts, minX, maxX }) {
    const dpr = Math.min(devicePixelRatio, MAX_DPR);
    const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(COLORS.clear, 1);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
    const common = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));
    geo.setAttribute('aShade', new THREE.BufferAttribute(shade, 2));
    geo.setAttribute('aPart', new THREE.BufferAttribute(parts, 1));
    const U = {
      uTime: { value: 0 }, uAssemble: { value: reduced ? 1 : 0 }, uSize: { value: 26 * dpr * DOT_SCALE },
      uGlint: { value: -9 }, uShine: { value: 99 },
      uSpin: { value: 0 }, uTilt: { value: TILT }, uFloat: { value: 0 },
      uPush: { value: 0 }, uSpot: { value: 0 },
      uLight: { value: new THREE.Vector3(-1.4, 1.2, 1.6) },
      uCursor: { value: new THREE.Vector3(0, 0, 0) },
      uGain: { value: DENSITY_GAIN },
    };
    const bustMat = new THREE.ShaderMaterial({ ...common, uniforms: U, vertexShader: bustVert, fragmentShader: bustFrag });
    const bust = new THREE.Points(geo, bustMat);
    bust.frustumCulled = false;
    scene.add(bust);

    // The cursor's light: a small glowing point that follows the pointer (orbits on its own when idle).
    const lightGeo = new THREE.BufferGeometry();
    lightGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
    const lightU = { uSize: { value: 240 * dpr }, uOn: { value: reduced ? 1 : 0 } };
    const lightMat = new THREE.ShaderMaterial({ ...common, uniforms: lightU, vertexShader: lightVert, fragmentShader: lightFrag });
    const lightPts = new THREE.Points(lightGeo, lightMat);
    lightPts.frustumCulled = false;
    scene.add(lightPts);

    const DUST = 1300, dp = new Float32Array(DUST * 3), dr = new Float32Array(DUST);
    for (let i = 0; i < DUST; i++) {
      dp[i * 3] = -16 + Math.random() * 32; dp[i * 3 + 1] = -7 + Math.random() * 14; dp[i * 3 + 2] = -6 + Math.random() * 8;
      dr[i] = Math.random();
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    dustGeo.setAttribute('aRand', new THREE.BufferAttribute(dr, 1));
    const dustU = { uTime: { value: 0 }, uSize: { value: 22 * dpr }, uOn: { value: reduced ? 1 : 0 }, uInk: { value: new THREE.Color(COLORS.dust) } };
    const dustMat = new THREE.ShaderMaterial({ ...common, uniforms: dustU, vertexShader: dustVert, fragmentShader: dustFrag });
    const dust = new THREE.Points(dustGeo, dustMat);
    dust.frustumCulled = false;
    scene.add(dust);

    // Camera: fit the emblem into the focus region and centre it there.
    function resize() {
      const w = container.clientWidth, h = container.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const f = getFocus(w, h);
      const wpp = Math.max(FIT_W / f.w, FIT_H / f.h);    // world units per CSS px at the emblem's depth
      const dist = (wpp * h) / (2 * TAN15);
      const ox = -(f.cx - w / 2) * wpp, oy = (f.cy - h / 2) * wpp;
      camera.position.set(ox, oy, dist);
      camera.lookAt(ox, oy, 0);
      camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    // Pointer: the light rides on the plane z = 2.6; the push and spotlight act on the emblem plane z = 0.
    const ndc = new THREE.Vector2(), ray = new THREE.Raycaster();
    const lightPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.6);
    const emblemPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hit = new THREE.Vector3(), cursorTarget = new THREE.Vector3();
    let pointerOn = false, lastTouch = 0, ready = false, pulse = 0;
    const toNdc = (e, out) => {
      const r = container.getBoundingClientRect();
      return out.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };
    const onMove = e => {
      toNdc(e, ndc); pointerOn = true;
      if (e.pointerType === 'touch') lastTouch = performance.now();
    };
    const onDown = e => { onMove(e); if (!reduced && ready) pulse = 1; };   // a press flares the push for a moment
    const onLeave = () => { pointerOn = false; };
    eventTarget.addEventListener('pointermove', onMove);
    eventTarget.addEventListener('pointerdown', onDown);
    eventTarget.addEventListener('pointerleave', onLeave);

    // On phones, tilting the device turns the emblem with it.
    const phone = reduced ? null : trackPhoneTilt({ tapTarget: container, onState: onTiltState });
    let tiltMix = 0, lean = 0, pitch = 0;

    // Only render while the hero is on screen.
    let visible = true;
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    });
    io.observe(container);

    // Also stop when the browser tab is in the background.
    const onVis = () => {
      visible = !document.hidden && container.getBoundingClientRect().bottom > 0;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    document.addEventListener('visibilitychange', onVis);

    const light = U.uLight.value, lightTarget = new THREE.Vector3(), cursor = U.uCursor.value;
    const ease = (dt, rate) => 1 - Math.exp(-dt * rate);
    const t0 = performance.now();
    let last = t0, spinSpeed = 0, spinPhase = 0;

    function frame(now) {
      raf = 0;
      if (!visible || disposed) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const t = (now - t0) / 1000;

      const assemble = reduced ? 1 : Math.min(1, t / 2.8);
      U.uAssemble.value = assemble;
      if (!ready && assemble > 0.55) { ready = true; onReady?.(); }

      if (lastTouch && now - lastTouch > 1500) { pointerOn = false; lastTouch = 0; }
      let cursorOnEmblem = false;
      if (pointerOn) {
        ray.setFromCamera(ndc, camera);
        if (ray.ray.intersectPlane(lightPlane, hit)) lightTarget.copy(hit);
        if (ray.ray.intersectPlane(emblemPlane, hit)) { cursorTarget.copy(hit); cursorOnEmblem = true; }
      } else {
        lightTarget.set(1.9 * Math.sin(0.45 * t), 0.5 + 0.8 * Math.cos(0.33 * t), 2.6);
      }

      if (!reduced) {
        // Movement: side-to-side sway, a slow breathing tilt and a gentle float. The cursor never steers it.
        spinSpeed += ((assemble >= 1 ? (Math.PI * 2) / SPIN_SECONDS : 0) - spinSpeed) * ease(dt, 0.8);
        spinPhase = (spinPhase + spinSpeed * dt) % (Math.PI * 2);
        const { tilt } = phone;
        tiltMix += ((tilt.active ? 1 : 0) - tiltMix) * ease(dt, 2);
        lean += (tilt.lean - lean) * ease(dt, 8);
        pitch += (tilt.pitch - pitch) * ease(dt, 8);
        const sway = THREE.MathUtils.lerp(1, TILT_SWAY, tiltMix);
        U.uSpin.value = THREE.MathUtils.degToRad(SPIN_RANGE / 2) * Math.sin(spinPhase) * sway + lean * tiltMix;
        U.uTilt.value = TILT + 0.06 * Math.sin(t * 0.37) + pitch * tiltMix;
        U.uFloat.value = 0.06 * Math.sin(t * 0.6);

        const live = ready && cursorOnEmblem ? 1 : 0;
        cursor.lerp(cursorTarget, ease(dt, 9));
        pulse *= Math.exp(-dt * 3);
        U.uPush.value += (live * (1 + pulse * 1.6) - U.uPush.value) * ease(dt, 6);
        U.uSpot.value += (live - U.uSpot.value) * ease(dt, 5);

        lightU.uOn.value += (Math.min(1, 1.6 * assemble) - lightU.uOn.value) * ease(dt, 4);
        dustU.uOn.value += (1 - dustU.uOn.value) * ease(dt, 0.8);
        if (t >= 2.5 && t <= 4.7) {
          const s = (t - 2.5) / 2.2;
          U.uShine.value = 2.8 - (1 - (1 - s) * (1 - s)) * 7.4;
        } else U.uShine.value = 99;
        if (t >= 4.8) {
          const k = (t - 4.8) % 4.2;
          U.uGlint.value = k < 0.9 ? THREE.MathUtils.lerp(minX - 0.15, maxX + 0.15, k / 0.9) : -9;
        }
        light.lerp(lightTarget, ease(dt, 5));
      } else {
        light.copy(lightTarget);
        if (cursorOnEmblem) cursor.copy(cursorTarget);
        U.uSpot.value = cursorOnEmblem ? 1 : 0;
      }
      lightGeo.attributes.position.array.set([light.x, light.y, light.z]);
      lightGeo.attributes.position.needsUpdate = true;
      const tm = reduced ? 0 : t;
      U.uTime.value = tm; dustU.uTime.value = tm;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    cleanup = () => {
      phone?.dispose();
      ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis);
      eventTarget.removeEventListener('pointermove', onMove);
      eventTarget.removeEventListener('pointerdown', onDown);
      eventTarget.removeEventListener('pointerleave', onLeave);
      [geo, dustGeo, lightGeo, bustMat, dustMat, lightMat].forEach(o => o.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }

  return () => {
    disposed = true;
    abort.abort();
    if (raf) cancelAnimationFrame(raf);
    worker?.terminate();
    cleanup();
  };
}
