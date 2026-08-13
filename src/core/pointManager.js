import { fontStore } from '../state/fontStore.js';
import { historyStore } from '../state/historyStore.js';
import { editorStore } from '../state/editorStore.js';
import { computeContourBBox } from '../math/bbox.js';

export function deleteSelectedPoint(glyphIndex, contourIndex, pointIndex) {
  const font = fontStore.getFont();
  if (!font || !font.glyf || !font.glyf[glyphIndex]) return false;
  const glyph = font.glyf[glyphIndex];
  if (!glyph.contours || !glyph.contours[contourIndex]) return false;
  const contour = glyph.contours[contourIndex];
  if (pointIndex < 0 || pointIndex >= contour.length) return false;

  historyStore.pushState();
  if (contour.length <= 2) {
    glyph.contours.splice(contourIndex, 1);
    editorStore.clearSelection();
  } else {
    glyph.contours[contourIndex] = contour.filter((_, idx) => idx !== pointIndex);
    const newLength = glyph.contours[contourIndex].length;
    const nextPtIdx = pointIndex >= newLength ? newLength - 1 : pointIndex;
    editorStore.setSelection(contourIndex, nextPtIdx);
  }
  fontStore.updateGlyph(glyphIndex, glyph);
  return true;
}

export function insertPointAfter(glyphIndex, contourIndex, pointIndex) {
  const font = fontStore.getFont();
  if (!font || !font.glyf || !font.glyf[glyphIndex]) return false;
  const glyph = font.glyf[glyphIndex];
  if (!glyph.contours || !glyph.contours[contourIndex]) return false;
  const contour = glyph.contours[contourIndex];
  if (pointIndex < 0 || pointIndex >= contour.length) return false;

  historyStore.pushState();
  const cur = contour[pointIndex];
  const next = contour[(pointIndex + 1) % contour.length];
  const midpoint = {
    x: Math.round((cur.x + next.x) / 2),
    y: Math.round((cur.y + next.y) / 2),
    onCurve: true
  };
  const updatedContour = [...contour];
  updatedContour.splice(pointIndex + 1, 0, midpoint);
  glyph.contours[contourIndex] = updatedContour;
  editorStore.setSelection(contourIndex, pointIndex + 1);
  fontStore.updateGlyph(glyphIndex, glyph);
  return true;
}

export function setPointAsStart(glyphIndex, contourIndex, pointIndex) {
  const font = fontStore.getFont();
  if (!font || !font.glyf || !font.glyf[glyphIndex]) return false;
  const glyph = font.glyf[glyphIndex];
  if (!glyph.contours || !glyph.contours[contourIndex]) return false;
  const contour = glyph.contours[contourIndex];
  if (pointIndex <= 0 || pointIndex >= contour.length) return false;

  historyStore.pushState();
  glyph.contours[contourIndex] = contour.slice(pointIndex).concat(contour.slice(0, pointIndex));
  editorStore.setSelection(contourIndex, 0);
  fontStore.updateGlyph(glyphIndex, glyph);
  return true;
}

export function togglePointCurve(glyphIndex, contourIndex, pointIndex) {
  const font = fontStore.getFont();
  if (!font || !font.glyf || !font.glyf[glyphIndex]) return false;
  const glyph = font.glyf[glyphIndex];
  if (!glyph.contours || !glyph.contours[contourIndex]) return false;
  const contour = glyph.contours[contourIndex];
  if (pointIndex < 0 || pointIndex >= contour.length) return false;

  historyStore.pushState();
  glyph.contours[contourIndex] = contour.map((pt, idx) => (idx === pointIndex ? { ...pt, onCurve: !pt.onCurve } : { ...pt }));
  fontStore.updateGlyph(glyphIndex, glyph);
  return true;
}

export function mirrorPoint(glyphIndex, contourIndex, pointIndex, axis = 'x') {
  const font = fontStore.getFont();
  if (!font || !font.glyf || !font.glyf[glyphIndex]) return false;
  const glyph = font.glyf[glyphIndex];
  if (!glyph.contours || !glyph.contours[contourIndex]) return false;
  const contour = glyph.contours[contourIndex];
  if (pointIndex < 0 || pointIndex >= contour.length) return false;

  historyStore.pushState();
  const box = computeContourBBox(contour);
  const midX = (box.xMin + box.xMax) / 2;
  const midY = (box.yMin + box.yMax) / 2;

  glyph.contours[contourIndex] = contour.map((pt, idx) => {
    if (idx === pointIndex) {
      return {
        ...pt,
        x: axis === 'x' ? Math.round(2 * midX - pt.x) : pt.x,
        y: axis === 'y' ? Math.round(2 * midY - pt.y) : pt.y
      };
    }
    return pt;
  });
  fontStore.updateGlyph(glyphIndex, glyph);
  return true;
}

export default {
  deleteSelectedPoint,
  insertPointAfter,
  setPointAsStart,
  togglePointCurve,
  mirrorPoint
};
