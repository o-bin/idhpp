export function formatUnicodeHex(unicodeList) {
  if (!unicodeList || unicodeList.length === 0) return '';
  return unicodeList.map(u => '$' + Number(u).toString(16).toUpperCase().padStart(4, '0')).join(', ');
}

export function parseUnicodeInput(inputStr) {
  if (!inputStr) return [];
  const parts = inputStr.split(/[,;\s]+/);
  const result = [];
  for (let part of parts) {
    part = part.trim();
    if (!part) continue;
    if (part.startsWith('$') || part.startsWith('0x') || part.startsWith('U+') || part.startsWith('u+')) {
      const hex = part.replace(/^(\$|0x|U\+|u\+)/, '');
      const code = parseInt(hex, 16);
      if (!isNaN(code)) result.push(code);
    } else {
      const code = parseInt(part, 10);
      if (!isNaN(code)) result.push(code);
    }
  }
  return result;
}

export function cloneContours(contours) {
  if (!contours) return [];
  return contours.map(contour => {
    return contour.map(pt => ({
      x: Math.round(pt.x),
      y: Math.round(pt.y),
      onCurve: Boolean(pt.onCurve)
    }));
  });
}

export function createEmptyGlyph(name = 'new_glyph', unicode = []) {
  return {
    name,
    unicode,
    advanceWidth: 512,
    contours: []
  };
}

export default {
  formatUnicodeHex,
  parseUnicodeInput,
  cloneContours,
  createEmptyGlyph
};
