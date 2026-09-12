import { Font } from 'fonteditor-core';
import JSZip from 'jszip';
import { fontStore } from '../state/fontStore.js';
import { EXPORT_FORMATS } from '../constants/actions.js';
import { eventBus } from '../state/eventBus.js';
import { validateFontForExport } from './fontValidator.js';
import { sanitizeGlyphsForExport } from './glyphSanitizer.js';
import { renderFontFaceCss, renderPreviewHtml } from './fontBundleRenderer.js';

export async function exportFont(format = EXPORT_FORMATS.TTF, options = {}) {
  const fontData = fontStore.getFont();
  if (!fontData) return;

  const validation = validateFontForExport(fontData);
  if (!validation.valid) {
    const errorMsg = validation.errors.join('\n');
    console.error('Validation errors before export:', errorMsg);
    eventBus.emit('toast:show', `Export blocked: ${validation.errors[0]}`);
    return;
  }

  const fileName = (fontData.name?.fontFamily || 'idhpp_font').replace(/\s+/g, '_');

  try {
    if (format === EXPORT_FORMATS.JSON) {
      exportJson(fontData, fileName);
      return;
    }

    const sanitizedGlyfs = sanitizeGlyphsForExport(fontData.glyf, options);
    const font = Font.create();
    const ttf = font.get();
    applyFontDataToTTF(ttf, fontData, sanitizedGlyfs, options);
    font.set(ttf);

    if (format === EXPORT_FORMATS.ZIP) {
      await exportZipBundle(font, fontData, sanitizedGlyfs, fileName);
      return;
    }

    const writeType = format === 'woff2' ? 'woff' : format;
    const buffer = font.write({ type: writeType });
    const base64Content = Font.toBase64(buffer);
    const mimeType = format === 'svg' ? 'image/svg+xml' : `font/${format}`;
    downloadFile(`${fileName}.${format}`, `data:${mimeType};charset=utf-8;base64,${base64Content}`);
    eventBus.emit('toast:show', `Downloaded: ${fileName}.${format}`);
  } catch (err) {
    console.error('Export error:', err);
    eventBus.emit('toast:show', `Export failed: ${err.message || 'Error'}`);
  }
}

function exportJson(fontData, fileName) {
  const jsonStr = JSON.stringify(fontData, null, 2);
  const base64Str = 'data:application/json;charset=utf-8;base64,' + btoa(unescape(encodeURIComponent(jsonStr)));
  downloadFile(`${fileName}.json`, base64Str);
  eventBus.emit('toast:show', `Downloaded: ${fileName}.json`);
}

async function exportZipBundle(font, fontData, sanitizedGlyfs, fileName) {
  const zip = new JSZip();
  const fontFamily = fontData.name?.fontFamily || 'idhpp_font';

  ['ttf', 'woff', 'svg', 'eot'].forEach(type => {
    try {
      const buf = font.write({ type });
      zip.file(`${fileName}.${type}`, buf);
    } catch (e) {
      console.warn(`Failed writing format ${type} into zip:`, e);
    }
  });

  zip.file(`${fileName}.css`, renderFontFaceCss(fontFamily, fileName, sanitizedGlyfs));
  zip.file('index.html', renderPreviewHtml(fontFamily, fileName, sanitizedGlyfs));

  const zipBase64 = await zip.generateAsync({ type: 'base64' });
  downloadFile(`${fileName}_webfont.zip`, `data:application/zip;base64,${zipBase64}`);
  eventBus.emit('toast:show', `Downloaded: ${fileName}_webfont.zip`);
}

function applyFontDataToTTF(ttf, fontData, sanitizedGlyfs, options) {
  const m = fontData.metrics || {};
  const n = fontData.name || {};

  ttf.head.unitsPerEm = m.unitsPerEm || 1024;
  ttf.hhea.ascent = m.ascent ?? 812;
  ttf.hhea.descent = m.descent ?? -212;
  ttf.hhea.lineGap = m.lineGap ?? 90;

  const os2 = ttf['OS/2'];
  if (os2) {
    os2.sTypoAscender = m.ascent ?? 812;
    os2.sTypoDescender = m.descent ?? -212;
    os2.sCapHeight = m.capHeight ?? 700;
    os2.sxHeight = m.xHeight ?? 500;
    os2.usWinAscent = Math.abs(m.ascent ?? 812);
    os2.usWinDescent = Math.abs(m.descent ?? -212);
  }

  ttf.name.fontFamily = n.fontFamily || 'idhpp Font';
  ttf.name.fontSubFamily = n.fontSubFamily || 'Regular';
  ttf.name.fullName = n.fullName || `${ttf.name.fontFamily} Regular`;
  ttf.name.postScriptName = n.postScriptName || ttf.name.fontFamily.replace(/\s+/g, '');
  ttf.name.version = n.version || 'Version 1.000';

  // Format 2 preserves custom & standard PostScript glyph names; Format 3 strips names
  ttf.post = ttf.post || {};
  ttf.post.format = options.saveWithGlyfName !== false ? 2 : 3;

  ttf.glyf = sanitizedGlyfs;
}

function downloadFile(fileName, dataUri) {
  const a = document.createElement('a');
  a.download = fileName;
  a.href = dataUri;
  a.addEventListener('click', () => setTimeout(() => a.remove(), 1000));
  document.body.appendChild(a);
  if (a.click) a.click();
  else {
    const evt = document.createEvent('MouseEvents');
    evt.initMouseEvent('click', true, true, document.defaultView, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
    a.dispatchEvent(evt);
  }
}

export default { exportFont };
