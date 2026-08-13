import { TOUCH_CONFIG } from '../constants/config.js';
import { distVec } from '../math/vector.js';

export function hitTestNodes(screenPt, viewport, contours) {
  if (!contours || contours.length === 0) return null;

  const hitRadius = TOUCH_CONFIG.TOUCH_HIT_RADIUS_PX;
  let closestDist = Infinity;
  let closestResult = null;

  for (let cIdx = 0; cIdx < contours.length; cIdx++) {
    const contour = contours[cIdx];
    for (let pIdx = 0; pIdx < contour.length; pIdx++) {
      const pt = contour[pIdx];
      const scr = viewport.fontToScreen(pt);
      const d = distVec(screenPt, scr);

      if (d <= hitRadius && d < closestDist) {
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

export function hitTestContour(screenPt, viewport, contours) {
  if (!contours || contours.length === 0) return -1;
  const fontPt = viewport.screenToFont(screenPt);

  for (let i = 0; i < contours.length; i++) {
    if (isPointInsideContour(fontPt, contours[i])) {
      return i;
    }
  }
  return -1;
}

function isPointInsideContour(pt, contour) {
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
  hitTestContour
};
