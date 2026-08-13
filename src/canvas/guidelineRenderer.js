import { THEME_COLORS } from '../constants/theme.js';
import { referenceLineManager } from '../core/referenceLines.js';

export function renderGuidelines(ctx, viewport, width, height, metrics, advanceWidth) {
  if (!metrics) return;

  ctx.save();
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);

  drawHLine(ctx, viewport, width, 0, THEME_COLORS.GUIDE_BASELINE, 'Baseline');

  if (metrics.ascent) {
    drawHLine(ctx, viewport, width, metrics.ascent, THEME_COLORS.GUIDE_ASCENT, 'Ascent');
  }
  if (metrics.descent) {
    drawHLine(ctx, viewport, width, metrics.descent, THEME_COLORS.GUIDE_DESCENT, 'Descent');
  }
  if (metrics.capHeight) {
    drawHLine(ctx, viewport, width, metrics.capHeight, THEME_COLORS.GUIDE_CAP, 'Cap');
  }

  if (advanceWidth) {
    drawAdvanceWidthLine(ctx, viewport, height, advanceWidth);
  }

  // Render Custom User Reference Guidelines
  referenceLineManager.getLines().forEach(ref => {
    if (ref.axis === 'y') {
      drawHLine(ctx, viewport, width, ref.value, '#f59e0b', `Ref Y (${ref.value})`);
    } else if (ref.axis === 'x') {
      drawVLine(ctx, viewport, height, ref.value, '#f59e0b', `Ref X (${ref.value})`);
    }
  });

  ctx.restore();
}

function drawHLine(ctx, viewport, width, fontY, color, label) {
  const screenPt = viewport.fontToScreen({ x: 0, y: fontY });
  const y = Math.round(screenPt.y) + 0.5;

  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(width, y);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = color;
  ctx.font = '9px monospace';
  ctx.fillText(label, 8, y - 4);
  ctx.setLineDash([4, 4]);
}

function drawVLine(ctx, viewport, height, fontX, color, label) {
  const screenPt = viewport.fontToScreen({ x: fontX, y: 0 });
  const x = Math.round(screenPt.x) + 0.5;

  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, height);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = color;
  ctx.font = '9px monospace';
  ctx.fillText(label, x + 4, 38);
  ctx.setLineDash([4, 4]);
}

function drawAdvanceWidthLine(ctx, viewport, height, fontX) {
  const screenPt = viewport.fontToScreen({ x: fontX, y: 0 });
  const x = Math.round(screenPt.x) + 0.5;

  ctx.strokeStyle = THEME_COLORS.GUIDE_ADVANCE;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, height);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = THEME_COLORS.GUIDE_ADVANCE;
  ctx.font = '9px monospace';
  ctx.fillText(`Advance (${fontX})`, x + 4, 16);

  ctx.fillStyle = THEME_COLORS.ACCENT_PRIMARY;
  ctx.fillRect(x - 4, 24, 8, 20);
  ctx.fillStyle = THEME_COLORS.ACCENT_CONTRAST;
  ctx.fillRect(x - 2, 28, 4, 12);
  ctx.setLineDash([4, 4]);
}

export function renderMagneticGuides(ctx, viewport, width, height, snapGuide) {
  ctx.save();
  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 2]);

  if (snapGuide.targetX) {
    const scr = viewport.fontToScreen({ x: snapGuide.targetX.axis, y: 0 });
    ctx.beginPath();
    ctx.moveTo(scr.x, 0);
    ctx.lineTo(scr.x, height);
    ctx.stroke();
  }

  if (snapGuide.targetY) {
    const scr = viewport.fontToScreen({ x: 0, y: snapGuide.targetY.axis });
    ctx.beginPath();
    ctx.moveTo(0, scr.y);
    ctx.lineTo(width, scr.y);
    ctx.stroke();
  }

  ctx.restore();
}

export default {
  renderGuidelines,
  renderMagneticGuides
};
