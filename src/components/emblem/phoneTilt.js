// Phone tilt (gyroscope) input for the hero emblem. Does nothing on desktops and tablets.
const DEG = Math.PI / 180;
const RECENTER = 0.15;   // per second: however the phone is held slowly becomes the new "straight on"
const LEAN_GAIN = 1.7, PITCH_GAIN = 1.1;
const MAX_LEAN = 50 * DEG, MAX_PITCH = 28 * DEG;

const clamp = (v, m) => Math.max(-m, Math.min(m, v));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

const isPhone = () =>
  matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;

/**
 * Returns { tilt, dispose }. tilt = { active, lean, pitch } in radians, updated live.
 * tapTarget: iPhones only share motion data after a tap, so tapping this element asks for it.
 * onState: 'ask' (iPhone, waiting for that tap) or 'on' (motion data is arriving).
 */
export function trackPhoneTilt({ tapTarget, onState }) {
  const tilt = { active: false, lean: 0, pitch: 0 };
  if (!isPhone() || typeof DeviceOrientationEvent === 'undefined') return { tilt, dispose() {} };

  let zeroLean = 0, zeroPitch = 0, last = 0, lastAngle = null;

  const onOrient = (e) => {
    if (e.beta == null || e.gamma == null) return;
    // Work from the direction of gravity rather than raw angles, which jump when a phone is held upright.
    const b = e.beta * DEG, g = e.gamma * DEG;
    const gx = -Math.cos(b) * Math.sin(g), gy = Math.sin(b), gz = Math.cos(b) * Math.cos(g);
    const angle = screen.orientation?.angle ?? window.orientation ?? 0;
    const s = Math.sin(angle * DEG), c = Math.cos(angle * DEG);
    const x = gx * c - gy * s, y = gx * s + gy * c;   // device axes -> screen axes
    const lean = Math.asin(clamp(-x, 1)), pitch = Math.atan2(y, gz);

    const now = performance.now();
    if (!tilt.active || angle !== lastAngle || now - last > 1000) {
      zeroLean = lean; zeroPitch = pitch;
    } else {
      const k = 1 - Math.exp(-((now - last) / 1000) * RECENTER);
      zeroLean += (lean - zeroLean) * k;
      zeroPitch += wrap(pitch - zeroPitch) * k;
    }
    last = now; lastAngle = angle;
    tilt.lean = clamp((lean - zeroLean) * LEAN_GAIN, MAX_LEAN);
    tilt.pitch = clamp(wrap(pitch - zeroPitch) * PITCH_GAIN, MAX_PITCH);
    if (!tilt.active) { tilt.active = true; onState?.('on'); }
  };
  window.addEventListener('deviceorientation', onOrient);

  const needsTap = typeof DeviceOrientationEvent.requestPermission === 'function';
  const onTap = () => {
    tapTarget.removeEventListener('click', onTap);
    if (!tilt.active) DeviceOrientationEvent.requestPermission().catch(() => {});
  };
  if (needsTap) {
    tapTarget.addEventListener('click', onTap);
    onState?.('ask');
  }

  return {
    tilt,
    dispose() {
      window.removeEventListener('deviceorientation', onOrient);
      tapTarget.removeEventListener('click', onTap);
    },
  };
}
