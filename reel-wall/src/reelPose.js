// The whole animation lives in this one pure function.
// Angle is in degrees: 0 = far centre of the ring, ±180 = the card nearest the camera.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a * (1 - t) + b * t;
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const norm360 = (a) => ((a % 360) + 360) % 360;
const rad = (d) => (d * Math.PI) / 180;

export const COLLAPSED = { radius: 460, tilt: -22, roll: -20, perspective: 1000, scale: 0.52 };
export const EXPANDED = { radius: 1800, tilt: 0, roll: 0, perspective: 450, scale: 2.3 };
export const DEAL_SPAN = 0.4; // share of the formation each card spends swinging out
export const STACK_ANGLE = 180; // the waiting stack sits at the front of the ring

// expansion 0..1 -> radius, tilt, roll, perspective and card scale
export function sceneAt(expansion) {
  const t = clamp(expansion);
  const o = {};
  for (const k of Object.keys(COLLAPSED)) o[k] = lerp(COLLAPSED[k], EXPANDED[k], t);
  return o;
}

// How far along its swing a card is. `order` (0..1) is its place in the deal.
export function dealProgress(order, formation) {
  const start = order * (1 - DEAL_SPAN);
  return easeOutCubic(clamp((formation - start) / DEAL_SPAN));
}

// scene = { radius, scale, perspective, order? }  (order defaults to the angle's place around the ring)
export function reelPose(angle, formation, scene) {
  const rest = norm360(angle);
  const p = dealProgress(scene.order ?? rest / 360, formation);
  const a = STACK_ANGLE + (rest - STACK_ANGLE) * p; // swings out from the stack to its slot
  const r = rad(a);
  const x = -Math.sin(r) * scene.radius || 0;
  const z = -Math.cos(r) * scene.radius || 0;
  return {
    x,
    y: (1 - p) * scene.radius * 0.06, // dealt cards rise a little as they land
    z,
    yaw: a,
    scale: scene.scale,
    appear: clamp(p * 4), // fades in so the waiting stack is never visible
    behindCamera: z > scene.perspective * 0.85, // hidden at the back of the cylinder; safe to recycle
  };
}
