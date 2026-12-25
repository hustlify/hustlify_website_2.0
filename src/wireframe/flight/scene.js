// A camera flight through printed paper. Scroll sets the position; the camera
// eases after it. World: the floor is the program sheet, the far wall is where
// training pages flick past, and the telephone handset hangs between them.
import {
  BufferGeometry, CanvasTexture, Color, CylinderGeometry, DataTexture, DoubleSide, Group,
  LinearFilter, LinearMipmapLinearFilter, Mesh, NoColorSpace, PerspectiveCamera, PlaneGeometry, QuadraticBezierCurve3,
  CatmullRomCurve3, RedFormat, RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, TubeGeometry, Vector2, Vector3,
  WebGLRenderer, LatheGeometry,
} from 'three';
import * as art from './art';

const PAPER = '#f3eee5';
const INK = '#14110d';
const GOLD = '#dda53a';
const SHADE = '#a39c96';
const RED = '#d2261c';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (t, a, b) => clamp((t - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const whip = (t) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2);
const linear = (t) => t;

// t, camera position, look-at point, roll in degrees, easing into this key.
const PATH = [
  [0.0, [0.6, 21, 2.2], [0.4, 0, -1.2], 0, linear],
  [0.07, [0.6, 20, 2.2], [0.4, 0, -1.2], -1, linear],
  [0.25, [0.4, 5.4, 10.8], [2.3, 0, 1.2], -13, smooth],
  [0.42, [2.2, 3.5, 8.4], [3.0, 0, -0.4], -20, linear],
  [0.53, [0.4, 2.3, 5.2], [0.9, 5.4, -16], 7, whip],
  [0.79, [0.9, 2.5, 4.5], [0.9, 5.7, -16], 4, linear],
  [0.9, [2.0, 11.8, 1.6], [0.5, 3.0, -4.6], -12, whip],
  [1.0, [1.7, 11.0, 0.9], [0.3, 3.0, -4.9], -16, linear],
];

const PLATE_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

// Turns a clean drawing into a rough print: noisy edges, dust, dissolve.
const PLATE_FRAGMENT = `
  uniform sampler2D map;
  uniform sampler2D noise;
  uniform vec3 color;
  uniform vec2 grain;
  uniform float opacity, rough, dirt, reveal, blur, seed;
  varying vec2 vUv;
  void main() {
    vec2 g = vUv * grain + seed;
    float fine = texture2D(noise, g).r;
    float wide = texture2D(noise, g * 0.13).r;
    float k;
    if (blur > 0.002) {
      float sum = texture2D(map, vUv).r;
      for (int i = 1; i < 28; i++) {
        float f = float(i);
        vec2 o = sqrt(f / 28.0) * blur * vec2(cos(f * 2.39996), sin(f * 2.39996));
        sum += texture2D(map, vUv + o, 2.0).r;
      }
      k = smoothstep(0.04, 0.85, sum / 28.0);
    } else {
      float e = texture2D(map, vUv).r + (fine - 0.5) * rough + (wide - 0.5) * rough * 0.7;
      float w = clamp(fwidth(e), 0.05, 0.3);
      k = smoothstep(0.5 - w, 0.5 + w, e);
      k *= 1.0 - dirt * smoothstep(0.80, 0.86, fine * 0.55 + wide * 0.55);
    }
    float front = reveal * 1.5 - (vUv.y * 0.75 + wide * 0.45);
    k *= smoothstep(0.0, 0.05, front);
    if (k < 0.004) discard;
    gl_FragColor = vec4(color, k * opacity);
  }`;

// Solid black objects with gritty light on the faces that catch it.
const INK_VERTEX = `
  varying vec3 vN;
  varying vec3 vP;
  void main() {
    vN = normalize(mat3(modelMatrix) * normal);
    vP = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const INK_FRAGMENT = `
  uniform sampler2D noise;
  uniform float seed;
  varying vec3 vN;
  varying vec3 vP;
  void main() {
    float lit = dot(normalize(vN), normalize(vec3(0.72, 0.55, 0.42)));
    float n = texture2D(noise, vP.xy * vec2(0.5, 0.16) + vP.z * 0.31 + seed).r;
    float n2 = texture2D(noise, vP.yz * 0.07 + seed).r;
    float k = step(1.0 - smoothstep(0.58, 1.05, lit) * 0.75, n * 0.75 + n2 * 0.25);
    gl_FragColor = vec4(mix(vec3(0.055, 0.047, 0.036), vec3(0.62, 0.59, 0.55), k), 1.0);
  }`;

function noiseTexture() {
  const size = 256;
  const data = new Uint8Array(size * size);
  let s = 9;
  for (let i = 0; i < data.length; i += 1) {
    s = (s * 16807) % 2147483647;
    data[i] = s & 255;
  }
  const t = new DataTexture(data, size, size, RedFormat);
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

// A coil wound around a path: the telephone cord.
function coil(path, turns, radius, thick) {
  const steps = turns * 12;
  const frames = path.computeFrenetFrames(steps);
  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const p = path.getPointAt(i / steps);
    p.addScaledVector(frames.normals[i], Math.cos(a) * radius);
    p.addScaledVector(frames.binormals[i], Math.sin(a) * radius);
    points.push(p);
  }
  return new TubeGeometry(new CatmullRomCurve3(points), steps, thick, 5);
}

function handset(ink, dots) {
  const group = new Group();
  const add = (geometry, x, y, z, material = ink) => {
    const m = new Mesh(geometry, material);
    m.position.set(x, y, z);
    m.renderOrder = 10;
    group.add(m);
    return m;
  };
  const grip = new QuadraticBezierCurve3(new Vector3(-0.12, 1.75, 0), new Vector3(-0.85, 0, 0), new Vector3(-0.12, -1.75, 0));
  add(new TubeGeometry(grip, 40, 0.4, 14), 0, 0, 0).scale.z = 1.15;
  // Ear and mouth pieces: a flared cup turned to face forward.
  const cup = new LatheGeometry([
    [0, -0.52], [0.5, -0.5], [0.66, -0.3], [0.7, 0.05], [0.86, 0.3], [0.9, 0.5], [0.84, 0.6], [0, 0.6],
  ].map(([x, y]) => new Vector2(x, y)), 36);
  [1.85, -1.85].forEach((y) => {
    const m = add(cup, 0.12, y, 0);
    m.rotation.z = -Math.PI / 2 + (y > 0 ? -0.16 : 0.16);
    [[0, 1], [0.27, 6], [0.52, 12]].forEach(([r, n]) => {
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        const hole = new Mesh(new CylinderGeometry(0.05, 0.05, 0.02, 8), dots);
        hole.position.set(Math.cos(a) * r, 0.605, Math.sin(a) * r);
        hole.renderOrder = 11;
        m.add(hole);
      }
    });
  });
  add(new SphereGeometry(0.2, 12, 10), 0, -2.75, 0);
  // Two wires hold it up, like a load on a crane.
  [[-0.42, 0.0], [0.42, 0.35]].forEach(([x, lean]) => {
    const wire = add(new CylinderGeometry(0.014, 0.014, 26, 4), x + lean * 1.4, 15.4, 0);
    wire.rotation.z = -lean * 0.11;
  });
  add(new CylinderGeometry(0.05, 0.05, 1.05, 6), 0, 2.72, 0).rotation.z = Math.PI / 2;
  add(coil(new CatmullRomCurve3([
    new Vector3(0, -2.7, 0), new Vector3(0.05, -3.5, 0.1), new Vector3(-0.1, -4.35, 0.5), new Vector3(-0.7, -4.72, 1.5),
    new Vector3(-1.9, -4.72, 2.6), new Vector3(-3.6, -4.72, 3.0), new Vector3(-6.5, -4.72, 2.4), new Vector3(-10, -4.72, 3.4),
  ]), 78, 0.17, 0.055), 0, 0, 0);
  return group;
}

const breathe = () => new Promise((done) => setTimeout(done));

export async function createFlight(canvas, { onStage }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(new Color(PAPER).convertLinearToSRGB(), 1);
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const big = small ? 1024 : 2048;
  const mid = small ? 768 : 1280;
  const sharp = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 120);
  const noise = noiseTexture();
  const seed = { value: 0 };
  const trash = [noise];
  const textures = [];

  const logo = new Image();
  logo.src = '/logo-dark.png';
  await Promise.all([logo.decode().catch(() => {}), ...art.FONTS.map((f) => document.fonts.load(f, 'Aa0?').catch(() => {}))]);

  const print = async (drawing) => {
    const t = new CanvasTexture(drawing);
    t.format = RedFormat;
    t.colorSpace = NoColorSpace;
    t.anisotropy = sharp;
    t.minFilter = LinearMipmapLinearFilter;
    renderer.initTexture(t);
    textures.push(t);
    trash.push(t);
    await breathe();
    return t;
  };

  const plate = (map, w, h, order, options = {}) => {
    const { color = INK, rough = 0.55, dirt = 1, opacity = 1, reveal = 1, blur = 0, density = 7 } = options;
    const material = new ShaderMaterial({
      vertexShader: PLATE_VERTEX,
      fragmentShader: PLATE_FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: DoubleSide,
      uniforms: {
        map: { value: map }, noise: { value: noise }, seed,
        color: { value: new Color(color).convertLinearToSRGB() },
        grain: { value: new Vector2(w, h).multiplyScalar(density / 32) },
        opacity: { value: opacity }, rough: { value: rough }, dirt: { value: dirt }, reveal: { value: reveal }, blur: { value: blur },
      },
    });
    const m = new Mesh(new PlaneGeometry(w, h), material);
    m.renderOrder = order;
    trash.push(material, m.geometry);
    scene.add(m);
    return m;
  };
  const flat = (m, x, z, turn = 0) => {
    m.rotation.set(-Math.PI / 2, 0, turn);
    m.position.set(x, 0, z);
    return m;
  };

  const poleArt = await print(art.pole(mid));
  const wingArt = await print(art.wings(mid, logo));

  // Floor. A blank sheet hides the wall's paint where the two meet.
  flat(plate(await print(art.floorPaint(mid)), 26, 26, 2, { color: GOLD, rough: 0.9, dirt: 0.5, density: 4 }), 0.3, 0.6);
  const poleShade = flat(plate(poleArt, 17, 22, 3, { color: SHADE, opacity: 0.62, rough: 0.3, dirt: 0 }), 6.6, -1.5, -0.5);
  const wingShade = flat(plate(wingArt, 19, 10.26, 3, { color: SHADE, opacity: 0.6, rough: 0.3, dirt: 0 }), -4.4, -5.4, 0.2);
  const page = flat(plate(await print(art.programSheet(big)), 24, 24, 4, { density: 9 }), 0, 0.6);
  const backing = flat(plate(await print(art.tower(mid, true)), 10.4, 12.48, 4.5, { color: GOLD, reveal: 0, rough: 0.7, dirt: 0.5 }), 2.9, 2.6, -0.03);
  const building = flat(plate(await print(art.tower(big)), 10.4, 12.48, 5, { reveal: 0, density: 9 }), 2.9, 2.6, -0.03);
  const label = flat(plate(await print(art.tag(mid)), 6.4, 3.2, 6, { reveal: 0 }), -2.6, -2.4, 0.1);
  const words = [];
  for (const word of ['NO', 'NO.', 'YES']) {
    const m = flat(plate(await print(art.shout(mid, word)), 8.6, 6.02, 5, { color: word === 'YES' ? RED : INK }), -1.7, -8.6, -0.12);
    m.visible = false;
    words.push(m);
  }

  // Wall.
  const wall = plate(await print(art.wallPaint(mid)), 46, 27.6, 1, { color: GOLD, rough: 0.9, dirt: 0.5, density: 4 });
  wall.position.set(1.5, 11, -16);
  const pages = [];
  for (const [i, draw] of art.WALL_PAGES.entries()) {
    const m = plate(await print(art.wallPage(mid, draw)), 13, 13, 2, { density: 8 });
    m.position.set(-0.9 + (i % 3) * 0.9, 7.4 + (i % 2) * 0.7, -16);
    m.rotation.z = [0.02, -0.05, 0.03, 0, -0.12, 0.06, -0.03][i];
    m.visible = false;
    pages.push(m);
  }

  // Handset.
  const ink = new ShaderMaterial({ vertexShader: INK_VERTEX, fragmentShader: INK_FRAGMENT, side: DoubleSide, transparent: true, uniforms: { noise: { value: noise }, seed } });
  // `transparent` keeps these in draw order with the printed layers.
  const dots = new ShaderMaterial({ transparent: true, vertexShader: PLATE_VERTEX, fragmentShader: 'void main() { gl_FragColor = vec4(0.72, 0.69, 0.64, 1.0); }' });
  const phone = new Group();
  phone.add(handset(ink, dots));
  phone.children[0].rotation.y = -0.62;
  phone.children[0].position.y = -9;
  scene.add(phone);
  trash.push(ink, dots);

  // Foreground, close to the lens and out of focus as the camera passes it.
  const post = flat(plate(poleArt, 13, 16.9, 20, { rough: 0.3, dirt: 0 }), 6.4, 1.2, -0.42);
  post.position.y = 9.5;

  const pos = new Vector3();
  const look = new Vector3();
  const from = new Vector3();
  let shiftX = 0;
  let shiftY = 0;
  let target = 0;
  let now = -1;
  let stage = -1;
  let last = 0;
  let frame = 0;
  let running = false;
  let boil = 0;

  function pose(t, time) {
    let i = 1;
    while (i < PATH.length - 1 && t > PATH[i][0]) i += 1;
    const [t0, p0, l0, r0] = PATH[i - 1];
    const [t1, p1, l1, r1, ease] = PATH[i];
    const k = ease(span(t, t0, t1));
    pos.fromArray(p0).lerp(from.fromArray(p1), k);
    look.fromArray(l0).lerp(from.fromArray(l1), k);
    // A hand-held drift keeps the still moments alive.
    pos.x += Math.sin(time * 0.5) * 0.05;
    pos.y += Math.sin(time * 0.37 + 1) * 0.04;
    camera.position.copy(pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(look);
    camera.rotateZ(((r0 + (r1 - r0) * k) * Math.PI) / 180);

    building.material.uniforms.reveal.value = span(t, 0.1, 0.27);
    backing.material.uniforms.reveal.value = building.material.uniforms.reveal.value;
    const clear = 1 - smooth(span(t, 0.8, 0.86));
    page.material.uniforms.reveal.value = clear;
    wingShade.material.uniforms.opacity.value = 0.6 * (0.4 + clear * 0.6);
    poleShade.position.x = 6.6 + t * 1.2;
    const near = Math.abs(pos.y - post.position.y);
    post.material.uniforms.blur.value = 0.002 + 0.05 * (1 - span(near, 2, 11));
    post.visible = t < 0.3;

    const drop = span(t, 0.475, 0.575);
    const settle = Math.exp(-drop * 4.2) * Math.cos(drop * 9);
    phone.visible = t > 0.475;
    phone.position.set(2.0, 13.4 + 11 * settle * (1 - drop), -3.2);
    phone.rotation.z = Math.sin(time * 0.9) * 0.018 + 0.34 * settle * (1 - drop) - 0.05;
    phone.rotation.y = Math.sin(time * 0.43) * 0.07;

    const shown = t < 0.47 || t > 0.86 ? -1 : Math.min(pages.length - 1, Math.floor(span(t, 0.5, 0.8) * pages.length));
    pages.forEach((m, n) => { m.visible = n === shown; });
    const said = t < 0.875 ? -1 : Math.min(2, Math.floor(span(t, 0.875, 0.955) * 3));
    words.forEach((m, n) => { m.visible = n === said; });
    label.material.uniforms.reveal.value = span(t, 0.86, 0.95);
    label.position.x = -2.6 - 3 * (1 - smooth(span(t, 0.86, 0.95)));
  }

  function render(ms) {
    const dt = clamp((ms - last) / 1000, 0, 0.25);
    last = ms;
    now = now < 0 ? target : now + (target - now) * (1 - Math.exp(-dt * 7));
    if (Math.abs(target - now) < 0.00005) now = target;
    // Edges re-print eight times a second, like hand-made animation.
    const beat = Math.floor(ms / 125);
    if (beat !== boil) {
      boil = beat;
      seed.value = (beat % 5) * 0.217;
    }
    pose(now, ms / 1000);
    renderer.render(scene, camera);
    const next = now < 0.05 ? 0 : now < 0.475 ? 1 : 2;
    if (next !== stage) {
      stage = next;
      onStage(next);
    }
  }
  function loop(ms) {
    render(ms);
    if (running) frame = requestAnimationFrame(loop);
  }

  // Get every shader and picture onto the graphics card before the first move.
  scene.traverse((o) => { o.frustumCulled = false; });
  renderer.compile(scene, camera);

  return {
    set(t) { target = t; },
    play(on) {
      if (on === running) return;
      running = on;
      cancelAnimationFrame(frame);
      if (on) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    },
    size(w, h) {
      const tall = w / h < 0.9;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = tall ? 61 : 45;
      // Leave room for the words: left on wide screens, below on phones.
      shiftX = tall ? 0 : -0.13 * w;
      shiftY = tall ? 0.13 * h : 0;
      camera.setViewOffset(w, h, shiftX, shiftY, w, h);
      camera.updateProjectionMatrix();
      if (!running) render(performance.now());
    },
    still(t) { target = t; now = t; render(performance.now()); },
    destroy() {
      running = false;
      cancelAnimationFrame(frame);
      scene.traverse((o) => { if (o.geometry instanceof BufferGeometry) o.geometry.dispose(); });
      trash.forEach((x) => x.dispose());
      renderer.dispose();
    },
  };
}
