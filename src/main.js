import { HeaderBar } from './ui/components/headerBar.js';
import { BottomNav } from './ui/components/bottomNav.js';
import { GlyphGridView } from './ui/views/glyphGridView.js';
import { VectorEditorView } from './ui/views/vectorEditorView.js';
import { MetricsView } from './ui/views/metricsView.js';
import { PreviewView } from './ui/views/previewView.js';
import { ModalManager } from './ui/components/modal.js';
import { ToastManager } from './ui/components/toast.js';
import { loadFontFile } from './core/fontLoader.js';
import { eventBus } from './state/eventBus.js';
import { editorStore } from './state/editorStore.js';
import { VIEW_IDS } from './constants/config.js';
import { t } from './i18n/index.js';

class App {
  constructor() {
    this.initUI();
    this.bindFileDropAndImport();
    this.bindViewTransitions();
  }

  initUI() {
    new HeaderBar(document.getElementById('app-header'));
    new BottomNav(document.getElementById('app-bottom-nav'));
    new ModalManager(document.getElementById('modal-container'));
    new ToastManager(document.getElementById('toast-container'));

    this.views = {
      [VIEW_IDS.GLYPHS]: new GlyphGridView(document.getElementById('view-glyphs')),
      [VIEW_IDS.EDITOR]: new VectorEditorView(document.getElementById('view-editor')),
      [VIEW_IDS.METRICS]: new MetricsView(document.getElementById('view-metrics')),
      [VIEW_IDS.PREVIEW]: new PreviewView(document.getElementById('view-preview'))
    };
  }

  bindViewTransitions() {
    eventBus.on('view:changed', activeView => {
      Object.keys(this.views).forEach(viewId => {
        const viewEl = document.getElementById(`view-${viewId}`);
        if (viewEl) {
          viewEl.classList.toggle('active', viewId === activeView);
        }
      });

      if (activeView === VIEW_IDS.EDITOR) {
        // Immediate synchronous canvas dimension setup
        setTimeout(() => {
          this.views[VIEW_IDS.EDITOR].onActivated();
        }, 10);
      } else if (activeView === VIEW_IDS.PREVIEW) {
        this.views[VIEW_IDS.PREVIEW].drawPreview();
      }
    });
  }

  bindFileDropAndImport() {
    const fileInput = document.getElementById('font-file-input');

    fileInput?.addEventListener('change', async e => {
      const file = e.target.files?.[0];
      if (file) {
        try {
          await loadFontFile(file);
          eventBus.emit('toast:show', t('msg_font_loaded'));
          editorStore.setView(VIEW_IDS.GLYPHS);
        } catch (err) {
          console.error('Error loading font:', err);
          eventBus.emit('toast:show', t('msg_error_load'));
        }
        fileInput.value = '';
      }
    });

    window.addEventListener('dragover', e => e.preventDefault());
    window.addEventListener('drop', async e => {
      e.preventDefault();
      const file = e.dataTransfer?.files?.[0];
      if (file) {
        try {
          await loadFontFile(file);
          eventBus.emit('toast:show', t('msg_font_loaded'));
          editorStore.setView(VIEW_IDS.GLYPHS);
        } catch (err) {
          console.error('Error loading font:', err);
          eventBus.emit('toast:show', t('msg_error_load'));
        }
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new App();
});
