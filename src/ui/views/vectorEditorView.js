import { EditorCanvas } from '../../canvas/editorCanvas.js';
import { ToolManager } from '../../tools/toolManager.js';
import { GestureManager } from '../../touch/gestureManager.js';
import { ToolDock } from '../components/toolDock.js';
import { BottomSheet } from '../components/bottomSheet.js';
import { AlignDock } from '../components/alignDock.js';
import { PointToolbar } from '../components/pointToolbar.js';
import { fontStore } from '../../state/fontStore.js';
import { editorStore } from '../../state/editorStore.js';
import { clipboardManager } from '../../core/clipboardManager.js';
import { deleteActiveSelection } from '../../core/selectionDeletion.js';
import { eventBus } from '../../state/eventBus.js';
import { formatUnicodeHex } from '../../core/glyphUtils.js';
import { VIEW_IDS } from '../../constants/config.js';

export class VectorEditorView {
  constructor(container) {
    this.el = container;
    this.render();
    this.initCanvasAndTools();
    this.bindEvents();
  }

  render() {
    this.el.innerHTML = `
      <div class="editor-container">
        <div class="editor-info-bar">
          <span id="editor-glyph-title">Glyph: A</span>
          <span id="editor-coords">X: 0 Y: 0</span>
          <span id="editor-stats">C: 0 | N: 0</span>
        </div>
        <div class="editor-canvas-wrapper" id="canvas-wrapper">
          <canvas class="editor-canvas" id="main-editor-canvas"></canvas>
          <div id="point-toolbar-container"></div>
          <div class="editor-floating-actions">
            <button class="btn-floating" id="btn-float-zoomin" title="Zoom In">+</button>
            <button class="btn-floating" id="btn-float-zoomout" title="Zoom Out">&minus;</button>
          </div>
        </div>
        <div id="editor-align-drawer" class="hidden" style="max-height: 40vh; overflow-y: auto; padding: 8px; background: var(--bg-surface); border-top: 1px solid var(--border-medium); touch-action: pan-y;"></div>
        <div id="editor-options-drawer" class="hidden" style="max-height: 45vh; overflow-y: auto; padding: 8px; background: var(--bg-surface); border-top: 1px solid var(--border-medium); touch-action: pan-y;"></div>
        <div id="editor-dock-container"></div>
      </div>`;

    this.toolDock = new ToolDock(this.el.querySelector('#editor-dock-container'));
    this.alignDock = new AlignDock(this.el.querySelector('#editor-align-drawer'));
    this.bottomSheet = new BottomSheet(this.el.querySelector('#editor-options-drawer'));
    this.pointToolbar = new PointToolbar(this.el.querySelector('#point-toolbar-container'));
  }

  initCanvasAndTools() {
    const canvasEl = this.el.querySelector('#main-editor-canvas');
    this.canvasWrapper = this.el.querySelector('#canvas-wrapper');
    this.canvasInstance = new EditorCanvas(canvasEl);
    this.toolManager = new ToolManager(this.canvasInstance.viewport);
    this.gestureManager = new GestureManager(this.canvasWrapper, this.toolManager, this.canvasInstance.viewport);
    this.updateInfoBar();
  }

  onActivated() {
    this.canvasInstance.initCanvasSize();
    this.updateInfoBar();
    const font = fontStore.getFont();
    const glyph = fontStore.getSelectedGlyph();
    if (glyph && font) {
      this.canvasInstance.viewport.fitToGlyph(glyph, font.metrics);
      editorStore.setZoom(this.canvasInstance.viewport.zoom);
      editorStore.setPan(this.canvasInstance.viewport.pan);
    }
    this.canvasInstance.requestRender();
  }

  updateInfoBar() {
    const glyph = fontStore.getSelectedGlyph();
    const titleEl = this.el.querySelector('#editor-glyph-title');
    const statsEl = this.el.querySelector('#editor-stats');
    if (glyph && titleEl && statsEl) {
      const uStr = formatUnicodeHex(glyph.unicode);
      const isWhole = editorStore.selectedContourIndex === -2;
      const selIndices = editorStore.getSelectedContourIndices(glyph);
      let selLabel = '';
      if (isWhole) {
        selLabel = ' [Whole Glyph]';
      } else if (selIndices.length > 1) {
        selLabel = ` [${selIndices.length} Objects Selected]`;
      } else if (selIndices.length === 1) {
        selLabel = ` [Contour #${selIndices[0]}]`;
      }
      titleEl.textContent = `${glyph.name || 'unnamed'} (${uStr || 'no hex'})${selLabel}`;
      const cCount = glyph.contours ? glyph.contours.length : 0;
      const nCount = (glyph.contours || []).reduce((acc, c) => acc + c.length, 0);
      statsEl.textContent = `C: ${cCount} | N: ${nCount}`;
      this.bottomSheet.renderGlyphActions(glyph, fontStore.selectedGlyphIndex);
    }
  }

  bindEvents() {
    this.canvasWrapper?.addEventListener('pointermove', e => {
      const rect = this.canvasWrapper.getBoundingClientRect();
      const pt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      const fontPt = this.canvasInstance.viewport.screenToFont(pt);
      const coordsEl = this.el.querySelector('#editor-coords');
      if (coordsEl) coordsEl.textContent = `X: ${Math.round(fontPt.x)} Y: ${Math.round(fontPt.y)}`;
    });

    this.el.querySelector('.editor-floating-actions')?.addEventListener('pointerdown', e => e.stopPropagation());

    window.addEventListener('keydown', e => {
      // Strictly ignore keyboard shortcuts if focus is inside any input element OR if user is not in the vector editor view
      const activeEl = document.activeElement;
      const tag = activeEl?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || activeEl?.isContentEditable) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
      if (editorStore.currentView !== VIEW_IDS.EDITOR) return;

      const isCmd = e.ctrlKey || e.metaKey;
      if (isCmd && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        editorStore.selectAll();
      } else if (isCmd && (e.key === 'c' || e.key === 'C')) {
        e.preventDefault();
        clipboardManager.copySelection();
      } else if (isCmd && (e.key === 'v' || e.key === 'V')) {
        e.preventDefault();
        clipboardManager.paste();
      } else if (isCmd && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        fontStore.updateGlyph(fontStore.selectedGlyphIndex, fontStore.getSelectedGlyph());
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteActiveSelection();
      }
    });

    this.el.querySelector('#btn-float-zoomin')?.addEventListener('click', () => editorStore.setZoom(editorStore.zoom * 1.25));
    this.el.querySelector('#btn-float-zoomout')?.addEventListener('click', () => editorStore.setZoom(editorStore.zoom / 1.25));

    eventBus.on('editor:toggle_align_sheet', () => {
      this.el.querySelector('#editor-options-drawer')?.classList.add('hidden');
      this.el.querySelector('#editor-align-drawer')?.classList.toggle('hidden');
    });
    eventBus.on('editor:toggle_options_sheet', () => {
      this.el.querySelector('#editor-align-drawer')?.classList.add('hidden');
      this.el.querySelector('#editor-options-drawer')?.classList.toggle('hidden');
    });
    eventBus.on('editor:fit_view', () => this.onActivated());
    eventBus.on('glyph:selected', () => this.onActivated());
    eventBus.on('selection:changed', () => this.updateInfoBar());
    eventBus.on('font:changed', () => this.updateInfoBar());
  }
}

export default VectorEditorView;
