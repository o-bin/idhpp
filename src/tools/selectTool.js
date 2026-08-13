import { ToolBase } from './toolBase.js';
import { hitTestNodes, hitTestContour } from '../touch/touchHitTest.js';
import { fontStore } from '../state/fontStore.js';
import { editorStore } from '../state/editorStore.js';
import { historyStore } from '../state/historyStore.js';
import { Sorption } from '../math/sorption.js';
import { computeGlyphBBox, computeContourBBox } from '../math/bbox.js';
import { eventBus } from '../state/eventBus.js';

export class SelectTool extends ToolBase {
  constructor(viewport) {
    super(viewport);
    this.isDragging = false;
    this.dragTarget = null;
    this.startFontPt = { x: 0, y: 0 };
    this.initialBox = null;
    this.initialContours = null;
    this.hasMoved = false;
    this.sorption = new Sorption({ delta: 12 });
  }

  onPointerDown(screenPt, event) {
    const glyph = fontStore.getSelectedGlyph();
    const font = fontStore.getFont();
    if (!glyph || !font) return;

    this.startFontPt = this.viewport.screenToFont(screenPt);

    if (!editorStore.lockMetrics) {
      const adv = glyph.advanceWidth || 512;
      const advScreenX = this.viewport.fontToScreen({ x: adv, y: 0 }).x;
      if (Math.abs(screenPt.x - advScreenX) < 20) {
        this.initDrag({ type: 'advance_width' }, font, glyph);
        return;
      }
    }

    if (glyph.contours && glyph.contours.length > 0) {
      if (editorStore.selectedContourIndex === -2) {
        const box = computeGlyphBBox(glyph.contours);
        const fPt = this.startFontPt;
        const pad = 24 / this.viewport.zoom;
        const inBBox = fPt.x >= box.xMin - pad && fPt.x <= box.xMax + pad && fPt.y >= box.yMin - pad && fPt.y <= box.yMax + pad;
        if (inBBox || hitTestContour(screenPt, this.viewport, glyph.contours) >= 0) {
          this.initDrag({ type: 'whole_glyph' }, font, glyph, -2);
          return;
        }
      }

      const hit = hitTestNodes(screenPt, this.viewport, glyph.contours);
      if (hit) {
        editorStore.setSelection(hit.contourIndex, hit.pointIndex);
        this.initDrag({ type: 'node', ...hit }, font, glyph, hit.contourIndex, hit.pointIndex);
        return;
      }

      const cIdx = hitTestContour(screenPt, this.viewport, glyph.contours);
      if (cIdx >= 0) {
        editorStore.setSelection(cIdx, -1);
        this.initDrag({ type: 'contour', contourIndex: cIdx }, font, glyph, cIdx);
        return;
      }
    }

    editorStore.clearSelection();
    this.isDragging = false;
    this.dragTarget = null;
  }

  initDrag(target, font, glyph, cIdx = -1, pIdx = -1) {
    this.isDragging = true;
    this.dragTarget = target;
    this.hasMoved = false;
    this.initialContours = glyph.contours ? JSON.parse(JSON.stringify(glyph.contours)) : null;
    this.initialBox = target.type === 'whole_glyph' ? computeGlyphBBox(glyph.contours) : target.type === 'contour' && glyph.contours?.[cIdx] ? computeContourBBox(glyph.contours[cIdx]) : null;
    this.sorption.setSnapTargets(font.metrics, glyph, cIdx, pIdx);
  }

  onPointerMove(screenPt, event) {
    if (!this.isDragging || !this.dragTarget) return;
    const glyph = fontStore.getSelectedGlyph();
    if (!glyph || !this.initialContours) return;

    const currentFontPt = this.viewport.screenToFont(screenPt);
    const unconstrainedDx = currentFontPt.x - this.startFontPt.x;
    const unconstrainedDy = currentFontPt.y - this.startFontPt.y;

    if (!this.hasMoved && (Math.abs(unconstrainedDx) > 1 || Math.abs(unconstrainedDy) > 1)) {
      historyStore.pushState();
      this.hasMoved = true;
    }

    const snapTol = 14 / this.viewport.zoom;

    if (this.dragTarget.type === 'whole_glyph') {
      const snapRes = this.sorption.snapGroup(this.initialBox, unconstrainedDx, unconstrainedDy, snapTol);
      glyph.contours = this.initialContours.map(c => c.map(pt => ({
        ...pt,
        x: Math.round(pt.x + snapRes.dx),
        y: Math.round(pt.y + snapRes.dy)
      })));
      eventBus.emit('editor:snap_guide', snapRes);
      fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
    } else if (this.dragTarget.type === 'contour') {
      const snapRes = this.sorption.snapGroup(this.initialBox, unconstrainedDx, unconstrainedDy, snapTol);
      const cIdx = this.dragTarget.contourIndex;
      glyph.contours = this.initialContours.map((c, idx) => idx === cIdx ? c.map(pt => ({
        ...pt,
        x: Math.round(pt.x + snapRes.dx),
        y: Math.round(pt.y + snapRes.dy)
      })) : c);
      eventBus.emit('editor:snap_guide', snapRes);
      fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
    } else if (this.dragTarget.type === 'node') {
      const snapped = this.sorption.snap(currentFontPt, snapTol);
      const { contourIndex, pointIndex } = this.dragTarget;
      if (glyph.contours?.[contourIndex]?.[pointIndex]) {
        glyph.contours[contourIndex][pointIndex].x = Math.round(snapped.x);
        glyph.contours[contourIndex][pointIndex].y = Math.round(snapped.y);
        eventBus.emit('editor:snap_guide', snapped);
        fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
      }
    }
  }

  onPointerUp(screenPt, event) {
    this.isDragging = false;
    this.dragTarget = null;
    this.initialContours = null;
    this.initialBox = null;
    this.hasMoved = false;
    eventBus.emit('editor:snap_guide', null);
  }
}

export default SelectTool;
