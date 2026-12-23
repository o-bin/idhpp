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

  // Must drag a box of at least minimal size (10x10 font units)
  if (Math.abs(box.xMax - box.xMin) < 10 || Math.abs(box.yMax - box.yMin) < 10) {
    return;
  }

  const enclosedContours = [];
  glyph.contours.forEach((c, idx) => {
    if (!c || c.length === 0) return;
    const cBox = computeContourBBox(c);

    // Contours that overlap with or are enclosed by the marquee box
    const overlaps = !(
      cBox.xMax < box.xMin ||
      cBox.xMin > box.xMax ||
      cBox.yMax < box.yMin ||
      cBox.yMin > box.yMax
    );

    if (overlaps) {
      enclosedContours.push(idx);
    }
  });

  if (enclosedContours.length === 0) {
    editorStore.clearSelection();
  } else if (enclosedContours.length === 1) {
    editorStore.setSelection(enclosedContours[0], -1);
  } else if (enclosedContours.length === glyph.contours.length) {
    editorStore.selectAll();
  } else {
    // Select strictly the enclosed/intersecting contours only!
    editorStore.setSelectedContours(enclosedContours);
  }
}

export default {
  evaluateMarqueeSelection
};
