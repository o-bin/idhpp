import { distVec } from '../math/vector.js';

export function getBoundingBoxHandles(box, viewport) {
  if (!box || box.width === 0 || box.height === 0) return [];
  const pNW = viewport.fontToScreen({ x: box.xMin, y: box.yMax });
  const pSE = viewport.fontToScreen({ x: box.xMax, y: box.yMin });

  const left = Math.min(pNW.x, pSE.x);
  const right = Math.max(pNW.x, pSE.x);
  const top = Math.min(pNW.y, pSE.y);
  const bottom = Math.max(pNW.y, pSE.y);
  const midX = (left + right) / 2;
  const midY = (top + bottom) / 2;

  return [
    { id: 'nw', x: left, y: top, anchor: { x: box.xMax, y: box.yMin }, cursor: 'nwse-resize' },
    { id: 'n', x: midX, y: top, anchor: { x: (box.xMin + box.xMax) / 2, y: box.yMin }, cursor: 'ns-resize' },
    { id: 'ne', x: right, y: top, anchor: { x: box.xMin, y: box.yMin }, cursor: 'nesw-resize' },
    { id: 'e', x: right, y: midY, anchor: { x: box.xMin, y: (box.yMin + box.yMax) / 2 }, cursor: 'ew-resize' },
    { id: 'se', x: right, y: bottom, anchor: { x: box.xMin, y: box.yMax }, cursor: 'nwse-resize' },
    { id: 's', x: midX, y: bottom, anchor: { x: (box.xMin + box.xMax) / 2, y: box.yMax }, cursor: 'ns-resize' },
    { id: 'sw', x: left, y: bottom, anchor: { x: box.xMax, y: box.yMax }, cursor: 'nesw-resize' },
    { id: 'w', x: left, y: midY, anchor: { x: box.xMax, y: (box.yMin + box.yMax) / 2 }, cursor: 'ew-resize' }
  ];
}

export function hitTestBoundingBoxHandles(screenPt, viewport, box, hitRadius = 14) {
  if (!box) return null;
  const handles = getBoundingBoxHandles(box, viewport);
  for (const h of handles) {
    if (distVec(screenPt, { x: h.x, y: h.y }) <= hitRadius) {
      return h;
    }
  }
  return null;
}

export default {
  getBoundingBoxHandles,
  hitTestBoundingBoxHandles
};
