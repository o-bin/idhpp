import { Font, TTF } from 'fonteditor-core';
import { fontStore } from '../state/fontStore.js';
import { historyStore } from '../state/historyStore.js';
import { DEFAULT_FONT_METRICS, DEFAULT_FONT_NAME } from '../constants/fontDefaults.js';

export function loadFontFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const ext = file.name.slice(file.name.lastIndexOf('.') + 1).toLowerCase();

    if (ext === 'json') {
      reader.onload = e => {
        try {
          const data = JSON.parse(e.target.result);
          historyStore.clear();
          fontStore.setFont(data);
          resolve(data);
        } catch (err) {
          reject(err);
        }
      };
      reader.readAsText(file);
      return;
    }

    reader.onload = e => {
      try {
        const buffer = e.target.result;
        const fontObject = Font.create(buffer, {
          type: ext === 'svg' ? 'svg' : ext === 'woff' ? 'woff' : ext === 'woff2' ? 'woff2' : ext === 'otf' ? 'otf' : 'ttf'
        });

        // Convert compound glyphs to simple contours using fonteditor TTF logic
        const ttf = new TTF(fontObject.data);
        ttf.compound2simple();
        const raw = ttf.get();

        const normalized = normalizeFontData(raw);
        historyStore.clear();
        fontStore.setFont(normalized);
        resolve(normalized);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;

    if (ext === 'svg') {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  });
}

function normalizeFontData(raw) {
  const metrics = {
    unitsPerEm: raw.head?.unitsPerEm || DEFAULT_FONT_METRICS.unitsPerEm,
    ascent: raw.hhea?.ascent ?? raw.os2?.sTypoAscender ?? DEFAULT_FONT_METRICS.ascent,
    descent: raw.hhea?.descent ?? raw.os2?.sTypoDescender ?? DEFAULT_FONT_METRICS.descent,
    capHeight: raw.os2?.sCapHeight ?? DEFAULT_FONT_METRICS.capHeight,
    xHeight: raw.os2?.sxHeight ?? DEFAULT_FONT_METRICS.xHeight,
    lineGap: raw.hhea?.lineGap ?? DEFAULT_FONT_METRICS.lineGap
  };

  const name = {
    fontFamily: raw.name?.fontFamily || DEFAULT_FONT_NAME.fontFamily,
    fontSubFamily: raw.name?.fontSubFamily || DEFAULT_FONT_NAME.fontSubFamily,
    postScriptName: raw.name?.postScriptName || DEFAULT_FONT_NAME.postScriptName,
    fullName: raw.name?.fullName || DEFAULT_FONT_NAME.fullName,
    version: raw.name?.version || DEFAULT_FONT_NAME.version
  };

  const glyf = (raw.glyf || []).map((g, i) => {
    return {
      name: g.name || (i === 0 ? '.notdef' : `glyph_${i}`),
      unicode: g.unicode || [],
      advanceWidth: g.advanceWidth || 512,
      leftSideBearing: g.leftSideBearing || 0,
      contours: (g.contours || []).map(c => {
        return c.map(pt => ({
          x: Math.round(pt.x),
          y: Math.round(pt.y),
          onCurve: Boolean(pt.onCurve)
        }));
      })
    };
  });

  return { metrics, name, glyf };
}

export default {
  loadFontFile
};
