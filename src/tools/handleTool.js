import { ToolBase } from './toolBase.js';
import { hitTestNodes } from '../touch/touchHitTest.js';
import { fontStore } from '../state/fontStore.js';
import { editorStore } from '../state/editorStore.js';
import { historyStore } from '../state/historyStore.js';

export class HandleTool extends ToolBase {
  constructor(viewport) {
    super(viewport);
  }

  onPointerDown(screenPt, event) {
    const glyph = fontStore.getSelectedGlyph();
    if (!glyph || !glyph.contours) return;

    const hit = hitTestNodes(screenPt, this.viewport, glyph.contours);
    if (hit) {
      historyStore.pushState();
      const contour = glyph.contours[hit.contourIndex];
      const pt = contour[hit.pointIndex];

      // Toggle onCurve / offCurve property
      pt.onCurve = !pt.onCurve;
      editorStore.setSelection(hit.contourIndex, hit.pointIndex);
      fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
    }
  }

  onPointerMove(screenPt, event) {}
  onPointerUp(screenPt, event) {}
}

export default HandleTool;
