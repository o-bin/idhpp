import { THEME_COLORS } from '../constants/theme.js';
import { CANVAS_CONFIG } from '../constants/editor.js';

export function renderNodes(ctx, viewport, contours, selectedContour = -1, selectedPoint = -1) {
  if (!contours || contours.length === 0) return;

  ctx.save();

  // First pass: handle lines connecting off-curve control points to adjacent vertices
  ctx.strokeStyle = THEME_COLORS.HANDLE_LINE;
  ctx.lineWidth = CANVAS_CONFIG.HANDLE_LINE_WIDTH_PX;

  contours.forEach(contour => {
    const len = contour.length;
    contour.forEach((pt, idx) => {
      if (!pt.onCurve) {
        const prev = contour[(idx - 1 + len) % len];
        const next = contour[(idx + 1) % len];
        const scrPt = viewport.fontToScreen(pt);
        const scrPrev = viewport.fontToScreen(prev);
        const scrNext = viewport.fontToScreen(next);

        ctx.beginPath();
        ctx.moveTo(scrPrev.x, scrPrev.y);
        ctx.lineTo(scrPt.x, scrPt.y);
        ctx.lineTo(scrNext.x, scrNext.y);
        ctx.stroke();
      }
    });
  });

  // Second pass: draw nodes (blue for start, red for end, square for on-curve, circle for off-curve)
  contours.forEach((c, cIdx) => {
    const last = c.length - 1;
    c.forEach((pt, pIdx) => {
      const scr = viewport.fontToScreen(pt);
      const isSelected = cIdx === selectedContour && pIdx === selectedPoint;
      const radius = isSelected ? CANVAS_CONFIG.NODE_RADIUS_PX + 2 : CANVAS_CONFIG.NODE_RADIUS_PX;

      if (isSelected) {
        ctx.fillStyle = THEME_COLORS.NODE_SELECTED;
      } else if (pIdx === 0) {
        ctx.fillStyle = '#2563eb'; // Start point blue
      } else if (pIdx === last) {
        ctx.fillStyle = '#dc2626'; // End point red
      } else {
        ctx.fillStyle = pt.onCurve ? THEME_COLORS.NODE_ON_CURVE : THEME_COLORS.NODE_OFF_CURVE;
      }

      ctx.strokeStyle = THEME_COLORS.BG_SURFACE;
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      if (pt.onCurve) {
        ctx.rect(scr.x - radius, scr.y - radius, radius * 2, radius * 2);
      } else {
        ctx.arc(scr.x, scr.y, radius, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();
    });
  });

  ctx.restore();
}

export default {
  renderNodes
};
