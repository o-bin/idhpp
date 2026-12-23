# idhpp 1.3.0 improvements

A lightweight, mobile-first vector font editor built for smartphones in portrait orientation. Designed as a specialized tool — not a toy — with a flat, utilitarian UI and a fully modular codebase.

## Overview

idhpp is a browser-based glyph editor that runs entirely client-side. It reads and writes standard font formats (TTF, WOFF, SVG, EOT) using `fonteditor-core` under the hood, and provides a touch-optimized editing surface with magnetic snap alignment, bezier curve manipulation, and real-time preview.

The editor targets a very specific use case: editing individual glyphs on a phone, with the precision and feature set you'd expect from a desktop tool. Every interaction — node dragging, contour selection, pinch-to-zoom — is designed around single-finger and two-finger touch input.

## Features

- **Vector glyph editing** with on-curve / off-curve (quadratic bezier) point control
- **Magnetic snap alignment** against typographic guidelines (baseline, ascent, descent, cap height, x-height, advance width) and other contour vertices
- **Whole-glyph and per-contour drag** with biaxial sorption snapping on bounding box edges and center
- **Touch-optimized hit testing** for nodes (12px radius) and contour segments (8px tolerance)
- **Pinch-to-zoom and two-finger pan** via a dedicated gesture manager
- **Copy / paste contours** with parametric +30 unit offset, matching fonteditor's `copyshapes` / `pasteshapes` behavior
- **Point context operations**: add midpoint node, delete node, toggle on-curve/off-curve, mirror point across contour axis, set as contour start
- **Contour transforms**: horizontal mirror, vertical flip, 90° rotation, reverse winding direction
- **Advance width lock** (enabled by default) to prevent accidental metric changes during zoom gestures
- **Undo / redo** with full state snapshot history
- **Font export** to TTF, WOFF, WOFF2, SVG, EOT, and JSON project files — compatible with Android browser download
- **Reference guidelines**: user-defined horizontal/vertical lines, plus automatic bounding-box reference lines
- **Path cleaning**: coordinate rounding and colinear node reduction
- **Glyph grid view** with search, add, duplicate, and delete
- **Live text preview** with adjustable font size
- **Metrics editor** for font-level properties (family name, ascent, descent, units per em, etc.)
- **i18n support** (English default, Spanish included)

## Architecture

The codebase is strictly modular. Every file in `src/` is capped at 150 lines — no exceptions. This is enforced by `npm run check-lines` and is a hard project constraint, not a suggestion.

```
src/
├── canvas/          # Rendering pipeline (grid, contours, nodes, guidelines, bounds)
├── constants/       # Configuration tokens, editor tool IDs, font defaults
├── core/            # Domain logic (font I/O, clipboard, path transforms, point ops)
├── i18n/            # Internationalization (en, es)
├── math/            # Geometry (bbox, bezier, vector, snap, sorption, alignment)
├── state/           # Reactive stores (font, editor, history, event bus)
├── styles/          # Flat light-gray CSS (no frameworks, no utility classes)
├── tools/           # Input tools (select, pen, handle, range, shape)
├── touch/           # Touch layer (gesture manager, hit testing, marquee)
└── ui/              # Views and components (header, dock, toolbar, modals, sheets)
```

Key design decisions:

- **No CSS frameworks.** All styles are vanilla CSS with custom properties defined in `theme.css`.
- **No UI frameworks.** The DOM is managed with plain JavaScript classes. Each component owns its element and event bindings.
- **Event-driven updates.** An `EventBus` decouples state changes from rendering. Stores emit events; views subscribe.
- **fonteditor-core for binary I/O.** Font parsing and serialization are delegated entirely to `fonteditor-core`. The editor operates on a plain JS object (`{ glyf, metrics, name }`), not on binary buffers.

## Getting Started

# Do you want to try now?

[Visit our official website](https://idhppdev.web.app/)

### Prerequisites

- Node.js >= 18
- npm >= 9

### Install

```bash
git clone https://github.com/o-bin/idhpp.git
cd idhpp
npm install
```

### Development

```bash
npm run dev
```

Opens a Vite dev server at `http://localhost:5173`. Access from your phone on the same network via the network URL printed in the terminal.

### Production Build

```bash
npm run build
```

Output goes to `dist/`. Serve with any static file server.

### Lint (Line Count Check)

```bash
npm run check-lines
```

Fails if any file in `src/` exceeds 150 lines.

## Export Internals

Font export uses `fonteditor-core`'s `Font.create()` to obtain a fully initialized SFNT structure, then patches in the editor's glyph data and metrics. The `OS/2` table is accessed via `ttf['OS/2']` (fonteditor-core's actual key name). Output is serialized to a base64 data URI and triggered as a download — this approach is required for reliable file downloads on Android WebView and Chrome Mobile.

## Browser Support

Tested on:

- Chrome for Android (primary target)
- Safari on iOS
- Desktop Chrome, Firefox, Edge

## License

[MIT](LICENSE)
