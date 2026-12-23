import { ToolBase } from './toolBase.js';
import { fontStore } from '../state/fontStore.js';
import { editorStore } from '../state/editorStore.js';
import { historyStore } from '../state/historyStore.js';
import { SHAPE_TYPES } from '../constants/editor.js';

function createCircle(cx, cy, r) {
  const rc = r / Math.cos(Math.PI / 8);
  const contour = [];
  for (let i = 0; i < 8; i++) {
    const theta = (i * Math.PI) / 4;
    const phi = theta + Math.PI / 8;
    contour.push({
      x: Math.round(cx + r * Math.cos(theta)),
      y: Math.round(cy + r * Math.sin(theta)),
      onCurve: true
    });
    contour.push({
      x: Math.round(cx + rc * Math.cos(phi)),
      y: Math.round(cy + rc * Math.sin(phi)),
      onCurve: false
    });
  }
  return contour;
}

export class ShapeTool extends ToolBase {
  constructor(viewport) {
    super(viewport);
    this.currentShapeType = SHAPE_TYPES.RECTANGLE;
  }

  setShapeType(type) {
    this.currentShapeType = type;
  }

  onPointerDown(screenPt, event) {
    const glyph = fontStore.getSelectedGlyph();
    if (!glyph) return;
    if (!glyph.contours) glyph.contours = [];

    const fontPt = this.viewport.screenToFont(screenPt);
    historyStore.pushState();

    const size = 260;
    const r = size / 2;

    if (this.currentShapeType === SHAPE_TYPES.RECTANGLE) {
      const half = size / 2;
      const rect = [
        { x: Math.round(fontPt.x - half), y: Math.round(fontPt.y - half), onCurve: true },
        { x: Math.round(fontPt.x - half), y: Math.round(fontPt.y + half), onCurve: true },
        { x: Math.round(fontPt.x + half), y: Math.round(fontPt.y + half), onCurve: true },
        { x: Math.round(fontPt.x + half), y: Math.round(fontPt.y - half), onCurve: true }
      ];
      glyph.contours.push(rect);
    } else if (this.currentShapeType === SHAPE_TYPES.RING) {
      const outer = createCircle(fontPt.x, fontPt.y, r);
      const inner = [...createCircle(fontPt.x, fontPt.y, Math.round(r * 0.55))].reverse();
      glyph.contours.push(outer, inner);
    } else {
      const circle = createCircle(fontPt.x, fontPt.y, r);
      glyph.contours.push(circle);
    }

    editorStore.setSelection(glyph.contours.length - 1, -1);
    fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
  }
}

export default ShapeTool;
