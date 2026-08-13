import { eventBus } from '../state/eventBus.js';

class ReferenceLineManager {
  constructor() {
    this.lines = []; // Array of { id, axis: 'x' | 'y', value: number }
  }

  getLines() {
    return this.lines;
  }

  addHLine(y) {
    const line = { id: `h_${Date.now()}_${Math.random()}`, axis: 'y', value: Math.round(y) };
    this.lines.push(line);
    eventBus.emit('canvas:toggled');
    return line;
  }

  addVLine(x) {
    const line = { id: `v_${Date.now()}_${Math.random()}`, axis: 'x', value: Math.round(x) };
    this.lines.push(line);
    eventBus.emit('canvas:toggled');
    return line;
  }

  addBoundLines(box) {
    if (!box) return;
    this.addVLine(box.xMin);
    this.addVLine(box.xMax);
    this.addHLine(box.yMin);
    this.addHLine(box.yMax);
  }

  removeLine(id) {
    this.lines = this.lines.filter(l => l.id !== id);
    eventBus.emit('canvas:toggled');
  }

  clearLines() {
    this.lines = [];
    eventBus.emit('canvas:toggled');
  }
}

export const referenceLineManager = new ReferenceLineManager();
export default referenceLineManager;
