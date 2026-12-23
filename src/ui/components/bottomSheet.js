import { t } from '../../i18n/index.js';
import { fontStore } from '../../state/fontStore.js';
import { editorStore } from '../../state/editorStore.js';
import { historyStore } from '../../state/historyStore.js';
import { flipContoursHorizontal, flipContoursVertical, rotateContours, reverseContour } from '../../core/pathTransform.js';
import { duplicateGlyph } from '../../core/fontManager.js';
import { parseUnicodeInput, formatUnicodeHex } from '../../core/glyphUtils.js';
import { getGlyphMargins, setLeftSideBearing, setRightSideBearing, setAdvanceWidth } from '../../core/marginManager.js';
import { clipboardManager } from '../../core/clipboardManager.js';
import { cleanGlyphContours } from '../../core/pathCleaner.js';
import { referenceLineManager } from '../../core/referenceLines.js';
import { computeGlyphBBox } from '../../math/bbox.js';
import { deleteActiveSelection } from '../../core/selectionDeletion.js';

export class BottomSheet {
  constructor(container) {
    this.el = container;
    this.rotationAngle = 15;
  }

  renderGlyphActions(glyph, index) {
    if (!glyph) return void (this.el.innerHTML = '');
    const unicodeStr = formatUnicodeHex(glyph.unicode);
    const margins = getGlyphMargins(glyph);
    const currentAngle = this.rotationAngle || 15;

    this.el.innerHTML = `
      <div class="metrics-section" style="margin-bottom: 0;">
        <div class="metrics-section-title">${t('dialog_glyph_props_title')} & Margins</div>
        <div class="form-grid-2">
          <div class="form-group"><label class="form-label">${t('label_glyph_name')}</label><input class="form-input" id="sheet-glyph-name" value="${glyph.name || ''}"></div>
          <div class="form-group"><label class="form-label">${t('label_unicode_hex')}</label><input class="form-input" id="sheet-glyph-unicode" value="${unicodeStr}" placeholder="$0041"></div>
        </div>
        <div class="form-grid-2">
          <div class="form-group"><label class="form-label">LSB</label><input class="form-input" type="number" id="sheet-glyph-lsb" value="${margins.leftSideBearing}"></div>
          <div class="form-group"><label class="form-label">RSB</label><input class="form-input" type="number" id="sheet-glyph-rsb" value="${margins.rightSideBearing}"></div>
        </div>
        <div class="form-group"><label class="form-label">${t('label_advance_width')}</label><input class="form-input" type="number" id="sheet-glyph-advance" value="${margins.advanceWidth}"></div>
        <div class="form-group" style="margin-top: 4px; margin-bottom: 4px;">
          <label class="form-label">Inclinaci&oacute;n / Rotaci&oacute;n (m&aacute;x 90&deg;)</label>
          <div style="display: flex; gap: 6px; align-items: center;">
            <input class="form-input" type="number" id="sheet-rot-angle" value="${currentAngle}" min="1" max="90" style="width: 65px; text-align: center;">
            <button class="btn-secondary" id="sheet-btn-rot-ccw" style="flex: 1;" title="Rotar sentido antihorario">&#8634; -${currentAngle}&deg;</button>
            <button class="btn-secondary" id="sheet-btn-rot-cw" style="flex: 1;" title="Rotar sentido horario">&#8635; +${currentAngle}&deg;</button>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-secondary" id="sheet-btn-copy">Copy</button>
          <button class="btn-secondary" id="sheet-btn-paste">Paste</button>
          <button class="btn-secondary" id="sheet-btn-clean">Clean Path</button>
          <button class="btn-secondary" id="sheet-btn-fliph">Mirror H</button>
          <button class="btn-secondary" id="sheet-btn-flipv">Flip V</button>
          <button class="btn-secondary" id="sheet-btn-reverse">Reverse Winding</button>
          <button class="btn-secondary" id="sheet-btn-add-bound-ref">+ Bound Ref Lines</button>
          <button class="btn-secondary" id="sheet-btn-clear-ref">Clear Ref Lines</button>
          <button class="btn-secondary" id="sheet-btn-duplicate">${t('btn_duplicate_glyph')}</button>
          <button class="btn-secondary" style="color: var(--danger);" id="sheet-btn-clear-contours">Clear Vector Points</button>
        </div>
      </div>`;
    this.bindEvents(glyph, index);
  }

  bindEvents(glyph, index) {
    const setProp = (id, fn) => this.el.querySelector(id)?.addEventListener('change', e => fn(e.target.value));
    setProp('#sheet-glyph-name', v => { glyph.name = v; fontStore.updateGlyph(index, glyph); });
    setProp('#sheet-glyph-unicode', v => { glyph.unicode = parseUnicodeInput(v); fontStore.updateGlyph(index, glyph); });
    setProp('#sheet-glyph-lsb', v => setLeftSideBearing(index, Number(v) || 0));
    setProp('#sheet-glyph-rsb', v => setRightSideBearing(index, Number(v) || 0));
    setProp('#sheet-glyph-advance', v => setAdvanceWidth(index, Number(v) || 512));

    const onClick = (id, fn) => this.el.querySelector(id)?.addEventListener('click', fn);
    onClick('#sheet-btn-copy', () => clipboardManager.copySelection());
    onClick('#sheet-btn-paste', () => clipboardManager.paste());
    onClick('#sheet-btn-clean', () => cleanGlyphContours(index));

    const getAngle = () => {
      const input = this.el.querySelector('#sheet-rot-angle');
      const val = Math.abs(Number(input?.value) || this.rotationAngle || 15);
      const clamped = Math.min(90, Math.max(1, val));
      this.rotationAngle = clamped;
      return clamped;
    };

    this.el.querySelector('#sheet-rot-angle')?.addEventListener('input', () => {
      const ang = getAngle();
      const bCcw = this.el.querySelector('#sheet-btn-rot-ccw');
      const bCw = this.el.querySelector('#sheet-btn-rot-cw');
      if (bCcw) bCcw.innerHTML = `&#8634; -${ang}&deg;`;
      if (bCw) bCw.innerHTML = `&#8635; +${ang}&deg;`;
    });

    const getTarget = () => {
      const selIndices = editorStore.getSelectedContourIndices(glyph);
      if (editorStore.selectedContourIndex === -2 || selIndices.length === (glyph.contours?.length || 0)) {
        return -2;
      }
      if (selIndices.length > 1) {
        return selIndices;
      }
      if (selIndices.length === 1) {
        return selIndices[0];
      }
      return -1;
    };

    const applyTransform = fn => {
      if (!glyph.contours?.length) return;
      const target = getTarget();
      historyStore.pushState();
      glyph.contours = fn(glyph.contours, target);
      fontStore.updateGlyph(index, glyph);
    };

    onClick('#sheet-btn-fliph', () => applyTransform(flipContoursHorizontal));
    onClick('#sheet-btn-flipv', () => applyTransform(flipContoursVertical));
    onClick('#sheet-btn-rot-ccw', () => {
      const ang = getAngle();
      applyTransform((contours, target) => rotateContours(contours, -ang, target));
    });
    onClick('#sheet-btn-rot-cw', () => {
      const ang = getAngle();
      applyTransform((contours, target) => rotateContours(contours, ang, target));
    });
    onClick('#sheet-btn-reverse', () => {
      if (!glyph.contours?.length) return;
      const target = getTarget();
      historyStore.pushState();
      const isSelected = idx => {
        if (Array.isArray(target)) return target.includes(idx);
        if (typeof target === 'number' && target >= 0) return idx === target;
        return true;
      };
      glyph.contours = glyph.contours.map((c, i) => isSelected(i) ? reverseContour(c) : c);
      fontStore.updateGlyph(index, glyph);
    });
    onClick('#sheet-btn-add-bound-ref', () => {
      if (glyph.contours) referenceLineManager.addBoundLines(computeGlyphBBox(glyph.contours));
    });
    onClick('#sheet-btn-clear-ref', () => referenceLineManager.clearLines());
    onClick('#sheet-btn-duplicate', () => duplicateGlyph(index));
    onClick('#sheet-btn-clear-contours', () => deleteActiveSelection());
  }
}

export default BottomSheet;
