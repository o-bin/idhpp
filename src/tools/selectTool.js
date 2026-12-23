import { ToolBase } from './toolBase.js';
import { hitTestNodes, hitTestContour } from '../touch/touchHitTest.js';
import { hitTestBoundingBoxHandles } from '../touch/scaleHitTest.js';
import { ScaleHandler } from './scaleHandler.js';
import { fontStore } from '../state/fontStore.js';
import { editorStore } from '../state/editorStore.js';
import { historyStore } from '../state/historyStore.js';
import { Sorption } from '../math/sorption.js';
import { computeGlyphBBox, computeContourBBox, computeSubsetBBox } from '../math/bbox.js';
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
    this.scaleHandler = new ScaleHandler();
  }

  onPointerDown(screenPt, event) {
    const glyph = fontStore.getSelectedGlyph();
    const font = fontStore.getFont();
    if (!glyph || !font) return;
    this.startFontPt = this.viewport.screenToFont(screenPt);

    // 1. Advance width hit test
    if (!editorStore.lockMetrics) {
      const advX = this.viewport.fontToScreen({ x: glyph.advanceWidth || 512, y: 0 }).x;
      if (Math.abs(screenPt.x - advX) < 16) {
        return this.initDrag({ type: 'advance_width' }, font, glyph);
      }
    }

    if (glyph.contours && glyph.contours.length > 0) {
      const selectedIndices = editorStore.getSelectedContourIndices(glyph);

      // 2. Node hit test first (prioritizing selected contours if active)
      const hitNode = hitTestNodes(screenPt, this.viewport, glyph.contours, 9, selectedIndices.length > 0 ? selectedIndices : null);
      if (hitNode) {
        editorStore.setSelection(hitNode.contourIndex, hitNode.pointIndex);
        return this.initDrag({ type: 'node', ...hitNode }, font, glyph, hitNode.contourIndex, hitNode.pointIndex);
      }

      // 3. Bounding box resize handles hit test (only if no point is being manipulated)
      if (editorStore.selectedPointIndex < 0 && selectedIndices.length > 0) {
        let box = null;
        if (editorStore.selectedContourIndex === -2 || selectedIndices.length === glyph.contours.length) {
          box = computeGlyphBBox(glyph.contours);
        } else if (selectedIndices.length > 1) {
          box = computeSubsetBBox(glyph.contours, selectedIndices);
        } else if (selectedIndices.length === 1 && glyph.contours[selectedIndices[0]]) {
          box = computeContourBBox(glyph.contours[selectedIndices[0]]);
        }

        if (box) {
          const hHit = hitTestBoundingBoxHandles(screenPt, this.viewport, box, 12);
          if (hHit) {
            historyStore.pushState();
            this.isDragging = true;
            this.dragTarget = { type: 'scale_handle', handle: hHit };
            this.scaleHandler.init(hHit, box, glyph.contours, selectedIndices);
            return;
          }
        }
      }

      // 4. Contour hit test (interior or stroke with tight tolerance)
      const hitContourIdx = hitTestContour(screenPt, this.viewport, glyph.contours, 8);
      const isShift = Boolean(event?.shiftKey);

      // Shift+Click multi-selection toggle
      if (hitContourIdx >= 0 && isShift) {
        editorStore.toggleContourSelection(hitContourIdx);
        return;
      }

      // Clicking an already selected contour: drag whole selected group
      if (hitContourIdx >= 0 && selectedIndices.includes(hitContourIdx) && !isShift) {
        editorStore.selectedPointIndex = -1;
        return this.initDrag({ type: 'contour_group', indices: selectedIndices }, font, glyph);
      }

      // Selecting an unselected contour
      if (hitContourIdx >= 0) {
        editorStore.setSelection(hitContourIdx, -1);
        return this.initDrag({ type: 'contour_group', indices: [hitContourIdx] }, font, glyph);
      }
    }

    // 7. Clicked empty canvas
    editorStore.clearSelection();
    this.isDragging = false;
    this.dragTarget = null;
  }

  initDrag(target, font, glyph) {
    this.isDragging = true;
    this.dragTarget = target;
    this.hasMoved = false;
    this.initialContours = glyph.contours ? JSON.parse(JSON.stringify(glyph.contours)) : null;

    if (target.type === 'contour_group') {
      const indices = target.indices || [];
      if (indices.length > 1) {
        this.initialBox = computeSubsetBBox(glyph.contours, indices);
      } else if (indices.length === 1 && glyph.contours[indices[0]]) {
        this.initialBox = computeContourBBox(glyph.contours[indices[0]]);
      } else {
        this.initialBox = computeGlyphBBox(glyph.contours);
      }
      this.sorption.setSnapTargets(font.metrics, glyph, indices[0] ?? -1, -1);
    } else if (target.type === 'node') {
      this.initialBox = null;
      this.sorption.setSnapTargets(font.metrics, glyph, target.contourIndex, target.pointIndex);
    }
  }

  onPointerMove(screenPt, event) {
    if (!this.isDragging || !this.dragTarget) return;
    const glyph = fontStore.getSelectedGlyph();
    if (!glyph) return;
    const curFontPt = this.viewport.screenToFont(screenPt);

    if (this.dragTarget.type === 'scale_handle') {
      const scaled = this.scaleHandler.computeScaledContours(curFontPt);
      if (scaled) {
        glyph.contours = scaled;
        fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
      }
      return;
    }

    if (!this.initialContours) return;
    const dx = curFontPt.x - this.startFontPt.x;
    const dy = curFontPt.y - this.startFontPt.y;
    if (!this.hasMoved && (Math.abs(dx) > 1 || Math.abs(dy) > 1)) {
      historyStore.pushState();
      this.hasMoved = true;
    }

    const snapTol = 12 / this.viewport.zoom;

    if (this.dragTarget.type === 'contour_group') {
      const snapRes = this.sorption.snapGroup(this.initialBox, dx, dy, snapTol);
      const targetIndices = this.dragTarget.indices || [];
      const isAll = targetIndices.length === 0 || editorStore.selectedContourIndex === -2;

      glyph.contours = this.initialContours.map((c, idx) => {
        if (isAll || targetIndices.includes(idx)) {
          return c.map(pt => ({
            ...pt,
            x: Math.round(pt.x + snapRes.dx),
            y: Math.round(pt.y + snapRes.dy)
          }));
        }
        return c;
      });

      eventBus.emit('editor:snap_guide', snapRes);
      fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
    } else if (this.dragTarget.type === 'node') {
      const snapped = this.sorption.snap(curFontPt, snapTol);
      const { contourIndex, pointIndex } = this.dragTarget;
      if (glyph.contours?.[contourIndex]?.[pointIndex]) {
        glyph.contours[contourIndex][pointIndex].x = Math.round(snapped.x);
        glyph.contours[contourIndex][pointIndex].y = Math.round(snapped.y);
        eventBus.emit('editor:snap_guide', snapped);
        fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
      }
    }
  }

  onPointerUp() {
    this.isDragging = false;
    this.dragTarget = null;
    this.initialContours = null;
    this.initialBox = null;
    this.hasMoved = false;
    eventBus.emit('editor:snap_guide', null);
  }
}

export default SelectTool;
