export class Viewport {
  constructor(canvas) {
    this.canvas = canvas;
    this.zoom = 0.35;
    this.pan = { x: 0, y: 0 };
  }

  setTransform(zoom, pan) {
    this.zoom = zoom;
    this.pan = { ...pan };
  }

  getOrigin() {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: rect.width / 2 + this.pan.x,
      y: rect.height / 2 + this.pan.y
    };
  }

  fontToScreen(pt) {
    const origin = this.getOrigin();
    return {
      x: origin.x + pt.x * this.zoom,
      y: origin.y - pt.y * this.zoom
    };
  }

  screenToFont(pt) {
    const origin = this.getOrigin();
    return {
      x: (pt.x - origin.x) / this.zoom,
      y: -(pt.y - origin.y) / this.zoom
    };
  }

  fitToGlyph(glyph, metrics) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const upm = metrics?.unitsPerEm || 1024;
    const targetDim = Math.min(rect.width, rect.height) * 0.65;
    const newZoom = targetDim / upm;

    const ascent = metrics?.ascent || 812;
    const descent = metrics?.descent || -212;
    const centerY = (ascent + descent) / 2;
    const adv = glyph?.advanceWidth || 512;

    this.zoom = newZoom;
    this.pan = {
      x: -adv * 0.5 * newZoom,
      y: centerY * newZoom
    };
  }
}

export default Viewport;
