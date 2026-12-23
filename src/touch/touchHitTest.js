import { distVec } from '../math/vector.js';

export function hitTestNodes(screenPt, viewport, contours, maxDist = 9, activeContourIndices = null) {
  if (!contours || contours.length === 0) return null;
  let closestDist = Infinity;
  let closestResult = null;

  // 1. If active contours are given, check their nodes first
  if (activeContourIndices && activeContourIndices.length > 0) {
    for (const cIdx of activeContourIndices) {
      const contour = contours[cIdx];
      if (!contour) continue;
      for (let pIdx = 0; pIdx < contour.length; pIdx++) {
        const pt = contour[pIdx];
        const scr = viewport.fontToScreen(pt);
        const d = distVec(screenPt, scr);
        if (d <= maxDist && d < closestDist) {
          closestDist = d;
          closestResult = {
            type: 'node',
            contourIndex: cIdx,
            pointIndex: pIdx,
            point: pt,
            distance: d
          };
        }
      }
    }
    if (closestResult) return closestResult;
  }

  // 2. Check all contours top to bottom
  for (let cIdx = contours.length - 1; cIdx >= 0; cIdx--) {
    const contour = contours[cIdx];
    if (!contour) continue;
    for (let pIdx = 0; pIdx < contour.length; pIdx++) {
      const pt = contour[pIdx];
      const scr = viewport.fontToScreen(pt);
      const d = distVec(screenPt, scr);
      if (d <= maxDist && d < closestDist) {
        closestDist = d;
        closestResult = {
          type: 'node',
          contourIndex: cIdx,
          pointIndex: pIdx,
          point: pt,
          distance: d
        };
      }
    }
  }
  return closestResult;
}

function distToSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

export function hitTestContour(screenPt, viewport, contours, maxStrokeDist = 9) {
  if (!contours || contours.length === 0) return -1;
  const fontPt = viewport.screenToFont(screenPt);

  // 1. Direct interior hit test (searching from topmost contour to bottommost)
  for (let i = contours.length - 1; i >= 0; i--) {
    const c = contours[i];
    if (c && c.length >= 3 && isPointInsideContour(fontPt, c)) {
      return i;
    }
  }

  // 2. Proximity to stroke / contour segments (closest segment wins)
  let closestDist = Infinity;
  let closestIndex = -1;

  for (let i = contours.length - 1; i >= 0; i--) {
    const c = contours[i];
    if (!c || c.length === 0) continue;
    for (let j = 0; j < c.length; j++) {
      const p1 = viewport.fontToScreen(c[j]);
      const p2 = viewport.fontToScreen(c[(j + 1) % c.length]);
      const d = distToSegment(screenPt, p1, p2);
      if (d <= maxStrokeDist && d < closestDist) {
        closestDist = d;
        closestIndex = i;
      }
    }
  }

  return closestIndex;
}

export function isPointInsideContour(pt, contour) {
  if (!contour || contour.length < 3) return false;
  let inside = false;
  for (let i = 0, j = contour.length - 1; i < contour.length; j = i++) {
    const xi = contour[i].x;
    const yi = contour[i].y;
    const xj = contour[j].x;
    const yj = contour[j].y;
    const intersect = yi > pt.y !== yj > pt.y && pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export default {
  hitTestNodes,
  hitTestContour,
  isPointInsideContour
};
