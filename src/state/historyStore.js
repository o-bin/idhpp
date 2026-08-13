import { eventBus } from './eventBus.js';
import { fontStore } from './fontStore.js';
import { APP_CONFIG } from '../constants/config.js';

class HistoryStore {
  constructor() {
    this.undoStack = [];
    this.redoStack = [];
    this.maxStates = APP_CONFIG.MAX_HISTORY_STATES;
  }

  pushState() {
    const current = fontStore.getFont();
    if (!current) return;
    const snapshot = JSON.stringify(current);
    
    // Prevent duplicate states
    if (this.undoStack.length > 0 && this.undoStack[this.undoStack.length - 1] === snapshot) {
      return;
    }

    this.undoStack.push(snapshot);
    if (this.undoStack.length > this.maxStates) {
      this.undoStack.shift();
    }
    this.redoStack = [];
    this.emitChange();
  }

  undo() {
    if (this.undoStack.length === 0) return false;
    const current = fontStore.getFont();
    if (current) {
      this.redoStack.push(JSON.stringify(current));
    }
    const previousSnapshot = this.undoStack.pop();
    const parsed = JSON.parse(previousSnapshot);
    fontStore.setFont(parsed);
    this.emitChange();
    return true;
  }

  redo() {
    if (this.redoStack.length === 0) return false;
    const current = fontStore.getFont();
    if (current) {
      this.undoStack.push(JSON.stringify(current));
    }
    const nextSnapshot = this.redoStack.pop();
    const parsed = JSON.parse(nextSnapshot);
    fontStore.setFont(parsed);
    this.emitChange();
    return true;
  }

  canUndo() {
    return this.undoStack.length > 0;
  }

  canRedo() {
    return this.redoStack.length > 0;
  }

  clear() {
    this.undoStack = [];
    this.redoStack = [];
    this.emitChange();
  }

  emitChange() {
    eventBus.emit('history:changed', {
      canUndo: this.canUndo(),
      canRedo: this.canRedo()
    });
  }
}

export const historyStore = new HistoryStore();
export default historyStore;
