import { t } from '../../i18n/index.js';
import { fontStore } from '../../state/fontStore.js';
import { APP_CONFIG } from '../../constants/config.js';
import { drawPath } from '../../canvas/contourRenderer.js';
import { eventBus } from '../../state/eventBus.js';

export class PreviewView {
  constructor(container) {
    this.el = container;
    this.fontSize = 48;
    this.letterSpacing = 2;
    this.sampleText = APP_CONFIG.DEFAULT_SAMPLE_TEXT;

    this.render();
    this.bindEvents();
    this.drawPreview();
  }

  render() {
    this.el.innerHTML = `
      <div class="preview-container">
        <div class="preview-controls">
          <div class="control-row">
            <span style="font-size: 12px; color: var(--text-secondary); width: 80px;" id="lbl-preview-size">${t('label_preview_size')} (${this.fontSize}px)</span>
            <input type="range" class="control-slider" id="preview-size-slider" min="16" max="96" value="${this.fontSize}">
          </div>
          <div class="control-row">
            <span style="font-size: 12px; color: var(--text-secondary); width: 80px;" id="lbl-preview-spacing">${t('label_preview_letter_spacing')} (${this.letterSpacing}px)</span>
            <input type="range" class="control-slider" id="preview-spacing-slider" min="-10" max="30" value="${this.letterSpacing}">
          </div>
        </div>
        <div class="preview-stage">
          <canvas class="preview-canvas-render" id="preview-canvas" width="600" height="240"></canvas>
          <textarea class="preview-text-input" id="preview-input-text" placeholder="${t('label_preview_text')}">${this.sampleText}</textarea>
        </div>
      </div>
    `;
  }

  drawPreview() {
    const canvas = this.el.querySelector('#preview-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const font = fontStore.getFont();
    if (!font || !font.glyf) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const upm = font.metrics?.unitsPerEm || 1024;
    const scale = this.fontSize / upm;
    const baseline = height * 0.65;
    let cursorX = 20;

    ctx.fillStyle = '#111827';

    for (let char of this.sampleText) {
      const code = char.charCodeAt(0);
      const glyph = font.glyf.find(g => {
        const u = Array.isArray(g.unicode) ? g.unicode : (g.unicode != null ? [g.unicode] : []);
        return u.includes(code);
      }) || font.glyf.find(g => g.name && g.name.toLowerCase() === char.toLowerCase()) || (char === ' ' ? font.glyf.find(g => g.name === 'space') : null);
      if (!glyph) continue;

      const adv = (glyph.advanceWidth || upm * 0.5) * scale;

      if (glyph.contours && glyph.contours.length > 0) {
        ctx.save();
        ctx.translate(cursorX, baseline);
        ctx.scale(scale, -scale);

        ctx.beginPath();
        glyph.contours.forEach(c => drawPath(ctx, c));
        ctx.fill();
        ctx.restore();
      }

      cursorX += adv + this.letterSpacing;
      if (cursorX > width - 20) break;
    }
  }

  bindEvents() {
    const sizeSlider = this.el.querySelector('#preview-size-slider');
    const spacingSlider = this.el.querySelector('#preview-spacing-slider');
    const textInput = this.el.querySelector('#preview-input-text');

    sizeSlider?.addEventListener('input', e => {
      this.fontSize = Number(e.target.value);
      const lbl = this.el.querySelector('#lbl-preview-size');
      if (lbl) lbl.textContent = `${t('label_preview_size')} (${this.fontSize}px)`;
      this.drawPreview();
    });

    spacingSlider?.addEventListener('input', e => {
      this.letterSpacing = Number(e.target.value);
      const lbl = this.el.querySelector('#lbl-preview-spacing');
      if (lbl) lbl.textContent = `${t('label_preview_letter_spacing')} (${this.letterSpacing}px)`;
      this.drawPreview();
    });

    textInput?.addEventListener('input', e => {
      this.sampleText = e.target.value;
      this.drawPreview();
    });

    eventBus.on('font:changed', () => this.drawPreview());
  }
}

export default PreviewView;
