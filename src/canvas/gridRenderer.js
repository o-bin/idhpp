import { THEME_COLORS } from '../constants/theme.js';
import { CANVAS_CONFIG } from '../constants/editor.js';

export function renderGrid(ctx, viewport, width, height) {
  const step = CANVAS_CONFIG.GRID_STEP * viewport.zoom;
  if (step < 8) return; // Too dense to render

  const origin = viewport.fontToScreen({ x: 0, y: 0 });

  ctx.save();
  ctx.lineWidth = 0.5;
  ctx.strokeStyle = THEME_COLORS.CANVAS_GRID_MINOR;

  // Vertical grid lines
  const startX = origin.x % step;
  for (let x = startX; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, 0);
    ctx.lineTo(Math.round(x) + 0.5, height);
    ctx.stroke();
  }

  // Horizontal grid lines
  const startY = origin.y % step;
  for (let y = startY; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(width, Math.round(y) + 0.5);
    ctx.stroke();
  }

  // Origin Axes
  ctx.lineWidth = 1;
  ctx.strokeStyle = THEME_COLORS.CANVAS_GRID_MAJOR;

  // Y-axis (X = 0)
  ctx.beginPath();
  ctx.moveTo(Math.round(origin.x) + 0.5, 0);
  ctx.lineTo(Math.round(origin.x) + 0.5, height);
  ctx.stroke();

  // X-axis (Y = 0 / Baseline)
  ctx.beginPath();
  ctx.moveTo(0, Math.round(origin.y) + 0.5);
  ctx.lineTo(width, Math.round(origin.y) + 0.5);
  ctx.stroke();

  ctx.restore();
}

export default {
  renderGrid
};
