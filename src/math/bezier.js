export function quadraticPoint(p0, p1, p2, t) {
  const oneMinusT = 1 - t;
  return {
    x: oneMinusT * oneMinusT * p0.x + 2 * oneMinusT * t * p1.x + t * t * p2.x,
    y: oneMinusT * oneMinusT * p0.y + 2 * oneMinusT * t * p1.y + t * t * p2.y
  };
}

export function cubicPoint(p0, p1, p2, p3, t) {
  const oneMinusT = 1 - t;
  const oneMinusT2 = oneMinusT * oneMinusT;
  const t2 = t * t;
  return {
    x:
      oneMinusT2 * oneMinusT * p0.x +
      3 * oneMinusT2 * t * p1.x +
      3 * oneMinusT * t2 * p2.x +
      t2 * t * p3.x,
    y:
      oneMinusT2 * oneMinusT * p0.y +
      3 * oneMinusT2 * t * p1.y +
      3 * oneMinusT * t2 * p2.y +
      t2 * t * p3.y
  };
}

export function q2c(p0, p1, p2) {
  return {
    cp1: {
      x: p0.x + (2 / 3) * (p1.x - p0.x),
      y: p0.y + (2 / 3) * (p1.y - p0.y)
    },
    cp2: {
      x: p2.x + (2 / 3) * (p1.x - p2.x),
      y: p2.y + (2 / 3) * (p1.y - p2.y)
    }
  };
}

export function splitQuadratic(p0, p1, p2, t = 0.5) {
  const p01 = { x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t };
  const p12 = { x: p1.x + (p2.x - p1.x) * t, y: p1.y + (p2.y - p1.y) * t };
  const pMid = { x: p01.x + (p12.x - p01.x) * t, y: p01.y + (p12.y - p01.y) * t };
  return {
    left: [p0, p01, pMid],
    right: [pMid, p12, p2]
  };
}

export default {
  quadraticPoint,
  cubicPoint,
  q2c,
  splitQuadratic
};
