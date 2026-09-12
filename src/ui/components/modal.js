import { ICONS } from '../icons.js';
import { t } from '../../i18n/index.js';
import { eventBus } from '../../state/eventBus.js';
import { exportFont } from '../../core/fontExporter.js';
import { EXPORT_FORMATS } from '../../constants/actions.js';

export class ModalManager {
  constructor(container) {
    this.el = container;
    this.bindEvents();
  }

  bindEvents() {
    eventBus.on('modal:open', ({ type, data }) => {
      this.openModal(type, data);
    });

    this.el.addEventListener('click', e => {
      if (e.target === this.el) {
        this.close();
      }
    });
  }

  openModal(type, data) {
    this.el.innerHTML = '';
    this.el.classList.remove('hidden');

    if (type === 'export') {
      this.renderExportModal();
    }
  }

  renderExportModal() {
    const dialog = document.createElement('div');
    dialog.className = 'modal-dialog';

    dialog.innerHTML = `
      <div class="modal-header">
        <span class="modal-title">${t('dialog_export_title')}</span>
        <button class="btn-icon" id="modal-close">${ICONS.CLOSE}</button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">${t('label_export_format')}</label>
          <select class="form-input" id="export-format-select">
            <option value="${EXPORT_FORMATS.TTF}">TTF (TrueType Font)</option>
            <option value="${EXPORT_FORMATS.ZIP}">${t('label_export_zip')}</option>
            <option value="${EXPORT_FORMATS.WOFF}">WOFF (Web Open Font)</option>
            <option value="${EXPORT_FORMATS.WOFF2}">WOFF2 (Compressed)</option>
            <option value="${EXPORT_FORMATS.SVG}">SVG (Scalable Vector)</option>
            <option value="${EXPORT_FORMATS.JSON}">JSON (Font Project)</option>
          </select>
        </div>
        <div class="form-group" style="margin-top: 12px; display: flex; flex-direction: column; gap: 8px;">
          <label style="display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer;">
            <input type="checkbox" id="export-opt-names" checked>
            ${t('label_save_glyph_names')}
          </label>
          <label style="display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer;">
            <input type="checkbox" id="export-opt-optimize" checked>
            ${t('label_optimize_contours')}
          </label>
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn-secondary" id="modal-cancel">${t('btn_cancel')}</button>
        <button class="btn-primary" id="modal-download">${t('btn_export_download')}</button>
      </div>
    `;

    this.el.appendChild(dialog);

    dialog.querySelector('#modal-close')?.addEventListener('click', () => this.close());
    dialog.querySelector('#modal-cancel')?.addEventListener('click', () => this.close());
    dialog.querySelector('#modal-download')?.addEventListener('click', () => {
      const format = dialog.querySelector('#export-format-select')?.value;
      const saveWithGlyfName = dialog.querySelector('#export-opt-names')?.checked ?? true;
      const optimizeContours = dialog.querySelector('#export-opt-optimize')?.checked ?? true;
      exportFont(format, { saveWithGlyfName, optimizeContours });
      this.close();
    });
  }

  close() {
    this.el.classList.add('hidden');
    this.el.innerHTML = '';
  }
}

export default ModalManager;
