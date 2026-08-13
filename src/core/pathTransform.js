import { computeGlyphBBox } from '../math/bbox.js';

export function translateContours(contours, dx, dy) {
  if (!contours) return [];
  return contours.map(contour => {
    return contour.map(pt => ({
      ...pt,
      x: Math.round(pt.x + dx),
      y: Math.round(pt.y + dy)
    }));
  });
}

export function scaleContours(contours, scaleX, scaleY, originX = 0, originY = 0) {
  if (!contours) return [];
  return contours.map(contour => {
    return contour.map(pt => ({
      ...pt,
      x: Math.round(originX + (pt.x - originX) * scaleX),
      y: Math.round(originY + (pt.y - originY) * scaleY)
    }));
  });
}

export function flipContoursHorizontal(contours) {
  const box = computeGlyphBBox(contours);
  const midX = (box.xMin + box.xMax) / 2;
  return contours.map(contour => {
    return contour.map(pt => ({
      ...pt,
      x: Math.round(2 * midX - pt.x)
    })).reverse();
  });
}

export function flipContoursVertical(contours) {
  const box = computeGlyphBBox(contours);
  const midY = (box.yMin + box.yMax) / 2;
  return contours.map(contour => {
    return contour.map(pt => ({
      ...pt,
      y: Math.round(2 * midY - pt.y)
    })).reverse();
  });
}

export function rotateContours(contours, angleDeg = 90) {
  if (!contours || contours.length === 0) return [];
  const box = computeGlyphBBox(contours);
  const cx = (box.xMin + box.xMax) / 2;
  const cy = (box.yMin + box.yMax) / 2;
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  return contours.map(contour => {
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

export default {
  translateContours,
  scaleContours,
  flipContoursHorizontal,
  flipContoursVertical,
  rotateContours,
  reverseContour
};
