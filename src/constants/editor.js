export const EDITOR_TOOLS = Object.freeze({
  SELECT: 'select',
  RANGE: 'range',
  PEN: 'pen',
  HANDLE: 'handle',
  SHAPE: 'shape',
  CIRCLE: 'circle',
  RING: 'ring',
  TRANSFORM: 'transform',
  PAN: 'pan'
});

export const CANVAS_CONFIG = Object.freeze({
  DEFAULT_ZOOM: 0.35,
  MIN_ZOOM: 0.05,
  MAX_ZOOM: 5.0,
  ZOOM_STEP: 1.2,
  GRID_STEP: 64,
  GRID_SUBDIVISIONS: 4,
  SNAP_TOLERANCE_PX: 12,
  NODE_RADIUS_PX: 5,
  HANDLE_RADIUS_PX: 4,
  HANDLE_LINE_WIDTH_PX: 1,
  CONTOUR_LINE_WIDTH_PX: 1.5,
  SELECTION_OUTLINE_WIDTH_PX: 1
});

export const NODE_TYPES = Object.freeze({
  ON_CURVE: 'on',
  OFF_CURVE: 'off'
});

export const SHAPE_TYPES = Object.freeze({
  RECTANGLE: 'rect',
  CIRCLE: 'circle',
  RING: 'ring'
});
