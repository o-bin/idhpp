import { computeGlyphBBox } from '../math/bbox.js';
import { resolveGlyphName } from './glyphNameResolver.js';

const DEFAULT_NOTDEF_CONTOURS = [
  [
    { x: 34, y: 0, onCurve: true },
    { x: 34, y: 682, onCurve: true },
    { x: 306, y: 682, onCurve: true },
    { x: 306, y: 0, onCurve: true }
  ],
  [
    { x: 68, y: 34, onCurve: true },
    { x: 272, y: 34, onCurve: true },
    { x: 272, y: 648, onCurve: true },
    { x: 68, y: 648, onCurve: true }
  ]
];

/**
 * Prepares and sanitizes glyph objects for TrueType SFNT compilation.
 * Guarantees bounding box accuracy, integer coordinates, and proper .notdef positioning.
 *
 * @param {Array} rawGlyfs - Array of glyph data objects
 * @param {Object} [options] - Sanitization options
 * @returns {Array} Fully normalized and sorted glyf array
 */
export function sanitizeGlyphsForExport(rawGlyfs = [], options = {}) {
  const glyphs = [...rawGlyfs];

  // 1. Separate or create .notdef at index 0
  let notdefIndex = glyphs.findIndex(g => g?.name === '.notdef');
  let notdefGlyph = notdefIndex >= 0 ? glyphs.splice(notdefIndex, 1)[0] : null;

  if (!notdefGlyph) {
    notdefGlyph = {
      name: '.notdef',
      unicode: [],
      advanceWidth: 374,
      leftSideBearing: 34,
      contours: DEFAULT_NOTDEF_CONTOURS
    };
  } else {
    notdefGlyph.name = '.notdef';
    // .notdef should not be mapped to ASCII NUL in cmap table
    notdefGlyph.unicode = [];
    if (!notdefGlyph.contours || notdefGlyph.contours.length === 0) {
      notdefGlyph.contours = DEFAULT_NOTDEF_CONTOURS;
      notdefGlyph.advanceWidth = notdefGlyph.advanceWidth || 374;
      notdefGlyph.leftSideBearing = notdefGlyph.leftSideBearing ?? 34;
    }
  }

  // 2. Normalize and compute bounding boxes for all remaining glyphs
  const processed = glyphs.map((g, idx) => {
    const contours = (g.contours || []).map(contour =>
      contour.map(pt => ({
        x: Math.round(pt.x || 0),
        y: Math.round(pt.y || 0),
        onCurve: Boolean(pt.onCurve)
      }))
    );

    const box = computeGlyphBBox(contours);
    const xMin = Math.round(box.xMin);
    const yMin = Math.round(box.yMin);
    const xMax = Math.round(box.xMax);
    const yMax = Math.round(box.yMax);

    const rawUnicodes = Array.isArray(g.unicode) ? g.unicode : (g.unicode != null ? [g.unicode] : []);
    const unicode = rawUnicodes.map(u => Number(u)).filter(u => !isNaN(u) && u > 0);

    const leftSideBearing = g.leftSideBearing != null ? Math.round(g.leftSideBearing) : (contours.length > 0 ? xMin : 0);
    const advanceWidth = Math.max(16, Math.round(g.advanceWidth || (xMax > 0 ? xMax + 32 : 512)));

    const name = resolveGlyphName({ ...g, unicode }, idx + 1);

    return {
      name,
      unicode,
      advanceWidth,
      leftSideBearing,
      xMin,
      yMin,
      xMax,
      yMax,
      contours
    };
  });

  // 3. Sort glyphs by Unicode codepoint (ascending)
  if (options.sortGlyphs !== false) {
    processed.sort((a, b) => {
      const uA = a.unicode.length > 0 ? a.unicode[0] : 0x10FFFF;
      const uB = b.unicode.length > 0 ? b.unicode[0] : 0x10FFFF;
      return uA - uB;
    });
  }

  // 4. Compute bounding box for .notdef
  const notdefContours = (notdefGlyph.contours || []).map(c => c.map(pt => ({
    x: Math.round(pt.x),
    y: Math.round(pt.y),
    onCurve: Boolean(pt.onCurve)
  })));
  const notdefBox = computeGlyphBBox(notdefContours);
  const finalNotdef = {
    name: '.notdef',
    unicode: [],
    advanceWidth: Math.max(16, Math.round(notdefGlyph.advanceWidth || 374)),
    leftSideBearing: Math.round(notdefGlyph.leftSideBearing ?? notdefBox.xMin),
    xMin: Math.round(notdefBox.xMin),
    yMin: Math.round(notdefBox.yMin),
    xMax: Math.round(notdefBox.xMax),
    yMax: Math.round(notdefBox.yMax),
    contours: notdefContours
  };

  // 5. Place .notdef strictly at index 0
  return [finalNotdef, ...processed];
}

export default {
  sanitizeGlyphsForExport
};
