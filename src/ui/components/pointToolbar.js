import { fontStore } from '../../state/fontStore.js';
import { editorStore } from '../../state/editorStore.js';
import { deleteSelectedPoint, insertPointAfter, setPointAsStart, togglePointCurve, mirrorPoint } from '../../core/pointManager.js';
import { eventBus } from '../../state/eventBus.js';

export class PointToolbar {
  constructor(container) {
    this.el = container;
    this.render();
    this.bindEvents();
  }

  render() {
    this.el.className = 'point-floating-toolbar hidden';
    this.el.innerHTML = `
      <div class="point-toolbar-inner">
        <span class="point-coords-tag" id="pt-coord-tag">Node: #0 (0,0)</span>
        <div class="point-actions-row">
          <button class="btn-pt-action btn-danger" id="btn-pt-delete" title="Delete Point">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
            <span>Delete</span>
          </button>
          <button class="btn-pt-action" id="btn-pt-add" title="Add Midpoint Point">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            <span>+ Node</span>
          </button>
          <button class="btn-pt-action" id="btn-pt-curve" title="Toggle Sharp/Smooth">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/></svg>
            <span id="pt-curve-label">Curve</span>
          </button>
          <button class="btn-pt-action" id="btn-pt-mirror-x" title="Mirror Point X (Modo Espejo)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="3" x2="12" y2="21"/><path d="M8 8l-4 4 4 4"/><path d="M16 8l4 4-4 4"/></svg>
            <span>Mirror X</span>
          </button>
          <button class="btn-pt-action" id="btn-pt-start" title="Set as Start">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
            <span>Start</span>
          </button>
        </div>
      </div>
    `;
  }

  updateState() {
    const cIdx = editorStore.selectedContourIndex;
    const pIdx = editorStore.selectedPointIndex;
    const glyph = fontStore.getSelectedGlyph();

    if (cIdx >= 0 && pIdx >= 0 && glyph?.contours?.[cIdx]?.[pIdx]) {
      const pt = glyph.contours[cIdx][pIdx];
      this.el.classList.remove('hidden');
      const tagEl = this.el.querySelector('#pt-coord-tag');
      const curveLabel = this.el.querySelector('#pt-curve-label');

      if (tagEl) tagEl.textContent = `Node #${pIdx} (${pt.x}, ${pt.y}) [${pt.onCurve ? 'On-Curve' : 'Control'}]`;
      if (curveLabel) curveLabel.textContent = pt.onCurve ? 'To Smooth' : 'To Sharp';
    } else {
      this.el.classList.add('hidden');
    }
  }

  bindEvents() {
    ['pointerdown', 'pointerup', 'pointermove', 'click', 'mousedown', 'touchstart', 'touchend'].forEach(evt => {
      this.el.addEventListener(evt, e => e.stopPropagation());
    });

    this.el.querySelector('#btn-pt-delete')?.addEventListener('click', e => {
      e.stopPropagation();
      const cIdx = editorStore.selectedContourIndex;
      const pIdx = editorStore.selectedPointIndex;
      if (cIdx >= 0 && pIdx >= 0) {
        deleteSelectedPoint(fontStore.selectedGlyphIndex, cIdx, pIdx);
        eventBus.emit('toast:show', 'Point deleted.');
      }
    });

    this.el.querySelector('#btn-pt-add')?.addEventListener('click', e => {
      e.stopPropagation();
      const cIdx = editorStore.selectedContourIndex;
      const pIdx = editorStore.selectedPointIndex;
      if (cIdx >= 0 && pIdx >= 0) {
        insertPointAfter(fontStore.selectedGlyphIndex, cIdx, pIdx);
        eventBus.emit('toast:show', 'Midpoint node added.');
      }
    });

    this.el.querySelector('#btn-pt-curve')?.addEventListener('click', e => {
      e.stopPropagation();
      const cIdx = editorStore.selectedContourIndex;
      const pIdx = editorStore.selectedPointIndex;
      if (cIdx >= 0 && pIdx >= 0) {
        togglePointCurve(fontStore.selectedGlyphIndex, cIdx, pIdx);
      }
    });

    this.el.querySelector('#btn-pt-mirror-x')?.addEventListener('click', e => {
      e.stopPropagation();
      const cIdx = editorStore.selectedContourIndex;
      const pIdx = editorStore.selectedPointIndex;
      if (cIdx >= 0 && pIdx >= 0) {
        mirrorPoint(fontStore.selectedGlyphIndex, cIdx, pIdx, 'x');
        eventBus.emit('toast:show', 'Point mirrored horizontally.');
      }
    });

    this.el.querySelector('#btn-pt-start')?.addEventListener('click', e => {
      e.stopPropagation();
      const cIdx = editorStore.selectedContourIndex;
      const pIdx = editorStore.selectedPointIndex;
      if (cIdx >= 0 && pIdx >= 0) {
        setPointAsStart(fontStore.selectedGlyphIndex, cIdx, pIdx);
        eventBus.emit('toast:show', 'Set as contour start point.');
      }
    });

    eventBus.on('selection:changed', () => this.updateState());
    eventBus.on('font:changed', () => this.updateState());
  }
}

export default PointToolbar;
