import { Font } from 'fonteditor-core';
import { fontStore } from '../state/fontStore.js';
import { EXPORT_FORMATS } from '../constants/actions.js';
import { eventBus } from '../state/eventBus.js';

export function exportFont(format = EXPORT_FORMATS.TTF) {
  const fontData = fontStore.getFont();
  if (!fontData) return;

  const fileName = (fontData.name?.fontFamily || 'idhpp_font').replace(/\s+/g, '_');

  try {
    if (format === EXPORT_FORMATS.JSON) {
      const jsonStr = JSON.stringify(fontData, null, 2);
      const base64Str = 'data:application/json;charset=utf-8;base64,' + btoa(unescape(encodeURIComponent(jsonStr)));
      downloadFile(`${fileName}.json`, base64Str);
      return;
    }

    const font = Font.create();
    const ttf = font.get();
    applyFontDataToTTF(ttf, fontData);
    font.set(ttf);

    const writeType = format === 'woff2' ? 'woff' : format;
    const buffer = font.write({ type: writeType });
    const base64Content = Font.toBase64(buffer);
    const mimeType = format === 'svg' ? 'image/svg+xml' : 'font/' + format;
    const dataUri = `data:${mimeType};charset=utf-8;base64,${base64Content}`;

    downloadFile(`${fileName}.${format}`, dataUri);
    eventBus.emit('toast:show', `Font downloaded: ${fileName}.${format}`);
  } catch (err) {
    console.error('Export error:', err);
    eventBus.emit('toast:show', `Export error: ${err.message || 'Unknown error'}`);
  }
}

function applyFontDataToTTF(ttf, fontData) {
  const m = fontData.metrics || {};
  const n = fontData.name || {};

  ttf.head.unitsPerEm = m.unitsPerEm || 1024;
  ttf.hhea.ascent = m.ascent || 812;
  ttf.hhea.descent = m.descent || -212;
  ttf.hhea.lineGap = m.lineGap || 90;

  // fonteditor-core uses 'OS/2' as the table key, not 'os2'
  const os2 = ttf['OS/2'];
  if (os2) {
    os2.sTypoAscender = m.ascent || 812;
    os2.sTypoDescender = m.descent || -212;
    os2.sCapHeight = m.capHeight || 700;
    os2.sxHeight = m.xHeight || 500;
    os2.usWinAscent = Math.abs(m.ascent || 812);
    os2.usWinDescent = Math.abs(m.descent || -212);
  }

  ttf.name.fontFamily = n.fontFamily || 'idhpp Font';
  ttf.name.fontSubFamily = n.fontSubFamily || 'Regular';
  ttf.name.fullName = n.fullName || `${ttf.name.fontFamily} Regular`;
  ttf.name.postScriptName = n.postScriptName || ttf.name.fontFamily.replace(/\s+/g, '');
  ttf.name.version = n.version || 'Version 1.000';

  ttf.post.format = 3;

  const glyfs = (fontData.glyf || []).map((g, idx) => {
    const contours = (g.contours || []).map(c => c.map(pt => ({
      x: Math.round(pt.x),
      y: Math.round(pt.y),
      onCurve: Boolean(pt.onCurve)
    })));

    return {
      name: g.name || (idx === 0 ? '.notdef' : `glyph_${idx}`),
      unicode: Array.isArray(g.unicode) ? g.unicode : (g.unicode ? [g.unicode] : (idx === 0 ? [0] : [])),
      advanceWidth: Math.max(32, Math.round(g.advanceWidth || 512)),
      leftSideBearing: Math.round(g.leftSideBearing || 0),
      contours
    };
  });

  if (glyfs.length === 0 || glyfs[0].name !== '.notdef') {
    glyfs.unshift({ name: '.notdef', unicode: [0], advanceWidth: 512, leftSideBearing: 0, contours: [] });
  }

  ttf.glyf = glyfs;
}

function downloadFile(fileName, base64Str) {
  const a = document.createElement('a');
  a.download = fileName;
  a.href = base64Str;
  a.addEventListener('click', () => {
    setTimeout(() => a.remove(), 1000);
  });
  document.body.appendChild(a);
  if (a.click) {
    a.click();
  } else {
    const event = document.createEvent('MouseEvents');
    event.initMouseEvent('click', true, true, document.defaultView, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
    a.dispatchEvent(event);
  }
}

export default {
  exportFont
};
