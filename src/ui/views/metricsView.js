import { t } from '../../i18n/index.js';
import { fontStore } from '../../state/fontStore.js';
import { historyStore } from '../../state/historyStore.js';
import { eventBus } from '../../state/eventBus.js';

export class MetricsView {
  constructor(container) {
    this.el = container;
    this.render();
    this.bindEvents();
  }

  render() {
    const font = fontStore.getFont();
    const m = font?.metrics || {};
    const n = font?.name || {};

    this.el.innerHTML = `
      <div class="view-content-scroll">
        <div class="metrics-section">
          <div class="metrics-section-title">${t('label_font_family')} & Metadata</div>
          <div class="form-group">
            <label class="form-label">${t('label_font_family')}</label>
            <input class="form-input" id="meta-family" value="${n.fontFamily || ''}">
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">${t('label_font_subfamily')}</label>
              <input class="form-input" id="meta-subfamily" value="${n.fontSubFamily || ''}">
            </div>
            <div class="form-group">
              <label class="form-label">${t('label_version')}</label>
              <input class="form-input" id="meta-version" value="${n.version || ''}">
            </div>
          </div>
        </div>

        <div class="metrics-section">
          <div class="metrics-section-title">Typography Metrics</div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">${t('label_units_per_em')}</label>
              <input class="form-input" type="number" id="metric-upm" value="${m.unitsPerEm || 1024}">
            </div>
            <div class="form-group">
              <label class="form-label">${t('label_line_gap')}</label>
              <input class="form-input" type="number" id="metric-linegap" value="${m.lineGap || 90}">
            </div>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label" style="color: var(--guide-ascent);">${t('label_ascent')}</label>
              <input class="form-input" type="number" id="metric-ascent" value="${m.ascent || 812}">
            </div>
            <div class="form-group">
              <label class="form-label" style="color: var(--guide-descent);">${t('label_descent')}</label>
              <input class="form-input" type="number" id="metric-descent" value="${m.descent || -212}">
            </div>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label" style="color: var(--guide-cap);">${t('label_cap_height')}</label>
              <input class="form-input" type="number" id="metric-cap" value="${m.capHeight || 700}">
            </div>
            <div class="form-group">
              <label class="form-label">${t('label_x_height')}</label>
              <input class="form-input" type="number" id="metric-xheight" value="${m.xHeight || 500}">
            </div>
          </div>
        </div>
      </div>
    `;
  }

  bindEvents() {
    this.el.addEventListener('change', e => {
      const target = e.target;
      historyStore.pushState();

      if (target.id === 'meta-family') fontStore.updateName({ fontFamily: target.value });
      if (target.id === 'meta-subfamily') fontStore.updateName({ fontSubFamily: target.value });
      if (target.id === 'meta-version') fontStore.updateName({ version: target.value });

      if (target.id === 'metric-upm') fontStore.updateMetrics({ unitsPerEm: Number(target.value) });
      if (target.id === 'metric-ascent') fontStore.updateMetrics({ ascent: Number(target.value) });
      if (target.id === 'metric-descent') fontStore.updateMetrics({ descent: Number(target.value) });
      if (target.id === 'metric-cap') fontStore.updateMetrics({ capHeight: Number(target.value) });
      if (target.id === 'metric-xheight') fontStore.updateMetrics({ xHeight: Number(target.value) });
      if (target.id === 'metric-linegap') fontStore.updateMetrics({ lineGap: Number(target.value) });

      eventBus.emit('toast:show', t('msg_changes_saved'));
    });

    eventBus.on('font:changed', () => this.render());
  }
}

export default MetricsView;
