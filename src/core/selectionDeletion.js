import { fontStore } from '../state/fontStore.js';
import { editorStore } from '../state/editorStore.js';
import { historyStore } from '../state/historyStore.js';
import { deleteSelectedPoint } from './pointManager.js';

export function deleteActiveSelection() {
  const glyph = fontStore.getSelectedGlyph();
  const glyphIndex = fontStore.selectedGlyphIndex;
  if (!glyph || glyphIndex < 0 || !glyph.contours) return false;

  const cIdx = editorStore.selectedContourIndex;
  const pIdx = editorStore.selectedPointIndex;

  // 1. Single Node deletion
  if (cIdx >= 0 && pIdx >= 0) {
    return deleteSelectedPoint(glyphIndex, cIdx, pIdx);
  }

  // 2. Whole Glyph (All Contours) deletion
  if (cIdx === -2) {
    if (glyph.contours.length === 0) return false;
    historyStore.pushState();
    glyph.contours = [];
    editorStore.clearSelection();
    fontStore.updateGlyph(glyphIndex, glyph);
    return true;
  }

  // 3. Multi-selection or Single Contour deletion
  const selectedIndices = editorStore.getSelectedContourIndices(glyph);
  if (selectedIndices.length > 0) {
    historyStore.pushState();
    const toDelete = new Set(selectedIndices);
    glyph.contours = glyph.contours.filter((_, idx) => !toDelete.has(idx));
    editorStore.clearSelection();
    fontStore.updateGlyph(glyphIndex, glyph);
    return true;
  }

  return false;
}

export default {
  deleteActiveSelection
};
