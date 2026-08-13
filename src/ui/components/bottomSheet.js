import { t } from '../../i18n/index.js';
import { fontStore } from '../../state/fontStore.js';
import { flipContoursHorizontal, flipContoursVertical, rotateContours, reverseContour } from '../../core/pathTransform.js';
import { duplicateGlyph } from '../../core/fontManager.js';
import { parseUnicodeInput, formatUnicodeHex } from '../../core/glyphUtils.js';
import { getGlyphMargins, setLeftSideBearing, setRightSideBearing, setAdvanceWidth } from '../../core/marginManager.js';
import { clipboardManager } from '../../core/clipboardManager.js';
import { cleanGlyphContours } from '../../core/pathCleaner.js';
import { referenceLineManager } from '../../core/referenceLines.js';
import { computeGlyphBBox } from '../../math/bbox.js';
import { deleteActiveSelection } from '../../core/selectionDeletion.js';
import { eventBus } from '../../state/eventBus.js';

export class BottomSheet {
  constructor(container) {
    this.el = container;
  }

  renderGlyphActions(glyph, index) {
    if (!glyph) {
      this.el.innerHTML = '';
      return;
    }
    const unicodeStr = formatUnicodeHex(glyph.unicode);
    const margins = getGlyphMargins(glyph);

    this.el.innerHTML = `
      <div class="metrics-section" style="margin-bottom: 0;">
        <div class="metrics-section-title">${t('dialog_glyph_props_title')} & Margins</div>
        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">${t('label_glyph_name')}</label>
            <input class="form-input" id="sheet-glyph-name" value="${glyph.name || ''}">
          </div>
          <div class="form-group">
            <label class="form-label">${t('label_unicode_hex')}</label>
            <input class="form-input" id="sheet-glyph-unicode" value="${unicodeStr}" placeholder="$0041">
          </div>
        </div>
        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">LSB</label>
            <input class="form-input" type="number" id="sheet-glyph-lsb" value="${margins.leftSideBearing}">
          </div>
          <div class="form-group">
            <label class="form-label">RSB</label>
            <input class="form-input" type="number" id="sheet-glyph-rsb" value="${margins.rightSideBearing}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('label_advance_width')}</label>
          <input class="form-input" type="number" id="sheet-glyph-advance" value="${margins.advanceWidth}">
        </div>
        <div class="modal-actions">
          <button class="btn-secondary" id="sheet-btn-copy">Copy</button>
          <button class="btn-secondary" id="sheet-btn-paste">Paste</button>
          <button class="btn-secondary" id="sheet-btn-clean">Clean Path</button>
          <button class="btn-secondary" id="sheet-btn-fliph">Mirror H</button>
          <button class="btn-secondary" id="sheet-btn-flipv">Flip V</button>
          <button class="btn-secondary" id="sheet-btn-rotate">Rotate 90&deg;</button>
          <button class="btn-secondary" id="sheet-btn-reverse">Reverse Winding</button>
          <button class="btn-secondary" id="sheet-btn-add-bound-ref">+ Bound Ref Lines</button>
          <button class="btn-secondary" id="sheet-btn-clear-ref">Clear Ref Lines</button>
          <button class="btn-secondary" id="sheet-btn-duplicate">${t('btn_duplicate_glyph')}</button>
          <button class="btn-secondary" style="color: var(--danger);" id="sheet-btn-clear-contours">Clear Vector Points</button>
        </div>
      </div>
    `;
    this.bindEvents(glyph, index);
  }

  bindEvents(glyph, index) {
    this.el.querySelector('#sheet-glyph-name')?.addEventListener('change', e => {
      glyph.name = e.target.value;
      fontStore.updateGlyph(index, glyph);
    });
    this.el.querySelector('#sheet-glyph-unicode')?.addEventListener('change', e => {
      glyph.unicode = parseUnicodeInput(e.target.value);
      fontStore.updateGlyph(index, glyph);
    });
    this.el.querySelector('#sheet-glyph-lsb')?.addEventListener('change', e => {
      setLeftSideBearing(index, Number(e.target.value) || 0);
    });
    this.el.querySelector('#sheet-glyph-rsb')?.addEventListener('change', e => {
      setRightSideBearing(index, Number(e.target.value) || 0);
    });
    this.el.querySelector('#sheet-glyph-advance')?.addEventListener('change', e => {
      setAdvanceWidth(index, Number(e.target.value) || 512);
    });
    this.el.querySelector('#sheet-btn-copy')?.addEventListener('click', () => {
      clipboardManager.copySelection();
      eventBus.emit('toast:show', 'Contours copied to clipboard.');
    });
    this.el.querySelector('#sheet-btn-paste')?.addEventListener('click', () => {
      if (clipboardManager.paste()) eventBus.emit('toast:show', 'Contours pasted.');
    });
    this.el.querySelector('#sheet-btn-clean')?.addEventListener('click', () => {
      cleanGlyphContours(index);
      eventBus.emit('toast:show', 'Path cleaned.');
    });
    this.el.querySelector('#sheet-btn-fliph')?.addEventListener('click', () => {
      glyph.contours = flipContoursHorizontal(glyph.contours);
      fontStore.updateGlyph(index, glyph);
      eventBus.emit('toast:show', 'Mirrored horizontally.');
    });
    this.el.querySelector('#sheet-btn-flipv')?.addEventListener('click', () => {
      glyph.contours = flipContoursVertical(glyph.contours);
      fontStore.updateGlyph(index, glyph);
      eventBus.emit('toast:show', 'Flipped vertically.');
    });
    this.el.querySelector('#sheet-btn-rotate')?.addEventListener('click', () => {
      glyph.contours = rotateContours(glyph.contours, 90);
      fontStore.updateGlyph(index, glyph);
      eventBus.emit('toast:show', 'Rotated 90 degrees.');
    });
    this.el.querySelector('#sheet-btn-reverse')?.addEventListener('click', () => {
      if (glyph.contours) {
        glyph.contours = glyph.contours.map(c => reverseContour(c));
        fontStore.updateGlyph(index, glyph);
        eventBus.emit('toast:show', 'Contour winding reversed.');
      }
    });
    this.el.querySelector('#sheet-btn-add-bound-ref')?.addEventListener('click', () => {
      if (glyph.contours) {
        referenceLineManager.addBoundLines(computeGlyphBBox(glyph.contours));
        eventBus.emit('toast:show', 'Bound reference lines added.');
      }
    });
    this.el.querySelector('#sheet-btn-clear-ref')?.addEventListener('click', () => {
      referenceLineManager.clearLines();
      eventBus.emit('toast:show', 'Reference lines cleared.');
    });
    this.el.querySelector('#sheet-btn-duplicate')?.addEventListener('click', () => {
      duplicateGlyph(index);
      eventBus.emit('toast:show', t('msg_glyph_added'));
    });
    this.el.querySelector('#sheet-btn-clear-contours')?.addEventListener('click', () => {
      deleteActiveSelection();
    });
  }
}

export default BottomSheet;
