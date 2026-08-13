import { ToolBase } from './toolBase.js';
import { fontStore } from '../state/fontStore.js';
import { editorStore } from '../state/editorStore.js';
import { historyStore } from '../state/historyStore.js';
import { SHAPE_TYPES } from '../constants/editor.js';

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

    if (!glyph.contours) {
      glyph.contours = [];
    }

    const fontPt = this.viewport.screenToFont(screenPt);
    historyStore.pushState();

    let contour = [];
    const size = 200;

    if (this.currentShapeType === SHAPE_TYPES.RECTANGLE) {
      const half = size / 2;
      contour = [
        { x: Math.round(fontPt.x - half), y: Math.round(fontPt.y - half), onCurve: true },
        { x: Math.round(fontPt.x - half), y: Math.round(fontPt.y + half), onCurve: true },
        { x: Math.round(fontPt.x + half), y: Math.round(fontPt.y + half), onCurve: true },
        { x: Math.round(fontPt.x + half), y: Math.round(fontPt.y - half), onCurve: true }
      ];
    } else {
      // Circle using standard 4 on-curve + 4 off-curve bezier points
      const r = size / 2;
      const k = r * 0.707; // off-curve factor
      contour = [
        { x: Math.round(fontPt.x + r), y: Math.round(fontPt.y), onCurve: true },
        { x: Math.round(fontPt.x + k), y: Math.round(fontPt.y + k), onCurve: false },
        { x: Math.round(fontPt.x), y: Math.round(fontPt.y + r), onCurve: true },
        { x: Math.round(fontPt.x - k), y: Math.round(fontPt.y + k), onCurve: false },
        { x: Math.round(fontPt.x - r), y: Math.round(fontPt.y), onCurve: true },
        { x: Math.round(fontPt.x - k), y: Math.round(fontPt.y - k), onCurve: false },
        { x: Math.round(fontPt.x), y: Math.round(fontPt.y - r), onCurve: true },
        { x: Math.round(fontPt.x + k), y: Math.round(fontPt.y - k), onCurve: false }
      ];
    }

    glyph.contours.push(contour);
    editorStore.setSelection(glyph.contours.length - 1, -1);
    fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
  }
}

export default ShapeTool;
