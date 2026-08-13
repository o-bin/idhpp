import { formatUnicodeHex } from '../../core/glyphUtils.js';
import { fontStore } from '../../state/fontStore.js';

export function contourToSvgPath(contours) {
  if (!contours || !contours.length) return '';
  return contours
    .map(contour => {
      if (!contour || !contour.length) return '';
      let d = '';
      const l = contour.length;
      for (let i = 0; i < l; i++) {
        const cur = contour[i];
        const prev = i === 0 ? contour[l - 1] : contour[i - 1];
        const next = i === l - 1 ? contour[0] : contour[i + 1];

        if (i === 0) {
          if (cur.onCurve) {
            d += `M${cur.x} ${cur.y} `;
          } else if (prev.onCurve) {
            d += `M${prev.x} ${prev.y} `;
          } else {
            d += `M${(prev.x + cur.x) / 2} ${(prev.y + cur.y) / 2} `;
          }
        }

        if (cur.onCurve && next.onCurve) {
          d += `L${next.x} ${next.y} `;
        } else if (!cur.onCurve) {
          if (next.onCurve) {
            d += `Q${cur.x} ${cur.y} ${next.x} ${next.y} `;
          } else {
            const midX = (cur.x + next.x) / 2;
            const midY = (cur.y + next.y) / 2;
            d += `Q${cur.x} ${cur.y} ${midX} ${midY} `;
          }
        }
      }
      return d + 'Z ';
    })
    .join(' ');
}

export class GlyphCard {
  constructor(glyph, index, isSelected = false) {
    this.glyph = glyph;
    this.index = index;
    this.isSelected = isSelected;
    this.el = document.createElement('div');
    this.render();
  }

  render() {
    this.el.className = `glyph-card ${this.isSelected ? 'selected' : ''}`;
    this.el.setAttribute('data-glyph-index', this.index);

    const font = fontStore.getFont();
    const upm = font?.metrics?.unitsPerEm || 1024;
    const descent = font?.metrics?.descent ?? -212;
    const pathD = contourToSvgPath(this.glyph.contours);
    const unicodeStr = formatUnicodeHex(this.glyph.unicode) || '-';

    this.el.innerHTML = `
      <div class="glyph-card-preview">
        <svg class="glyph-svg-icon" viewBox="0 0 ${upm} ${upm}">
          <g transform="scale(1, -1) translate(0, -${upm + descent})">
            <path d="${pathD}" />
          </g>
        </svg>
      </div>
      <div class="glyph-card-meta">
        <span>${this.glyph.name || 'unnamed'}</span>
        <span>${unicodeStr}</span>
      </div>
    `;
  }

  getElement() {
    return this.el;
  }
}

export default GlyphCard;
