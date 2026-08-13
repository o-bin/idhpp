import { computeContourBBox, computeGlyphBBox } from './bbox.js';
import { translateContours } from '../core/pathTransform.js';

export function alignContours(contours, alignType) {
  if (!contours || contours.length === 0) return contours;
  const totalBox = computeGlyphBBox(contours);
  const totalCenterX = (totalBox.xMin + totalBox.xMax) / 2;
  const totalCenterY = (totalBox.yMin + totalBox.yMax) / 2;

  return contours.map(contour => {
    const box = computeContourBBox(contour);
    const boxCenterX = (box.xMin + box.xMax) / 2;
    const boxCenterY = (box.yMin + box.yMax) / 2;
    let dx = 0, dy = 0;

    switch (alignType) {
      case 'left': dx = totalBox.xMin - box.xMin; break;
      case 'center_h': dx = totalCenterX - boxCenterX; break;
      case 'right': dx = totalBox.xMax - box.xMax; break;
      case 'top': dy = totalBox.yMax - box.yMax; break;
      case 'middle_v': dy = totalCenterY - boxCenterY; break;
      case 'bottom': dy = totalBox.yMin - box.yMin; break;
      case 'center_2d':
        dx = totalCenterX - boxCenterX;
        dy = totalCenterY - boxCenterY;
        break;
    }

    return contour.map(pt => ({
      ...pt,
      x: Math.round(pt.x + dx),
      y: Math.round(pt.y + dy)
    }));
  });
}

export function distributeContours(contours, axis = 'x') {
  if (!contours || contours.length < 3) return contours;
  const items = contours.map(c => ({ contour: c, box: computeContourBBox(c) }));

  if (axis === 'x') {
    items.sort((a, b) => a.box.xMin - b.box.xMin);
    const minX = items[0].box.xMin;
    const maxX = items[items.length - 1].box.xMax;
    const totalW = items.reduce((sum, it) => sum + it.box.width, 0);
    const gap = (maxX - minX - totalW) / (items.length - 1);
    let curX = minX;
    return items.map(it => {
      const dx = curX - it.box.xMin;
      curX += it.box.width + gap;
      return it.contour.map(pt => ({ ...pt, x: Math.round(pt.x + dx) }));
    });
  } else {
    items.sort((a, b) => a.box.yMin - b.box.yMin);
    const minY = items[0].box.yMin;
    const maxY = items[items.length - 1].box.yMax;
    const totalH = items.reduce((sum, it) => sum + it.box.height, 0);
    const gap = (maxY - minY - totalH) / (items.length - 1);
    let curY = minY;
    return items.map(it => {
      const dy = curY - it.box.yMin;
      curY += it.box.height + gap;
      return it.contour.map(pt => ({ ...pt, y: Math.round(pt.y + dy) }));
    });
  }
}

export function alignContoursToMetrics(contours, metrics, advanceWidth, targetMetric) {
  if (!contours || contours.length === 0) return contours;
  const totalBox = computeGlyphBBox(contours);
  let dx = 0, dy = 0;

  switch (targetMetric) {
    case 'baseline': dy = 0 - totalBox.yMin; break;
    case 'ascent': dy = (metrics.ascent || 812) - totalBox.yMax; break;
    case 'descent': dy = (metrics.descent || -212) - totalBox.yMin; break;
    case 'cap': dy = (metrics.capHeight || 700) - totalBox.yMax; break;
    case 'optical_center':
      dx = (advanceWidth || 512) / 2 - (totalBox.xMin + totalBox.xMax) / 2;
      dy = ((metrics.ascent || 812) + (metrics.descent || -212)) / 2 - (totalBox.yMin + totalBox.yMax) / 2;
      break;
    case 'center_advance': dx = (advanceWidth || 512) / 2 - (totalBox.xMin + totalBox.xMax) / 2; break;
    case 'left_bearing': dx = 0 - totalBox.xMin; break;
    case 'right_bearing': dx = (advanceWidth || 512) - totalBox.xMax; break;
    case 'to_origin':
      dx = 0 - (totalBox.xMin + totalBox.xMax) / 2;
      dy = 0 - (totalBox.yMin + totalBox.yMax) / 2;
      break;
  }

  return translateContours(contours, dx, dy);
}

export function reorderContour(contours, index, operation) {
  if (!contours || index < 0 || index >= contours.length) return contours;
  const result = [...contours];
  const item = result.splice(index, 1)[0];

  switch (operation) {
    case 'bring_to_front': result.push(item); break;
    case 'send_to_back': result.unshift(item); break;
    case 'move_up': result.splice(Math.min(result.length, index + 1), 0, item); break;
    case 'move_down': result.splice(Math.max(0, index - 1), 0, item); break;
  }
  return result;
}

export default {
  alignContours,
  distributeContours,
  alignContoursToMetrics,
  reorderContour
};
