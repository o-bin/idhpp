/**
 * Pre-export validation for fonts.
 * Detects conflicts like duplicate Unicode codepoints that would crash TTFWriter.
 *
 * @param {Object} fontData - The raw or normalized font data
 * @returns {{ valid: boolean, errors: string[], warnings: string[] }}
 */
export function validateFontForExport(fontData) {
  const errors = [];
  const warnings = [];

  if (!fontData || !Array.isArray(fontData.glyf)) {
    return { valid: false, errors: ['Invalid font data structure.'], warnings };
  }

  const unicodeMap = new Map();

  fontData.glyf.forEach((glyph, index) => {
    // Skip .notdef index 0
    if (index === 0 && glyph?.name === '.notdef') return;

    const unicodes = Array.isArray(glyph.unicode)
      ? glyph.unicode
      : (glyph.unicode != null ? [glyph.unicode] : []);

    unicodes.forEach(code => {
      const numCode = Number(code);
      if (!isNaN(numCode) && numCode > 0) {
        const glyphName = glyph.name || `glyph_${index}`;
        if (unicodeMap.has(numCode)) {
          unicodeMap.get(numCode).push(glyphName);
        } else {
          unicodeMap.set(numCode, [glyphName]);
        }
      }
    });
  });

  // Check duplicate unicode mappings
  for (const [code, glyphNames] of unicodeMap.entries()) {
    if (glyphNames.length > 1) {
      const hex = 'U+' + code.toString(16).toUpperCase().padStart(4, '0');
      errors.push(`Duplicate Unicode ${hex} assigned to multiple glyphs: ${glyphNames.join(', ')}`);
    }
  }

  const metrics = fontData.metrics || {};
  if (metrics.unitsPerEm && (metrics.unitsPerEm < 64 || metrics.unitsPerEm > 16384)) {
    warnings.push(`unitsPerEm (${metrics.unitsPerEm}) is outside the recommended range (64 - 16384).`);
  }

  if (metrics.ascent != null && metrics.descent != null && metrics.ascent <= metrics.descent) {
    warnings.push(`Ascender (${metrics.ascent}) should be greater than Descender (${metrics.descent}).`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

export default {
  validateFontForExport
};
