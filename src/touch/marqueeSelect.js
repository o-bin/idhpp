import { computeContourBBox } from '../math/bbox.js';
import { editorStore } from '../state/editorStore.js';

export function evaluateMarqueeSelection(glyph, p0, p1) {
  if (!glyph || !glyph.contours || glyph.contours.length === 0) return;

  const box = {
    xMin: Math.min(p0.x, p1.x),
    xMax: Math.max(p0.x, p1.x),
    yMin: Math.min(p0.y, p1.y),
    yMax: Math.max(p0.y, p1.y)
  };

  // Must drag a box of significant size (at least 30x30 font units)
  if (Math.abs(box.xMax - box.xMin) < 30 || Math.abs(box.yMax - box.yMin) < 30) {
    return;
  }

  // Strict containment only (matches fonteditor: isBoundingBoxCross === 3)
  const enclosedContours = [];
  glyph.contours.forEach((c, idx) => {
    const cBox = computeContourBBox(c);
    const isStrictlyEnclosed =
      box.xMin <= cBox.xMin &&
      box.xMax >= cBox.xMax &&
      box.yMin <= cBox.yMin &&
      box.yMax >= cBox.yMax;

    if (isStrictlyEnclosed) {
      enclosedContours.push(idx);
    }
  });

  if (enclosedContours.length === glyph.contours.length && glyph.contours.length > 1) {
    editorStore.selectAll();
  } else if (enclosedContours.length === 1) {
    editorStore.setSelection(enclosedContours[0], -1);
  } else if (enclosedContours.length > 1) {
    editorStore.selectAll();
  }
}

export default {
  evaluateMarqueeSelection
};
