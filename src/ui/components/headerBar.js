import { ICONS } from '../icons.js';
import { t } from '../../i18n/index.js';
import { historyStore } from '../../state/historyStore.js';
import { fontStore } from '../../state/fontStore.js';
import { eventBus } from '../../state/eventBus.js';

export class HeaderBar {
  constructor(container) {
    this.el = container;
    this.render();
    this.bindEvents();
  }

  render() {
    const font = fontStore.getFont();
    const fontName = font?.name?.fontFamily || 'idhpp Font';

    this.el.innerHTML = `
      <div class="header-brand">
        <span class="header-logo">idhpp</span>
        <span class="header-title" id="header-font-name">${fontName}</span>
      </div>
      <div class="header-actions">
        <button class="btn-icon" id="btn-header-undo" title="${t('action_undo')}" disabled>
          ${ICONS.UNDO}
        </button>
        <button class="btn-icon" id="btn-header-redo" title="${t('action_redo')}" disabled>
          ${ICONS.REDO}
        </button>
        <button class="btn-icon" id="btn-header-import" title="${t('action_open')}">
          ${ICONS.IMPORT}
        </button>
        <button class="btn-icon" id="btn-header-export" title="${t('action_export')}">
          ${ICONS.EXPORT}
        </button>
      </div>
    `;
  }

  bindEvents() {
    const btnUndo = this.el.querySelector('#btn-header-undo');
    const btnRedo = this.el.querySelector('#btn-header-redo');
    const btnImport = this.el.querySelector('#btn-header-import');
    const btnExport = this.el.querySelector('#btn-header-export');
    const nameEl = this.el.querySelector('#header-font-name');

    btnUndo?.addEventListener('click', () => historyStore.undo());
    btnRedo?.addEventListener('click', () => historyStore.redo());

    btnImport?.addEventListener('click', () => {
      const input = document.getElementById('font-file-input');
      input?.click();
    });

    btnExport?.addEventListener('click', () => {
      eventBus.emit('modal:open', { type: 'export' });
    });

    eventBus.on('history:changed', ({ canUndo, canRedo }) => {
      if (btnUndo) btnUndo.disabled = !canUndo;
      if (btnRedo) btnRedo.disabled = !canRedo;
    });

    eventBus.on('font:changed', font => {
      if (nameEl && font?.name?.fontFamily) {
        nameEl.textContent = font.name.fontFamily;
      }
    });
  }
}

export default HeaderBar;
