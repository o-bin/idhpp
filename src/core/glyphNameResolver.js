import stringModule from 'fonteditor-core/lib/ttf/util/string';

const stringUtil = stringModule?.default || stringModule;

/**
 * Resolves a standardized glyph name for TrueType font export.
 * Follows PostScript / OpenType naming conventions.
 *
 * @param {Object} glyph - The glyph data object
 * @param {number} index - Index of glyph in glyf array
 * @returns {string} Sanitized glyph name
 */
export function resolveGlyphName(glyph, index) {
  if (index === 0) {
    return '.notdef';
  }

  const explicitName = typeof glyph?.name === 'string' ? glyph.name.trim() : '';
  if (explicitName && explicitName !== '.notdef') {
    // Sanitize name: remove spaces, keep standard PostScript characters
    const sanitized = explicitName.replace(/[\s\/\\]+/g, '_');
    if (sanitized.length > 0) return sanitized;
  }

  const unicodeList = Array.isArray(glyph?.unicode) ? glyph.unicode : (glyph?.unicode ? [glyph.unicode] : []);
  if (unicodeList.length > 0 && unicodeList[0] != null) {
    const code = Number(unicodeList[0]);
    if (!isNaN(code)) {
      if (typeof stringUtil?.getUnicodeName === 'function') {
        const postName = stringUtil.getUnicodeName(code);
        if (postName) return postName;
      }
      return `uni${code.toString(16).toUpperCase().padStart(4, '0')}`;
    }
  }

  return `glyph_${index}`;
}

export default {
  resolveGlyphName
};
