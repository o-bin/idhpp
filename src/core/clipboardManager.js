import { fontStore } from '../state/fontStore.js';
import { editorStore } from '../state/editorStore.js';
import { historyStore } from '../state/historyStore.js';
import { eventBus } from '../state/eventBus.js';

class ClipboardManager {
  constructor() {
    this.copiedContours = null;
  }

  copySelection() {
    const glyph = fontStore.getSelectedGlyph();
    if (!glyph || !glyph.contours) return false;

    const cIdx = editorStore.selectedContourIndex;
    if (cIdx >= 0 && glyph.contours[cIdx]) {
      this.copiedContours = [JSON.parse(JSON.stringify(glyph.contours[cIdx]))];
    } else {
      this.copiedContours = JSON.parse(JSON.stringify(glyph.contours));
    }
    return true;
  }

  hasClipboardData() {
    return Boolean(this.copiedContours && this.copiedContours.length > 0);
  }

  paste() {
    if (!this.hasClipboardData()) return false;
    const glyph = fontStore.getSelectedGlyph();
    if (!glyph) return false;

    historyStore.pushState();
    if (!glyph.contours) glyph.contours = [];

    // Paste with small offset (e.g. +30, +30)
    const pasted = this.copiedContours.map(contour => {
      return contour.map(pt => ({
        ...pt,
        x: pt.x + 30,
        y: pt.y + 30
      }));
    });

    glyph.contours = glyph.contours.concat(pasted);
    editorStore.setSelection(glyph.contours.length - 1, -1);
    fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
    return true;
  }
}

export const clipboardManager = new ClipboardManager();
export default clipboardManager;
