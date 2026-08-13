export function createVec(x = 0, y = 0) {
  return { x, y };
}

export function addVec(v1, v2) {
  return { x: v1.x + v2.x, y: v1.y + v2.y };
}

export function subVec(v1, v2) {
  return { x: v1.x - v2.x, y: v1.y - v2.y };
}

export function scaleVec(v, s) {
  return { x: v.x * s, y: v.y * s };
}

export function distVec(v1, v2) {
  const dx = v1.x - v2.x;
  const dy = v1.y - v2.y;
  return Math.hypot(dx, dy);
}

export function lenVec(v) {
  return Math.hypot(v.x, v.y);
}

export function normVec(v) {
  const len = lenVec(v);
  if (len === 0) return { x: 0, y: 0 };
  return { x: v.x / len, y: v.y / len };
}

export function dotVec(v1, v2) {
  return v1.x * v2.x + v1.y * v2.y;
}

export function lerpVec(v1, v2, t) {
  return {
    x: v1.x + (v2.x - v1.x) * t,
    y: v1.y + (v2.y - v1.y) * t
  };
}

export default {
  createVec,
  addVec,
  subVec,
  scaleVec,
  distVec,
  lenVec,
  normVec,
  dotVec,
  lerpVec
};
