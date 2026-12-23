export class ScaleHandler {
  constructor() {
    this.initialBox = null;
    this.initialContours = null;
    this.handle = null;
    this.targetIndices = [];
  }

  init(handle, box, contours, targetIndices) {
    this.handle = handle;
    this.initialBox = { ...box };
    this.initialContours = JSON.parse(JSON.stringify(contours));
    if (Array.isArray(targetIndices)) {
      this.targetIndices = [...targetIndices];
    } else if (typeof targetIndices === 'number' && targetIndices >= 0) {
      this.targetIndices = [targetIndices];
    } else {
      this.targetIndices = [];
    }
  }

  computeScaledContours(currentFontPt) {
    if (!this.handle || !this.initialBox || !this.initialContours) return null;
    const { id, anchor } = this.handle;
    const origW = Math.max(1, this.initialBox.width);
    const origH = Math.max(1, this.initialBox.height);

    let scaleX = 1;
    let scaleY = 1;

    if (id === 'e' || id === 'se' || id === 'ne') {
      scaleX = Math.max(0.02, (currentFontPt.x - anchor.x) / origW);
    } else if (id === 'w' || id === 'sw' || id === 'nw') {
      scaleX = Math.max(0.02, (anchor.x - currentFontPt.x) / origW);
    }

    if (id === 'n' || id === 'ne' || id === 'nw') {
      scaleY = Math.max(0.02, (currentFontPt.y - anchor.y) / origH);
    } else if (id === 's' || id === 'se' || id === 'sw') {
      scaleY = Math.max(0.02, (anchor.y - currentFontPt.y) / origH);
    }

    const tIndices = this.targetIndices;
    const isAll = tIndices.length === 0;

    return this.initialContours.map((contour, cIdx) => {
      if (!isAll && !tIndices.includes(cIdx)) return contour;
      return contour.map(pt => ({
        ...pt,
        x: Math.round(anchor.x + (pt.x - anchor.x) * scaleX),
        y: Math.round(anchor.y + (pt.y - anchor.y) * scaleY)
      }));
    });
  }
}

export default ScaleHandler;
