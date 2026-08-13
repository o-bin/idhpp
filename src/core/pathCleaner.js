import { fontStore } from '../state/fontStore.js';
import { historyStore } from '../state/historyStore.js';

export function ceilContourPoints(contour) {
  if (!contour) return [];
  return contour.map(pt => ({
    ...pt,
    x: Math.round(pt.x),
    y: Math.round(pt.y)
  }));
}

export function reduceContour(contour) {
  if (!contour || contour.length <= 2) return contour;
  const result = [];
  const len = contour.length;

  for (let i = 0; i < len; i++) {
    const cur = contour[i];
    const next = contour[(i + 1) % len];

    // Remove exact duplicate adjacent points
    if (Math.round(cur.x) === Math.round(next.x) && Math.round(cur.y) === Math.round(next.y)) {
      continue;
    }
    result.push({
      ...cur,
      x: Math.round(cur.x),
      y: Math.round(cur.y)
    });
  }
  return result.length >= 3 ? result : contour;
}

export function cleanGlyphContours(glyphIndex) {
  const font = fontStore.getFont();
  if (!font || !font.glyf || !font.glyf[glyphIndex]) return;

  const glyph = font.glyf[glyphIndex];
  if (!glyph.contours || glyph.contours.length === 0) return;

  historyStore.pushState();
  glyph.contours = glyph.contours
    .map(c => reduceContour(ceilContourPoints(c)))
    .filter(c => c.length >= 3);

  fontStore.updateGlyph(glyphIndex, glyph);
}

export default {
  ceilContourPoints,
  reduceContour,
  cleanGlyphContours
};
