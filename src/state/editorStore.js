import { eventBus } from './eventBus.js';
import { EDITOR_TOOLS, CANVAS_CONFIG } from '../constants/editor.js';
import { VIEW_IDS } from '../constants/config.js';

class EditorStore {
  constructor() {
    this.currentView = VIEW_IDS.GLYPHS;
    this.activeTool = EDITOR_TOOLS.SELECT;
    this.zoom = CANVAS_CONFIG.DEFAULT_ZOOM;
    this.pan = { x: 0, y: 0 };
    this.showGrid = true;
    this.showGuides = true;
    this.lockMetrics = true; // Locked by default (blue) to prevent accidental advance drag
    this.selectedContourIndex = -1;
    this.selectedPointIndex = -1;
  }

  setView(viewId) {
    if (this.currentView !== viewId) {
      this.currentView = viewId;
      eventBus.emit('view:changed', viewId);
    }
  }

  setTool(toolId) {
    if (this.activeTool !== toolId) {
      this.activeTool = toolId;
      eventBus.emit('tool:changed', toolId);
    }
  }

  setZoom(zoom) {
    const clamped = Math.max(CANVAS_CONFIG.MIN_ZOOM, Math.min(CANVAS_CONFIG.MAX_ZOOM, zoom));
    this.zoom = clamped;
    eventBus.emit('viewport:changed', { zoom: this.zoom, pan: this.pan });
  }

  setPan(pan) {
    this.pan = { ...pan };
    eventBus.emit('viewport:changed', { zoom: this.zoom, pan: this.pan });
  }

  setSelection(contourIndex, pointIndex) {
    this.selectedContourIndex = contourIndex;
    this.selectedPointIndex = pointIndex;
    eventBus.emit('selection:changed', { contourIndex, pointIndex });
  }

  selectAll() {
    this.setSelection(-2, -1);
  }

  isAllSelected() {
    return this.selectedContourIndex === -2;
  }

  clearSelection() {
    this.setSelection(-1, -1);
  }

  toggleLockMetrics() {
    this.lockMetrics = !this.lockMetrics;
    eventBus.emit('editor:lock_metrics_toggled', this.lockMetrics);
  }

  toggleGrid() {
    this.showGrid = !this.showGrid;
    eventBus.emit('canvas:toggled', { grid: this.showGrid, guides: this.showGuides });
  }

  toggleGuides() {
    this.showGuides = !this.showGuides;
    eventBus.emit('canvas:toggled', { grid: this.showGrid, guides: this.showGuides });
  }
}

export const editorStore = new EditorStore();
export default editorStore;
