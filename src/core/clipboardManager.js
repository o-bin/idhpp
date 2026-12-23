import { fontStore } from '../state/fontStore.js';
import { editorStore } from '../state/editorStore.js';
import { historyStore } from '../state/historyStore.js';

class ClipboardManager {
  constructor() {
    this.copiedContours = null;
  }

  copySelection() {
    const glyph = fontStore.getSelectedGlyph();
    if (!glyph || !glyph.contours || glyph.contours.length === 0) return false;

    const indices = editorStore.getSelectedContourIndices(glyph);
    if (indices.length > 0) {
      this.copiedContours = indices.map(idx => JSON.parse(JSON.stringify(glyph.contours[idx]))).filter(Boolean);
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

    const startIdx = glyph.contours.length;
    const pasted = this.copiedContours.map(contour => {
      return contour.map(pt => ({
        ...pt,
        x: pt.x + 30,
        y: pt.y + 30
      }));
    });

    glyph.contours = glyph.contours.concat(pasted);

    const pastedIndices = [];
    for (let i = 0; i < pasted.length; i++) {
      pastedIndices.push(startIdx + i);
    }

    if (pastedIndices.length === 1) {
      editorStore.setSelection(pastedIndices[0], -1);
    } else {
      editorStore.setSelectedContours(pastedIndices);
    }

    fontStore.updateGlyph(fontStore.selectedGlyphIndex, glyph);
    return true;
  }
}

export const clipboardManager = new ClipboardManager();
export default clipboardManager;
