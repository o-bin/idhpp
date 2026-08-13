import { Viewport } from './viewport.js';
import { renderGrid } from './gridRenderer.js';
import { renderGuidelines, renderMagneticGuides } from './guidelineRenderer.js';
import { renderContours } from './contourRenderer.js';
import { renderNodes } from './nodeRenderer.js';
import { renderBoundingBox } from './boundRenderer.js';
import { fontStore } from '../state/fontStore.js';
import { editorStore } from '../state/editorStore.js';
import { eventBus } from '../state/eventBus.js';

export class EditorCanvas {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.viewport = new Viewport(canvasElement);
    this.animationFrameId = null;
    this.activeSnapGuide = null;
    this.marqueeBox = null;

    this.initCanvasSize();
    this.bindEvents();
    this.setupResizeObserver();
  }

  setupResizeObserver() {
    if (window.ResizeObserver && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(() => {
        this.initCanvasSize();
        this.requestRender();
      });
      this.resizeObserver.observe(this.canvas.parentElement);
    }
  }

  initCanvasSize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(dpr, dpr);
    this.viewport.setTransform(editorStore.zoom, editorStore.pan);
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.initCanvasSize();
      this.requestRender();
    });

    eventBus.on('viewport:changed', ({ zoom, pan }) => {
      this.viewport.setTransform(zoom, pan);
      this.requestRender();
    });

    eventBus.on('font:changed', () => this.requestRender());
    eventBus.on('glyph:selected', () => this.requestRender());
    eventBus.on('selection:changed', () => this.requestRender());
    eventBus.on('canvas:toggled', () => this.requestRender());
    eventBus.on('editor:snap_guide', guide => {
      this.activeSnapGuide = guide;
      this.requestRender();
    });
    eventBus.on('editor:marquee_box', box => {
      this.marqueeBox = box;
      this.requestRender();
    });
  }

  requestRender() {
    if (this.animationFrameId) return;
    this.animationFrameId = requestAnimationFrame(() => {
      this.render();
      this.animationFrameId = null;
    });
  }

  render() {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const width = rect.width;
    const height = rect.height;

    this.ctx.clearRect(0, 0, width, height);

    if (editorStore.showGrid) renderGrid(this.ctx, this.viewport, width, height);

    const font = fontStore.getFont();
    const glyph = fontStore.getSelectedGlyph();

    if (font && editorStore.showGuides) {
      renderGuidelines(this.ctx, this.viewport, width, height, font.metrics, glyph ? glyph.advanceWidth : 512);
    }

    if (this.activeSnapGuide) {
      renderMagneticGuides(this.ctx, this.viewport, width, height, this.activeSnapGuide);
    }

    if (glyph && glyph.contours) {
      renderContours(this.ctx, this.viewport, glyph.contours, editorStore.selectedContourIndex);
      renderNodes(this.ctx, this.viewport, glyph.contours, editorStore.selectedContourIndex, editorStore.selectedPointIndex);
      renderBoundingBox(this.ctx, this.viewport, glyph.contours, editorStore.selectedContourIndex);
    }

    if (this.marqueeBox) {
      const { x0, y0, x1, y1 } = this.marqueeBox;
      const rx = Math.min(x0, x1);
      const ry = Math.min(y0, y1);
      const rw = Math.abs(x1 - x0);
      const rh = Math.abs(y1 - y0);

      this.ctx.save();
      this.ctx.strokeStyle = '#2563eb';
      this.ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
      this.ctx.lineWidth = 1;
      this.ctx.setLineDash([4, 4]);
      this.ctx.fillRect(rx, ry, rw, rh);
      this.ctx.strokeRect(rx, ry, rw, rh);
      this.ctx.restore();
    }
  }

  destroy() {
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    if (this.resizeObserver) this.resizeObserver.disconnect();
  }
}

export default EditorCanvas;
