import { fontStore } from '../../state/fontStore.js';
import { historyStore } from '../../state/historyStore.js';
import { editorStore } from '../../state/editorStore.js';
import { alignContours, distributeContours, alignContoursToMetrics, reorderContour } from '../../math/align.js';
import { eventBus } from '../../state/eventBus.js';

export class AlignDock {
  constructor(container) {
    this.el = container;
    this.render();
    this.bindEvents();
  }

  render() {
    this.el.innerHTML = `
      <div class="metrics-section" style="margin-bottom: 0;">
        <div class="metrics-section-title">Semi-Automatic Alignment & Z-Order</div>
        <div style="font-size: 10px; color: var(--text-secondary); margin-bottom: 2px;">X-Axis (Horizontal)</div>
        <div class="modal-actions" style="margin-top: 2px;">
          <button class="btn-secondary" data-align="left">Left</button>
          <button class="btn-secondary" data-align="center_h">Center X</button>
          <button class="btn-secondary" data-align="right">Right</button>
          <button class="btn-secondary" data-distribute="x">Distribute X</button>
        </div>
        <div style="font-size: 10px; color: var(--text-secondary); margin-top: 6px; margin-bottom: 2px;">Y-Axis (Vertical)</div>
        <div class="modal-actions" style="margin-top: 2px;">
          <button class="btn-secondary" data-align="top">Top</button>
          <button class="btn-secondary" data-align="middle_v">Middle Y</button>
          <button class="btn-secondary" data-align="bottom">Bottom</button>
          <button class="btn-secondary" data-distribute="y">Distribute Y</button>
        </div>
        <div style="font-size: 10px; color: var(--text-secondary); margin-top: 6px; margin-bottom: 2px;">Typographic & 2D Optical</div>
        <div class="modal-actions" style="margin-top: 2px;">
          <button class="btn-secondary" data-align-metric="baseline">Baseline (Y=0)</button>
          <button class="btn-secondary" data-align-metric="optical_center">Optical Center</button>
          <button class="btn-secondary" data-align-metric="center_advance">Advance Center</button>
          <button class="btn-secondary" data-align-metric="to_origin">To (0,0)</button>
        </div>
        <div style="font-size: 10px; color: var(--text-secondary); margin-top: 6px; margin-bottom: 2px;">Contour Z-Order / Stacking</div>
        <div class="modal-actions" style="margin-top: 2px;">
          <button class="btn-secondary" data-zorder="bring_to_front">To Front</button>
          <button class="btn-secondary" data-zorder="send_to_back">To Back</button>
          <button class="btn-secondary" data-zorder="move_up">Move Up</button>
          <button class="btn-secondary" data-zorder="move_down">Move Down</button>
        </div>
      </div>
    `;
  }

  bindEvents() {
    this.el.querySelectorAll('[data-align]').forEach(btn => {
      btn.addEventListener('click', () => {
        const alignType = btn.getAttribute('data-align');
        const glyph = fontStore.getSelectedGlyph();
        if (glyph && glyph.contours && glyph.contours.length > 0) {
          historyStore.pushState();
          glyph.contours = alignContours(glyph.contours, alignType);
          fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
          eventBus.emit('toast:show', `Aligned ${alignType}`);
        }
      });
    });

    this.el.querySelectorAll('[data-distribute]').forEach(btn => {
      btn.addEventListener('click', () => {
        const axis = btn.getAttribute('data-distribute');
        const glyph = fontStore.getSelectedGlyph();
        if (glyph && glyph.contours && glyph.contours.length >= 3) {
          historyStore.pushState();
          glyph.contours = distributeContours(glyph.contours, axis);
          fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
          eventBus.emit('toast:show', `Distributed along ${axis.toUpperCase()}`);
        } else {
          eventBus.emit('toast:show', 'Need 3+ contours to distribute.');
        }
      });
    });

    this.el.querySelectorAll('[data-align-metric]').forEach(btn => {
      btn.addEventListener('click', () => {
        const metricTarget = btn.getAttribute('data-align-metric');
        const glyph = fontStore.getSelectedGlyph();
        const font = fontStore.getFont();
        if (glyph && font && glyph.contours && glyph.contours.length > 0) {
          historyStore.pushState();
          glyph.contours = alignContoursToMetrics(
            glyph.contours,
            font.metrics,
            glyph.advanceWidth,
            metricTarget
          );
          fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
          eventBus.emit('toast:show', 'Aligned to target metric.');
        }
      });
    });

    this.el.querySelectorAll('[data-zorder]').forEach(btn => {
      btn.addEventListener('click', () => {
        const op = btn.getAttribute('data-zorder');
        const glyph = fontStore.getSelectedGlyph();
        const cIdx = editorStore.selectedContourIndex;
        if (glyph && glyph.contours && cIdx >= 0 && cIdx < glyph.contours.length) {
          historyStore.pushState();
          glyph.contours = reorderContour(glyph.contours, cIdx, op);
          fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
          eventBus.emit('toast:show', `Z-Order updated: ${op}`);
        } else {
          eventBus.emit('toast:show', 'Please select a contour first.');
        }
      });
    });
  }
}

export default AlignDock;
