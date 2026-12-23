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
    this.lockMetrics = true;
    this.selectedContourIndex = -1; // -1: none, -2: all, -3: custom multi-selection, >= 0: single
    this.selectedPointIndex = -1;
    this.selectedContourIndices = []; // Stores list of selected indices for multi-selection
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

  setSelection(contourIndex, pointIndex = -1) {
    this.selectedContourIndex = contourIndex;
    this.selectedPointIndex = pointIndex;
    if (contourIndex >= 0) {
      this.selectedContourIndices = [contourIndex];
    } else if (contourIndex === -2) {
      this.selectedContourIndices = [];
    } else {
      this.selectedContourIndices = [];
    }
    eventBus.emit('selection:changed', {
      contourIndex,
      pointIndex,
      selectedIndices: this.selectedContourIndices
    });
  }

  setSelectedContours(indices) {
    const list = Array.from(new Set(indices)).filter(i => i >= 0).sort((a, b) => a - b);
    this.selectedContourIndices = list;
    this.selectedPointIndex = -1;
    if (list.length === 0) {
      this.selectedContourIndex = -1;
    } else if (list.length === 1) {
      this.selectedContourIndex = list[0];
    } else {
      this.selectedContourIndex = -3;
    }
    eventBus.emit('selection:changed', {
      contourIndex: this.selectedContourIndex,
      pointIndex: -1,
      selectedIndices: this.selectedContourIndices
    });
  }

  toggleContourSelection(cIdx) {
    if (cIdx < 0) return;
    const current = new Set(this.selectedContourIndices);
    if (current.has(cIdx)) {
      current.delete(cIdx);
    } else {
      current.add(cIdx);
    }
    this.setSelectedContours(Array.from(current));
  }

  isContourSelected(cIdx) {
    if (this.selectedContourIndex === -2) return true;
    if (this.selectedContourIndex === cIdx) return true;
    return this.selectedContourIndices.includes(cIdx);
  }

  getSelectedContourIndices(glyphOrContours) {
    if (this.selectedContourIndex === -2) {
      const contours = Array.isArray(glyphOrContours) ? glyphOrContours : glyphOrContours?.contours;
      return (contours || []).map((_, i) => i);
    }
    if (this.selectedContourIndices.length > 0) {
      return [...this.selectedContourIndices];
    }
    if (this.selectedContourIndex >= 0) {
      return [this.selectedContourIndex];
    }
    return [];
  }

  selectAll() {
    this.selectedContourIndex = -2;
    this.selectedPointIndex = -1;
    this.selectedContourIndices = [];
    eventBus.emit('selection:changed', { contourIndex: -2, pointIndex: -1, selectedIndices: [] });
  }

  isAllSelected() {
    return this.selectedContourIndex === -2;
  }

  clearSelection() {
    this.selectedContourIndex = -1;
    this.selectedPointIndex = -1;
    this.selectedContourIndices = [];
    eventBus.emit('selection:changed', { contourIndex: -1, pointIndex: -1, selectedIndices: [] });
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
