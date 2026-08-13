import { eventBus } from './eventBus.js';
import { DEFAULT_FONT_METRICS, DEFAULT_FONT_NAME, INITIAL_GLYPH_SET } from '../constants/fontDefaults.js';

class FontStore {
  constructor() {
    this.font = null;
    this.selectedGlyphIndex = 2; // Default to 'A'
    this.searchQuery = '';
    this.initDefaultFont();
  }

  initDefaultFont() {
    this.font = {
      name: JSON.parse(JSON.stringify(DEFAULT_FONT_NAME)),
      metrics: JSON.parse(JSON.stringify(DEFAULT_FONT_METRICS)),
      glyf: JSON.parse(JSON.stringify(INITIAL_GLYPH_SET))
    };
    eventBus.emit('font:changed', this.font);
  }

  setFont(fontData) {
    this.font = fontData;
    if (!this.font.metrics) {
      this.font.metrics = JSON.parse(JSON.stringify(DEFAULT_FONT_METRICS));
    }
    if (!this.font.name) {
      this.font.name = JSON.parse(JSON.stringify(DEFAULT_FONT_NAME));
    }
    if (!this.font.glyf) {
      this.font.glyf = [];
    }
    this.selectedGlyphIndex = Math.min(this.selectedGlyphIndex, this.font.glyf.length - 1);
    if (this.selectedGlyphIndex < 0 && this.font.glyf.length > 0) {
      this.selectedGlyphIndex = 0;
    }
    eventBus.emit('font:changed', this.font);
  }

  getFont() {
    return this.font;
  }

  getGlyphs() {
    return this.font ? this.font.glyf : [];
  }

  getSelectedGlyph() {
    if (!this.font || !this.font.glyf) return null;
    return this.font.glyf[this.selectedGlyphIndex] || null;
  }

  setSelectedGlyphIndex(index) {
    if (this.font && this.font.glyf && index >= 0 && index < this.font.glyf.length) {
      this.selectedGlyphIndex = index;
      eventBus.emit('glyph:selected', {
        index,
        glyph: this.font.glyf[index]
      });
    }
  }

  updateGlyph(index, updatedGlyph) {
    if (this.font && this.font.glyf && index >= 0 && index < this.font.glyf.length) {
      this.font.glyf[index] = updatedGlyph;
      eventBus.emit('glyph:updated', { index, glyph: updatedGlyph });
      eventBus.emit('font:changed', this.font);
    }
  }

  updateMetrics(metrics) {
    if (this.font) {
      this.font.metrics = { ...this.font.metrics, ...metrics };
      eventBus.emit('metrics:updated', this.font.metrics);
      eventBus.emit('font:changed', this.font);
    }
  }

  updateName(nameData) {
    if (this.font) {
      this.font.name = { ...this.font.name, ...nameData };
      eventBus.emit('name:updated', this.font.name);
      eventBus.emit('font:changed', this.font);
    }
  }
}

export const fontStore = new FontStore();
export default fontStore;
