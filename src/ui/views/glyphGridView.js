import { ICONS } from '../icons.js';
import { t } from '../../i18n/index.js';
import { fontStore } from '../../state/fontStore.js';
import { editorStore } from '../../state/editorStore.js';
import { eventBus } from '../../state/eventBus.js';
import { GlyphCard } from '../components/glyphCard.js';
import { addNewGlyph, sortGlyphsByUnicode } from '../../core/fontManager.js';
import { VIEW_IDS } from '../../constants/config.js';
import { formatUnicodeHex } from '../../core/glyphUtils.js';

export class GlyphGridView {
  constructor(container) {
    this.el = container;
    this.searchQuery = '';
    this.currentPage = 0;
    this.pageSize = 48;
    this.render();
    this.bindEvents();
  }

  render() {
    this.el.innerHTML = `
      <div class="glyph-grid-container">
        <div class="glyph-grid-toolbar">
          <div class="search-input-wrapper">
            <span style="color: var(--text-muted); margin-right: 6px;">${ICONS.SEARCH}</span>
            <input class="search-input" id="glyph-search-input" placeholder="${t('label_search_glyphs')}">
          </div>
          <button class="btn-primary-sm" id="btn-sort-glyphs" title="Sort by Unicode">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="6" x2="16" y2="6"/><line x1="4" y1="12" x2="12" y2="12"/><line x1="4" y1="18" x2="8" y2="18"/><polyline points="15 15 18 18 21 15"/><line x1="18" y1="9" x2="18" y2="18"/></svg>
          </button>
          <button class="btn-primary-sm" id="btn-add-glyph">
            ${ICONS.PLUS}<span>${t('btn_add_glyph')}</span>
          </button>
        </div>
        <div class="glyph-pagination-bar">
          <button class="pagination-btn" id="btn-page-prev">&larr; Prev</button>
          <span id="page-indicator">Page 1 / 1</span>
          <button class="pagination-btn" id="btn-page-next">Next &rarr;</button>
        </div>
        <div class="glyph-grid" id="glyph-grid-list"></div>
        <div class="glyph-selection-bar" id="glyph-selection-bar">
          <div class="selection-info">
            <span id="sel-glyph-name">Selected: A</span>
            <span id="sel-glyph-hex" style="font-family: var(--font-mono); color: var(--text-secondary);">$0041</span>
          </div>
          <button class="btn-primary-sm" id="btn-open-editor">
            ${ICONS.EDITOR}<span>${t('btn_edit_glyph')}</span>
          </button>
        </div>
      </div>`;
    this.updateGrid();
  }

  getFilteredGlyphs() {
    const glyphs = fontStore.getGlyphs();
    const query = this.searchQuery.toLowerCase().trim();
    if (!query) return glyphs.map((g, idx) => ({ glyph: g, index: idx }));
    return glyphs.map((g, idx) => ({ glyph: g, index: idx })).filter(({ glyph }) => {
      const mName = (glyph.name || '').toLowerCase().includes(query);
      const mUni = (glyph.unicode || []).some(u => u.toString(16).toLowerCase().includes(query) || u.toString().includes(query));
      return mName || mUni;
    });
  }

  updateGrid() {
    const listEl = this.el.querySelector('#glyph-grid-list');
    const indicatorEl = this.el.querySelector('#page-indicator');
    const btnPrev = this.el.querySelector('#btn-page-prev');
    const btnNext = this.el.querySelector('#btn-page-next');
    if (!listEl) return;

    listEl.innerHTML = '';
    const filtered = this.getFilteredGlyphs();
    const totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    if (this.currentPage >= totalPages) this.currentPage = totalPages - 1;
    if (this.currentPage < 0) this.currentPage = 0;

    if (indicatorEl) indicatorEl.textContent = `Page ${this.currentPage + 1} / ${totalPages} (${filtered.length})`;
    if (btnPrev) btnPrev.disabled = this.currentPage === 0;
    if (btnNext) btnNext.disabled = this.currentPage >= totalPages - 1;

    const start = this.currentPage * this.pageSize;
    filtered.slice(start, start + this.pageSize).forEach(({ glyph, index }) => {
      const isSel = index === fontStore.selectedGlyphIndex;
      listEl.appendChild(new GlyphCard(glyph, index, isSel).getElement());
    });
    this.updateSelectionBar();
  }

  updateSelectionBar() {
    const glyph = fontStore.getSelectedGlyph();
    const nameEl = this.el.querySelector('#sel-glyph-name');
    const hexEl = this.el.querySelector('#sel-glyph-hex');
    if (glyph && nameEl && hexEl) {
      nameEl.textContent = `Selected: ${glyph.name || 'unnamed'}`;
      hexEl.textContent = formatUnicodeHex(glyph.unicode) || '-';
    }
  }

  bindEvents() {
    this.el.querySelector('#glyph-search-input')?.addEventListener('input', e => {
      this.searchQuery = e.target.value;
      this.currentPage = 0;
      this.updateGrid();
    });
    this.el.querySelector('#btn-sort-glyphs')?.addEventListener('click', () => {
      sortGlyphsByUnicode();
      this.updateGrid();
      eventBus.emit('toast:show', 'Glyphs sorted by Unicode.');
    });
    this.el.querySelector('#btn-page-prev')?.addEventListener('click', () => {
      if (this.currentPage > 0) { this.currentPage--; this.updateGrid(); }
    });
    this.el.querySelector('#btn-page-next')?.addEventListener('click', () => {
      this.currentPage++;
      this.updateGrid();
    });
    this.el.querySelector('#btn-add-glyph')?.addEventListener('click', () => {
      addNewGlyph(`glyph_${fontStore.getGlyphs().length}`, []);
      this.updateGrid();
      eventBus.emit('toast:show', t('msg_glyph_added'));
    });
    this.el.querySelector('#btn-open-editor')?.addEventListener('click', () => {
      editorStore.setView(VIEW_IDS.EDITOR);
    });
    this.el.querySelector('#glyph-grid-list')?.addEventListener('click', e => {
      const card = e.target.closest('.glyph-card');
      if (card) {
        const idx = Number(card.getAttribute('data-glyph-index'));
        if (fontStore.selectedGlyphIndex === idx) {
          editorStore.setView(VIEW_IDS.EDITOR);
        } else {
          fontStore.setSelectedGlyphIndex(idx);
          this.updateGrid();
        }
      }
    });
    eventBus.on('font:changed', () => this.updateGrid());
    eventBus.on('glyph:selected', () => this.updateGrid());
  }
}

export default GlyphGridView;
