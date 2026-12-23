import { computeGlyphBBox, computeContourBBox, computeSubsetBBox } from '../math/bbox.js';
import { getBoundingBoxHandles } from '../touch/scaleHitTest.js';
import { editorStore } from '../state/editorStore.js';

export function renderBoundingBox(ctx, viewport, contours, selectedContourIndex) {
  if (!contours || contours.length === 0) return null;
  if (editorStore.selectedPointIndex >= 0) return null;

  let box = null;
  const indices = editorStore.getSelectedContourIndices({ contours });

  if (editorStore.selectedContourIndex === -2 || (indices.length === contours.length && contours.length > 0)) {
    box = computeGlyphBBox(contours);
  } else if (indices.length > 1) {
    box = computeSubsetBBox(contours, indices);
  } else if (indices.length === 1 && contours[indices[0]]) {
    box = computeContourBBox(contours[indices[0]]);
  } else if (selectedContourIndex >= 0 && contours[selectedContourIndex]) {
    box = computeContourBBox(contours[selectedContourIndex]);
  }

  if (!box || box.width === 0 || box.height === 0) return null;

  const minScreen = viewport.fontToScreen({ x: box.xMin, y: box.yMax });
  const maxScreen = viewport.fontToScreen({ x: box.xMax, y: box.yMin });
  const x = Math.min(minScreen.x, maxScreen.x);
  const y = Math.min(minScreen.y, maxScreen.y);
  const w = Math.abs(maxScreen.x - minScreen.x);
  const h = Math.abs(maxScreen.y - minScreen.y);

  ctx.save();
  ctx.strokeStyle = '#2563eb';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.strokeRect(x, y, w, h);

  ctx.setLineDash([]);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#2563eb';
  ctx.lineWidth = 1.5;

  const handles = getBoundingBoxHandles(box, viewport);
  handles.forEach(hnd => {
    ctx.beginPath();
    ctx.rect(hnd.x - 3.5, hnd.y - 3.5, 7, 7);
    ctx.fill();
    ctx.stroke();
  });

  ctx.restore();
  return { box, screenRect: { x, y, w, h } };
}

export default {
  renderBoundingBox
};
