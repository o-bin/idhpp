import { referenceLineManager } from '../core/referenceLines.js';

function binaryFind(arr, val, delta) {
  if (!arr || arr.length === 0) return null;
  let l = 0;
  let r = arr.length - 1;

  while (l <= r) {
    const mid = (l + r) >> 1;
    const item = arr[mid];
    const diff = Math.abs(val - item.axis);

    if (diff <= delta) {
      return item;
    } else if (val < item.axis) {
      r = mid - 1;
    } else {
      l = mid + 1;
    }
  }
  return null;
}

export class Sorption {
  constructor(options = {}) {
    this.delta = options.delta || 6;
    this.xAxis = [];
    this.yAxis = [];
  }

  clear() {
    this.xAxis = [];
    this.yAxis = [];
  }

  setSnapTargets(metrics, glyph, excludeContourIndex = -1, excludePointIndex = -1) {
    this.clear();

    // Typographic Master Guidelines
    this.addY(0, 'baseline');
    if (metrics?.ascent !== undefined) this.addY(metrics.ascent, 'ascent');
    if (metrics?.descent !== undefined) this.addY(metrics.descent, 'descent');
    if (metrics?.capHeight !== undefined) this.addY(metrics.capHeight, 'cap');
    if (metrics?.xHeight !== undefined) this.addY(metrics.xHeight, 'xheight');

    this.addX(0, 'left_bearing');
    if (glyph?.advanceWidth !== undefined) {
      this.addX(glyph.advanceWidth, 'right_bearing');
      this.addX(glyph.advanceWidth / 2, 'center_bearing');
    }

    // Custom User Reference Guidelines
    referenceLineManager.getLines().forEach(ref => {
      if (ref.axis === 'x') this.addX(ref.value, 'user_guide');
      else if (ref.axis === 'y') this.addY(ref.value, 'user_guide');
    });

    // All Contour Vertices (skips only the exact point being moved)
    if (glyph?.contours) {
      glyph.contours.forEach((contour, cIdx) => {
        if (excludeContourIndex === -2) return;
        contour.forEach((pt, pIdx) => {
          if (cIdx === excludeContourIndex && pIdx === excludePointIndex) return;
          this.addX(pt.x, 'node');
          this.addY(pt.y, 'node');
        });
      });
    }

    this.xAxis.sort((a, b) => a.axis - b.axis);
    this.yAxis.sort((a, b) => a.axis - b.axis);
  }

  addX(axis, type) {
    if (axis !== undefined && !isNaN(axis)) this.xAxis.push({ axis: Math.round(axis), type });
  }

  addY(axis, type) {
    if (axis !== undefined && !isNaN(axis)) this.yAxis.push({ axis: Math.round(axis), type });
  }

  snap(fontPt, tolerance = this.delta) {
    const snapX = binaryFind(this.xAxis, fontPt.x, tolerance);
    const snapY = binaryFind(this.yAxis, fontPt.y, tolerance);

    return {
      x: snapX ? snapX.axis : fontPt.x,
      y: snapY ? snapY.axis : fontPt.y,
      snappedX: Boolean(snapX),
      snappedY: Boolean(snapY),
      targetX: snapX,
      targetY: snapY
    };
  }

  snapGroup(initialBox, dx, dy, tolerance = this.delta) {
    let finalDx = dx;
    let finalDy = dy;
    let targetX = null;
    let targetY = null;

    if (initialBox) {
      const midX = (initialBox.xMin + initialBox.xMax) / 2;
      const xPositions = [initialBox.xMin, midX, initialBox.xMax];
      for (let i = 0; i < xPositions.length; i++) {
        const found = binaryFind(this.xAxis, xPositions[i] + dx, tolerance);
        if (found) {
          finalDx = found.axis - xPositions[i];
          targetX = found;
          break;
        }
      }

      const midY = (initialBox.yMin + initialBox.yMax) / 2;
      const yPositions = [initialBox.yMin, midY, initialBox.yMax];
      for (let j = 0; j < yPositions.length; j++) {
        const found = binaryFind(this.yAxis, yPositions[j] + dy, tolerance);
        if (found) {
          finalDy = found.axis - yPositions[j];
          targetY = found;
          break;
        }
      }
    }

    return {
      dx: finalDx,
      dy: finalDy,
      snappedX: Boolean(targetX),
      snappedY: Boolean(targetY),
      targetX,
      targetY
    };
  }
}

export default Sorption;
