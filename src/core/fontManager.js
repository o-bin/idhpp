import { fontStore } from '../state/fontStore.js';
import { historyStore } from '../state/historyStore.js';

export function addNewGlyph(name = 'new_glyph', unicode = []) {
  const font = fontStore.getFont();
  if (!font) return;

  historyStore.pushState();

  const newGlyf = {
    name,
    unicode: Array.isArray(unicode) ? unicode : [unicode],
    advanceWidth: 512,
    leftSideBearing: 0,
    contours: []
  };

  font.glyf.push(newGlyf);
  fontStore.setSelectedGlyphIndex(font.glyf.length - 1);
  fontStore.updateGlyph(font.glyf.length - 1, newGlyf);
}

export function duplicateGlyph(index) {
  const font = fontStore.getFont();
  if (!font || !font.glyf[index]) return;

  historyStore.pushState();
  const source = font.glyf[index];
  const copy = JSON.parse(JSON.stringify(source));
  copy.name = `${source.name || 'glyph'}_copy`;

  font.glyf.splice(index + 1, 0, copy);
  fontStore.setSelectedGlyphIndex(index + 1);
  fontStore.updateGlyph(index + 1, copy);
}

export function deleteGlyph(index) {
  const font = fontStore.getFont();
  if (!font || font.glyf.length <= 1) return;

  historyStore.pushState();
  font.glyf.splice(index, 1);
  const nextIndex = Math.max(0, index - 1);
  fontStore.setSelectedGlyphIndex(nextIndex);
  fontStore.setFont(font);
}

export function sortGlyphsByUnicode() {
  const font = fontStore.getFont();
  if (!font || !font.glyf || font.glyf.length <= 1) return false;

  historyStore.pushState();

  const notdefIndex = font.glyf.findIndex(g => g.name === '.notdef');
  const notdef = notdefIndex >= 0 ? font.glyf.splice(notdefIndex, 1)[0] : font.glyf.shift();

  font.glyf.sort((a, b) => {
    const uA = (a.unicode && a.unicode.length > 0) ? a.unicode[0] : 0x10FFFF;
    const uB = (b.unicode && b.unicode.length > 0) ? b.unicode[0] : 0x10FFFF;
    return uA - uB;
  });

  font.glyf.unshift(notdef);

  fontStore.setSelectedGlyphIndex(0);
  fontStore.setFont(font);
  return true;
}

export default {
  addNewGlyph,
  duplicateGlyph,
  deleteGlyph,
  sortGlyphsByUnicode
};
