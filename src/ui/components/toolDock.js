import { ICONS } from '../icons.js';
import { EDITOR_TOOLS } from '../../constants/editor.js';
import { editorStore } from '../../state/editorStore.js';
import { fontStore } from '../../state/fontStore.js';
import { historyStore } from '../../state/historyStore.js';
import { clipboardManager } from '../../core/clipboardManager.js';
import { deleteActiveSelection } from '../../core/selectionDeletion.js';
import { reverseContourWinding } from '../../core/pathTransform.js';
import { eventBus } from '../../state/eventBus.js';
import { t } from '../../i18n/index.js';

export class ToolDock {
  constructor(container) {
    this.el = container;
    this.render();
    this.bindEvents();
  }

  render() {
    const isLocked = editorStore.lockMetrics;
    this.el.innerHTML = `
      <div class="editor-tool-dock">
        <button class="tool-btn active" data-tool="${EDITOR_TOOLS.SELECT}" title="${t('tool_select')}">
          ${ICONS.TOOL_SELECT}
        </button>
        <button class="tool-btn" data-tool="${EDITOR_TOOLS.RANGE}" title="Range Selection">
          ${ICONS.TOOL_RANGE}
        </button>
        <button class="tool-btn" data-tool="${EDITOR_TOOLS.PEN}" title="${t('tool_pen')}">
          ${ICONS.TOOL_PEN}
        </button>
        <button class="tool-btn" data-tool="${EDITOR_TOOLS.HANDLE}" title="${t('tool_handle')}">
          ${ICONS.TOOL_HANDLE}
        </button>
        <button class="tool-btn" data-tool="${EDITOR_TOOLS.SHAPE}" title="${t('tool_shape')} (Rectangle)">
          ${ICONS.TOOL_SHAPE}
        </button>
        <button class="tool-btn" data-tool="${EDITOR_TOOLS.CIRCLE}" title="Circle Shape">
          ${ICONS.TOOL_CIRCLE}
        </button>
        <button class="tool-btn" data-tool="${EDITOR_TOOLS.RING}" title="Ring Shape (Anillo)">
          ${ICONS.TOOL_RING}
        </button>
        <button class="tool-btn" id="btn-toggle-winding" title="Invertir dirección de devanado (quitar efecto de transparencia)">
          ${ICONS.SPARKLE}
        </button>
        <div class="tool-separator"></div>
        <button class="tool-btn" id="btn-delete-selection" title="Delete Selected Points / Contours" style="color: var(--danger);">
          ${ICONS.DELETE}
        </button>
        <button class="tool-btn" id="btn-copy-contour" title="Copy Selection (Ctrl+C)">
          ${ICONS.COPY}
        </button>
        <button class="tool-btn" id="btn-paste-contour" title="Paste (Ctrl+V)">
          ${ICONS.PASTE}
        </button>
        <button class="tool-btn ${isLocked ? 'btn-lock-active' : ''}" id="btn-lock-margins" title="Lock/Unlock Margins" style="${isLocked ? 'color: #2563eb; border-color: #2563eb; background-color: rgba(37,99,235,0.08);' : ''}">
          ${isLocked ? ICONS.LOCK_LOCKED : ICONS.LOCK_UNLOCKED}
        </button>
        <button class="tool-btn" id="btn-save-glyph" title="Save Glyph (Ctrl+S)">
          ${ICONS.SAVE}
        </button>
        <button class="tool-btn" id="btn-open-align" title="Align Contours">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="3"/><rect x="8" y="5" width="12" height="4"/><rect x="8" y="15" width="8" height="4"/></svg>
        </button>
        <button class="tool-btn" id="btn-fit-view" title="${t('btn_reset_view')}">
          ${ICONS.FIT_VIEW}
        </button>
        <button class="tool-btn" id="btn-toggle-grid" title="Toggle Grid">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
        </button>
        <button class="tool-btn" id="btn-toggle-guides" title="Toggle Guides">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/></svg>
        </button>
        <button class="tool-btn" id="btn-open-options" title="Margins & Options">
          ${ICONS.SETTINGS}
        </button>
      </div>
    `;
  }

  bindEvents() {
    const toolBtns = this.el.querySelectorAll('.tool-btn[data-tool]');
    toolBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const tool = btn.getAttribute('data-tool');
        editorStore.setTool(tool);
      });
    });

    this.el.querySelector('#btn-delete-selection')?.addEventListener('click', () => {
      deleteActiveSelection();
    });

    this.el.querySelector('#btn-toggle-winding')?.addEventListener('click', () => {
      const glyph = fontStore.getSelectedGlyph();
      if (!glyph || !glyph.contours || glyph.contours.length === 0) return;
      const targetIndices = editorStore.getSelectedContourIndices(glyph);
      if (targetIndices.length === 0) return;

      historyStore.pushState();
      glyph.contours = reverseContourWinding(glyph.contours, targetIndices);
      fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
      eventBus.emit('selection:changed');
    });

    this.el.querySelector('#btn-copy-contour')?.addEventListener('click', () => {
      clipboardManager.copySelection();
    });

    this.el.querySelector('#btn-paste-contour')?.addEventListener('click', () => {
      clipboardManager.paste();
    });

    this.el.querySelector('#btn-lock-margins')?.addEventListener('click', () => {
      editorStore.toggleLockMetrics();
      this.render();
      this.bindEvents();
    });

    this.el.querySelector('#btn-save-glyph')?.addEventListener('click', () => {
      const glyph = fontStore.getSelectedGlyph();
      if (glyph) {
        historyStore.pushState();
        fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
      }
    });

    this.el.querySelector('#btn-open-align')?.addEventListener('click', () => eventBus.emit('editor:toggle_align_sheet'));
    this.el.querySelector('#btn-fit-view')?.addEventListener('click', () => eventBus.emit('editor:fit_view'));
    this.el.querySelector('#btn-toggle-grid')?.addEventListener('click', () => editorStore.toggleGrid());
    this.el.querySelector('#btn-toggle-guides')?.addEventListener('click', () => editorStore.toggleGuides());
    this.el.querySelector('#btn-open-options')?.addEventListener('click', () => eventBus.emit('editor:toggle_options_sheet'));

    eventBus.on('tool:changed', activeTool => {
      toolBtns.forEach(btn => {
        const isMatch = btn.getAttribute('data-tool') === activeTool;
        btn.classList.toggle('active', isMatch);
      });
    });
  }
}

export default ToolDock;
