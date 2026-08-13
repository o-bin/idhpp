export function snapToGrid(coord, gridSize) {
  if (!gridSize || gridSize <= 0) return coord;
  return Math.round(coord / gridSize) * gridSize;
}

export function snapPoint(pt, gridSize, tolerance = Infinity) {
  const sx = snapToGrid(pt.x, gridSize);
  const sy = snapToGrid(pt.y, gridSize);

  const dx = Math.abs(sx - pt.x);
  const dy = Math.abs(sy - pt.y);

  return {
    x: dx <= tolerance ? sx : pt.x,
    y: dy <= tolerance ? sy : pt.y
  };
}

export function snapToGuides(pt, guides, tolerance = 10) {
  let resX = pt.x;
  let resY = pt.y;

  if (guides.vertical && Array.isArray(guides.vertical)) {
    for (let i = 0; i < guides.vertical.length; i++) {
      const gx = guides.vertical[i];
      if (Math.abs(gx - pt.x) <= tolerance) {
        resX = gx;
        break;
      }
    }
  }

  if (guides.horizontal && Array.isArray(guides.horizontal)) {
    for (let i = 0; i < guides.horizontal.length; i++) {
      const gy = guides.horizontal[i];
      if (Math.abs(gy - pt.y) <= tolerance) {
        resY = gy;
        break;
      }
    }
  }

  return { x: resX, y: resY };
}

export default {
  snapToGrid,
  snapPoint,
  snapToGuides
};
