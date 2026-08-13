import { computeGlyphBBox, computeContourBBox } from '../math/bbox.js';
import { editorStore } from '../state/editorStore.js';

export function renderBoundingBox(ctx, viewport, contours, selectedContourIndex) {
  if (!contours || contours.length === 0) return null;
  // If editing an individual node, do not draw contour bounding box to avoid visual clutter
  if (editorStore.selectedPointIndex >= 0) return null;
  if (selectedContourIndex < -2 || selectedContourIndex >= contours.length || selectedContourIndex === -1) return null;

  let box = null;
  if (selectedContourIndex === -2) {
    box = computeGlyphBBox(contours);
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

  const handles = [
    { x: x, y: y },
    { x: x + w / 2, y: y },
    { x: x + w, y: y },
    { x: x + w, y: y + h / 2 },
    { x: x + w, y: y + h },
    { x: x + w / 2, y: y + h },
    { x: x, y: y + h },
    { x: x, y: y + h / 2 }
  ];

  handles.forEach(hnd => {
    ctx.beginPath();
    ctx.rect(hnd.x - 3, hnd.y - 3, 6, 6);
    ctx.fill();
    ctx.stroke();
  });

  ctx.restore();
  return { box, screenRect: { x, y, w, h } };
}

export default {
  renderBoundingBox
};
