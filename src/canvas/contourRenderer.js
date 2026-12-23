import { THEME_COLORS } from '../constants/theme.js';
import { CANVAS_CONFIG } from '../constants/editor.js';
import { editorStore } from '../state/editorStore.js';

export function drawPath(ctx, contour) {
  if (!contour || contour.length === 0) return;
  const l = contour.length;
  let curPoint, prevPoint, nextPoint;

  for (let i = 0; i < l; i++) {
    curPoint = contour[i];
    prevPoint = i === 0 ? contour[l - 1] : contour[i - 1];
    nextPoint = i === l - 1 ? contour[0] : contour[i + 1];

    if (i === 0) {
      if (curPoint.onCurve) {
        ctx.moveTo(curPoint.x, curPoint.y);
      } else {
        if (prevPoint.onCurve) {
          ctx.moveTo(prevPoint.x, prevPoint.y);
        } else {
          ctx.moveTo((prevPoint.x + curPoint.x) / 2, (prevPoint.y + curPoint.y) / 2);
        }
      }
    }

    if (curPoint.onCurve && nextPoint.onCurve) {
      ctx.lineTo(nextPoint.x, nextPoint.y);
    } else if (!curPoint.onCurve) {
      if (nextPoint.onCurve) {
        ctx.quadraticCurveTo(curPoint.x, curPoint.y, nextPoint.x, nextPoint.y);
      } else {
        ctx.quadraticCurveTo(
          curPoint.x,
          curPoint.y,
          (curPoint.x + nextPoint.x) / 2,
          (curPoint.y + nextPoint.y) / 2
        );
      }
    }
  }
}

export function renderContours(ctx, viewport, contours, selectedContourIndex = -1) {
  if (!contours || contours.length === 0) return;

  const origin = viewport.getOrigin();
  const zoom = viewport.zoom;

  ctx.save();
  ctx.translate(origin.x, origin.y);
  ctx.scale(zoom, -zoom);

  ctx.fillStyle = 'rgba(31, 41, 55, 0.08)';
  ctx.strokeStyle = THEME_COLORS.GLYPH_STROKE;
  ctx.lineWidth = CANVAS_CONFIG.CONTOUR_LINE_WIDTH_PX / zoom;

  ctx.beginPath();
  contours.forEach(contour => {
    drawPath(ctx, contour);
  });
  ctx.fill();
  ctx.stroke();

  // Highlight all actively selected contours
  const selIndices = editorStore.getSelectedContourIndices({ contours });
  if (selIndices.length > 0) {
    ctx.strokeStyle = THEME_COLORS.NODE_SELECTED;
    ctx.lineWidth = (CANVAS_CONFIG.CONTOUR_LINE_WIDTH_PX + 1.5) / zoom;
    ctx.beginPath();
    selIndices.forEach(idx => {
      if (contours[idx]) drawPath(ctx, contours[idx]);
    });
    ctx.stroke();
  }

  ctx.restore();
}

export default {
  drawPath,
  renderContours
};
