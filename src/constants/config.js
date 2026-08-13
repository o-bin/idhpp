export const APP_CONFIG = Object.freeze({
  APP_NAME: 'idhpp',
  VERSION: '1.0.0',
  DEFAULT_LOCALE: 'en',
  STORAGE_KEYS: Object.freeze({
    FONT_DATA: 'idhpp_font_data',
    SETTINGS: 'idhpp_settings',
    RECENT_PROJECTS: 'idhpp_recent'
  }),
  MAX_HISTORY_STATES: 30,
  AUTO_SAVE_INTERVAL_MS: 5000,
  TOAST_DURATION_MS: 2400,
  DEFAULT_SAMPLE_TEXT: 'HAMBURGEFONTSIV'
});

export const VIEW_IDS = Object.freeze({
  GLYPHS: 'glyphs',
  EDITOR: 'editor',
  METRICS: 'metrics',
  PREVIEW: 'preview'
});

export const TOUCH_CONFIG = Object.freeze({
  MIN_PINCH_DISTANCE: 10,
  LONG_PRESS_MS: 500,
  DOUBLE_TAP_MS: 300,
  TOUCH_SLOP_PX: 6,
  TOUCH_HIT_RADIUS_PX: 24
});
