import { ICONS } from '../icons.js';
import { t } from '../../i18n/index.js';
import { VIEW_IDS } from '../../constants/config.js';
import { editorStore } from '../../state/editorStore.js';
import { eventBus } from '../../state/eventBus.js';

export class BottomNav {
  constructor(container) {
    this.el = container;
    this.render();
    this.bindEvents();
  }

  render() {
    this.el.innerHTML = `
      <button class="nav-item active" data-view="${VIEW_IDS.GLYPHS}">
        <span class="nav-icon">${ICONS.GLYPHS}</span>
        <span>${t('nav_glyphs')}</span>
      </button>
      <button class="nav-item" data-view="${VIEW_IDS.EDITOR}">
        <span class="nav-icon">${ICONS.EDITOR}</span>
        <span>${t('nav_editor')}</span>
      </button>
      <button class="nav-item" data-view="${VIEW_IDS.METRICS}">
        <span class="nav-icon">${ICONS.METRICS}</span>
        <span>${t('nav_metrics')}</span>
      </button>
      <button class="nav-item" data-view="${VIEW_IDS.PREVIEW}">
        <span class="nav-icon">${ICONS.PREVIEW}</span>
        <span>${t('nav_preview')}</span>
      </button>
    `;
  }

  bindEvents() {
    const items = this.el.querySelectorAll('.nav-item');
    items.forEach(item => {
      item.addEventListener('click', () => {
        const viewId = item.getAttribute('data-view');
        editorStore.setView(viewId);
      });
    });

    eventBus.on('view:changed', activeView => {
      items.forEach(item => {
        const isMatch = item.getAttribute('data-view') === activeView;
        item.classList.toggle('active', isMatch);
      });
    });
  }
}

export default BottomNav;
