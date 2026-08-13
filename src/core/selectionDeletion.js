import { fontStore } from '../state/fontStore.js';
import { editorStore } from '../state/editorStore.js';
import { historyStore } from '../state/historyStore.js';
import { deleteSelectedPoint } from './pointManager.js';
import { eventBus } from '../state/eventBus.js';

export function deleteActiveSelection() {
  const glyph = fontStore.getSelectedGlyph();
  const glyphIndex = fontStore.selectedGlyphIndex;
  if (!glyph || glyphIndex < 0) return false;

  const cIdx = editorStore.selectedContourIndex;
  const pIdx = editorStore.selectedPointIndex;

  // 1. Single Node deletion
  if (cIdx >= 0 && pIdx >= 0) {
    const success = deleteSelectedPoint(glyphIndex, cIdx, pIdx);
    if (success) eventBus.emit('toast:show', 'Point deleted.');
    return success;
  }

  // 2. Whole Glyph (All Contours) deletion (removeshapes of all contours)
  if (cIdx === -2) {
    if (!glyph.contours || glyph.contours.length === 0) return false;
    historyStore.pushState();
    glyph.contours = [];
    editorStore.clearSelection();
    fontStore.updateGlyph(glyphIndex, glyph);
    eventBus.emit('toast:show', 'All contours deleted.');
    return true;
  }

  // 3. Single Contour deletion (removeshapes of single contour)
  if (cIdx >= 0 && glyph.contours && glyph.contours[cIdx]) {
    historyStore.pushState();
    glyph.contours.splice(cIdx, 1);
    editorStore.clearSelection();
    fontStore.updateGlyph(glyphIndex, glyph);
    eventBus.emit('toast:show', 'Contour deleted.');
    return true;
  }

  return false;
}

export default {
  deleteActiveSelection
};
