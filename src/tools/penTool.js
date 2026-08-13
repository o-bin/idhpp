import { ToolBase } from './toolBase.js';
import { fontStore } from '../state/fontStore.js';
import { editorStore } from '../state/editorStore.js';
import { historyStore } from '../state/historyStore.js';
import { snapPoint } from '../math/snap.js';
import { CANVAS_CONFIG } from '../constants/editor.js';
import { distVec } from '../math/vector.js';

export class PenTool extends ToolBase {
  constructor(viewport) {
    super(viewport);
    this.activeContour = null;
    this.isCreatingCurve = false;
  }

  onPointerDown(screenPt, event) {
    const glyph = fontStore.getSelectedGlyph();
    if (!glyph) return;

    if (!glyph.contours) {
      glyph.contours = [];
    }

    const fontPt = this.viewport.screenToFont(screenPt);
    const snapped = snapPoint(fontPt, CANVAS_CONFIG.GRID_STEP, CANVAS_CONFIG.SNAP_TOLERANCE_PX);
    const newPt = { x: Math.round(snapped.x), y: Math.round(snapped.y), onCurve: true };

    historyStore.pushState();

    let targetContour = null;
    if (editorStore.selectedContourIndex >= 0 && glyph.contours[editorStore.selectedContourIndex]) {
      targetContour = glyph.contours[editorStore.selectedContourIndex];
    }

    if (!targetContour) {
      targetContour = [];
      glyph.contours.push(targetContour);
      editorStore.setSelection(glyph.contours.length - 1, 0);
    }

    // Check if clicking near first point to close/finish
    if (targetContour.length > 2) {
      const firstScr = this.viewport.fontToScreen(targetContour[0]);
      if (distVec(screenPt, firstScr) < 20) {
        editorStore.clearSelection();
        fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
        return;
      }
    }

    targetContour.push(newPt);
    editorStore.setSelection(glyph.contours.indexOf(targetContour), targetContour.length - 1);
    fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);

    this.activeContour = targetContour;
    this.isCreatingCurve = true;
  }

  onPointerMove(screenPt, event) {
    if (!this.isCreatingCurve || !this.activeContour) return;

    const fontPt = this.viewport.screenToFont(screenPt);
    const lastIdx = this.activeContour.length - 1;
    if (lastIdx >= 0) {
      // While dragging on pointerdown, user is creating an off-curve control point
      const lastPt = this.activeContour[lastIdx];
      if (distVec(this.viewport.fontToScreen(lastPt), screenPt) > 10) {
        lastPt.onCurve = false;
        lastPt.x = Math.round(fontPt.x);
        lastPt.y = Math.round(fontPt.y);
        fontStore.updateGlyph(fontStore.selectedGlyphIndex, fontStore.getSelectedGlyph());
      }
    }
  }

  onPointerUp(screenPt, event) {
    this.isCreatingCurve = false;
  }
}

export default PenTool;
