import { computeGlyphBBox, computeContourBBox, computeSubsetBBox } from '../math/bbox.js';

function getTargetInfo(contours, target) {
  const isArray = Array.isArray(target);
  const isSubset = isArray && target.length > 0;
  const isSingle = !isArray && typeof target === 'number' && target >= 0 && contours[target];

  let box;
  if (isSubset) {
    box = computeSubsetBBox(contours, target);
  } else if (isSingle) {
    box = computeContourBBox(contours[target]);
  } else {
    box = computeGlyphBBox(contours);
  }

  const isTarget = idx => {
    if (isSubset) return target.includes(idx);
    if (isSingle) return idx === target;
    return true;
  };

  return { box, isTarget };
}

export function translateContours(contours, dx, dy, target = -1) {
  if (!contours) return [];
  const { isTarget } = getTargetInfo(contours, target);
  return contours.map((contour, idx) => {
    if (!isTarget(idx)) return contour;
    return contour.map(pt => ({
      ...pt,
      x: Math.round(pt.x + dx),
      y: Math.round(pt.y + dy)
    }));
  });
}

export function scaleContours(contours, scaleX, scaleY, originX = 0, originY = 0, target = -1) {
  if (!contours) return [];
  const { isTarget } = getTargetInfo(contours, target);
  return contours.map((contour, idx) => {
    if (!isTarget(idx)) return contour;
    return contour.map(pt => ({
      ...pt,
      x: Math.round(originX + (pt.x - originX) * scaleX),
      y: Math.round(originY + (pt.y - originY) * scaleY)
    }));
  });
}

export function flipContoursHorizontal(contours, target = -1) {
  if (!contours || contours.length === 0) return [];
  const { box, isTarget } = getTargetInfo(contours, target);
  const midX = (box.xMin + box.xMax) / 2;

  return contours.map((contour, idx) => {
    if (!isTarget(idx)) return contour;
    return contour.map(pt => ({
      ...pt,
      x: Math.round(2 * midX - pt.x)
    })).reverse();
  });
}

export function flipContoursVertical(contours, target = -1) {
  if (!contours || contours.length === 0) return [];
  const { box, isTarget } = getTargetInfo(contours, target);
  const midY = (box.yMin + box.yMax) / 2;

  return contours.map((contour, idx) => {
    if (!isTarget(idx)) return contour;
    return contour.map(pt => ({
      ...pt,
      y: Math.round(2 * midY - pt.y)
    })).reverse();
  });
}

export function rotateContours(contours, angleDeg = 15, target = -1) {
  if (!contours || contours.length === 0) return [];
  let angle = angleDeg;
  let t = target;

  if (arguments.length === 2 && typeof angleDeg !== 'number') {
    t = angleDeg;
    angle = 15;
  }

  angle = Math.max(-90, Math.min(90, angle));

  const { box, isTarget } = getTargetInfo(contours, t);
  const cx = (box.xMin + box.xMax) / 2;
  const cy = (box.yMin + box.yMax) / 2;
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  return contours.map((contour, idx) => {
    if (!isTarget(idx)) return contour;
    return contour.map(pt => {
      const rx = pt.x - cx;
      const ry = pt.y - cy;
      return {
        ...pt,
        x: Math.round(cx + rx * cos - ry * sin),
        y: Math.round(cy + rx * sin + ry * cos)
      };
    });
  });
}

export function reverseContour(contour) {
  if (!contour || contour.length === 0) return [];
  return [...contour].reverse();
}

export function reverseContourWinding(contours, target = -1) {
  if (!contours || contours.length === 0) return [];
  const { isTarget } = getTargetInfo(contours, target);
  return contours.map((contour, idx) => {
    if (!isTarget(idx)) return contour;
    return [...contour].reverse();
  });
}

export default {
  translateContours,
  scaleContours,
  flipContoursHorizontal,
  flipContoursVertical,
  rotateContours,
  reverseContour,
  reverseContourWinding
};
