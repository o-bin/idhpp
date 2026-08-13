export const DEFAULT_FONT_METRICS = Object.freeze({
  unitsPerEm: 1024,
  ascent: 812,
  descent: -212,
  capHeight: 700,
  xHeight: 500,
  lineGap: 90
});

export const DEFAULT_FONT_NAME = Object.freeze({
  fontFamily: 'idhpp Font',
  fontSubFamily: 'Regular',
  uniqueSubFamily: 'idhpp:1.0:Regular',
  fullName: 'idhpp Font Regular',
  version: 'Version 1.000',
  postScriptName: 'idhppFont-Regular',
  designer: 'idhpp User',
  description: 'Designed with idhpp mobile vector font editor'
});

export const INITIAL_GLYPH_SET = Object.freeze([
  { name: '.notdef', unicode: [], advanceWidth: 512, contours: [] },
  { name: 'space', unicode: [32], advanceWidth: 384, contours: [] },
  {
    name: 'A',
    unicode: [65],
    advanceWidth: 640,
    contours: [
      [
        { x: 30, y: 0, onCurve: true },
        { x: 260, y: 700, onCurve: true },
        { x: 380, y: 700, onCurve: true },
        { x: 610, y: 0, onCurve: true },
        { x: 490, y: 0, onCurve: true },
        { x: 420, y: 220, onCurve: true },
        { x: 220, y: 220, onCurve: true },
        { x: 150, y: 0, onCurve: true }
      ],
      [
        { x: 250, y: 320, onCurve: true },
        { x: 390, y: 320, onCurve: true },
        { x: 320, y: 560, onCurve: true }
      ]
    ]
  },
  {
    name: 'B',
    unicode: [66],
    advanceWidth: 600,
    contours: [
      [
        { x: 80, y: 0, onCurve: true },
        { x: 80, y: 700, onCurve: true },
        { x: 360, y: 700, onCurve: true },
        { x: 480, y: 535, onCurve: false },
        { x: 360, y: 370, onCurve: true },
        { x: 500, y: 185, onCurve: false },
        { x: 360, y: 0, onCurve: true }
      ]
    ]
  },
  {
    name: 'C',
    unicode: [67],
    advanceWidth: 620,
    contours: [
      [
        { x: 540, y: 180, onCurve: true },
        { x: 420, y: 0, onCurve: false },
        { x: 240, y: 0, onCurve: true },
        { x: 80, y: 350, onCurve: false },
        { x: 240, y: 700, onCurve: true },
        { x: 420, y: 700, onCurve: false },
        { x: 540, y: 520, onCurve: true }
      ]
    ]
  },
  {
    name: 'H',
    unicode: [72],
    advanceWidth: 660,
    contours: [
      [
        { x: 80, y: 0, onCurve: true },
        { x: 80, y: 700, onCurve: true },
        { x: 180, y: 700, onCurve: true },
        { x: 180, y: 400, onCurve: true },
        { x: 480, y: 400, onCurve: true },
        { x: 480, y: 700, onCurve: true },
        { x: 580, y: 700, onCurve: true },
        { x: 580, y: 0, onCurve: true },
        { x: 480, y: 0, onCurve: true },
        { x: 480, y: 300, onCurve: true },
        { x: 180, y: 300, onCurve: true },
        { x: 180, y: 0, onCurve: true }
      ]
    ]
  },
  {
    name: 'O',
    unicode: [79],
    advanceWidth: 680,
    contours: [
      [
        { x: 340, y: 0, onCurve: true },
        { x: 580, y: 350, onCurve: false },
        { x: 340, y: 700, onCurve: true },
        { x: 100, y: 350, onCurve: false }
      ],
      [
        { x: 340, y: 100, onCurve: true },
        { x: 200, y: 350, onCurve: false },
        { x: 340, y: 600, onCurve: true },
        { x: 480, y: 350, onCurve: false }
      ]
    ]
  }
]);
