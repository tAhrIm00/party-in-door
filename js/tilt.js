// Reads nods while the phone is held upright against a forehead, in any rotation.
// `facing` is 1 when the screen looks at the ceiling, -1 at the floor and 0 straight ahead.
const RAD = Math.PI / 180;
export function tiltReader() {
  let ready = false;
  return (beta, gamma) => {
    const facing = Math.cos(beta * RAD) * Math.cos(gamma * RAD);
    if (Math.abs(facing) < 0.35) ready = true;
    if (!ready || Math.abs(facing) < 0.7) return null;
    ready = false;
    return facing < 0 ? 'got' : 'pass';
  };
}

// iPhones ask for permission, and only right after a tap.
export async function askForTilt() {
  try { await globalThis.DeviceOrientationEvent?.requestPermission?.(); } catch { /* The buttons still work. */ }
}

// Calls `found` once if this device really reports tilt, and `act` on each nod. Returns a stop function.
export function watchTilt(found, act) {
  const read = tiltReader();
  let seen = false;
  const listen = ({ beta, gamma }) => {
    if (beta === null || gamma === null) return;
    if (!seen) { seen = true; found(); }
    const nod = read(beta, gamma);
    if (nod) act(nod);
  };
  addEventListener('deviceorientation', listen);
  return () => removeEventListener('deviceorientation', listen);
}
