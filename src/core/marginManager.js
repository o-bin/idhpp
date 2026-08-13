import { fontStore } from '../state/fontStore.js';
import { historyStore } from '../state/historyStore.js';
import { computeGlyphBBox } from '../math/bbox.js';
import { translateContours } from './pathTransform.js';

export function getGlyphMargins(glyph) {
  if (!glyph || !glyph.contours || glyph.contours.length === 0) {
    return {
      leftSideBearing: 0,
      rightSideBearing: glyph?.advanceWidth || 512,
      advanceWidth: glyph?.advanceWidth || 512,
      width: 0
    };
  }

  const box = computeGlyphBBox(glyph.contours);
  const lsb = box.xMin;
  const adv = glyph.advanceWidth || 512;
  const rsb = adv - box.xMax;

  return {
    leftSideBearing: Math.round(lsb),
    rightSideBearing: Math.round(rsb),
    advanceWidth: Math.round(adv),
    width: Math.round(box.width)
  };
}

export function setLeftSideBearing(glyphIndex, targetLSB) {
  const font = fontStore.getFont();
  if (!font || !font.glyf || !font.glyf[glyphIndex]) return;

  const glyph = font.glyf[glyphIndex];
  if (!glyph.contours || glyph.contours.length === 0) return;

  historyStore.pushState();
  const box = computeGlyphBBox(glyph.contours);
  const currentLSB = box.xMin;
  const deltaX = targetLSB - currentLSB;

  glyph.contours = translateContours(glyph.contours, deltaX, 0);
  glyph.leftSideBearing = targetLSB;
  fontStore.updateGlyph(glyphIndex, glyph);
}

export function setRightSideBearing(glyphIndex, targetRSB) {
  const font = fontStore.getFont();
  if (!font || !font.glyf || !font.glyf[glyphIndex]) return;

  const glyph = font.glyf[glyphIndex];
  historyStore.pushState();

  if (glyph.contours && glyph.contours.length > 0) {
    const box = computeGlyphBBox(glyph.contours);
    glyph.advanceWidth = Math.round(box.xMax + targetRSB);
  } else {
    glyph.advanceWidth = Math.round(targetRSB);
  }
  fontStore.updateGlyph(glyphIndex, glyph);
}

export function setAdvanceWidth(glyphIndex, newAdvanceWidth) {
  const font = fontStore.getFont();
  if (!font || !font.glyf || !font.glyf[glyphIndex]) return;

  const glyph = font.glyf[glyphIndex];
  historyStore.pushState();
  glyph.advanceWidth = Math.max(0, Math.round(newAdvanceWidth));
  fontStore.updateGlyph(glyphIndex, glyph);
}

export default {
  getGlyphMargins,
  setLeftSideBearing,
  setRightSideBearing,
  setAdvanceWidth
};
