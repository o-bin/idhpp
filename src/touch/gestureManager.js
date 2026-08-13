import { TOUCH_CONFIG } from '../constants/config.js';
import { editorStore } from '../state/editorStore.js';
import { distVec } from '../math/vector.js';

export class GestureManager {
  constructor(element, toolManager, viewport) {
    this.el = element;
    this.tools = toolManager;
    this.viewport = viewport;

    this.activePointers = new Map();
    this.initialPinchDistance = 0;
    this.initialZoom = 1;
    this.initialPan = { x: 0, y: 0 };
    this.lastMidPoint = { x: 0, y: 0 };

    this.bindEvents();
  }

  bindEvents() {
    this.el.addEventListener('pointerdown', e => this.onPointerDown(e));
    this.el.addEventListener('pointermove', e => this.onPointerMove(e));
    this.el.addEventListener('pointerup', e => this.onPointerUp(e));
    this.el.addEventListener('pointercancel', e => this.onPointerUp(e));
  }

  onPointerDown(e) {
    try {
      this.el.setPointerCapture(e.pointerId);
    } catch (_) {}
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this.activePointers.size === 1) {
      const rect = this.el.getBoundingClientRect();
      const pt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      this.tools.handlePointerDown(pt, e);
    } else if (this.activePointers.size === 2) {
      const pts = Array.from(this.activePointers.values());
      this.initialPinchDistance = distVec(pts[0], pts[1]);
      this.initialZoom = editorStore.zoom;
      this.initialPan = { ...editorStore.pan };
      this.lastMidPoint = {
        x: (pts[0].x + pts[1].x) / 2,
        y: (pts[0].y + pts[1].y) / 2
      };
    }
  }

  onPointerMove(e) {
    if (!this.activePointers.has(e.pointerId)) return;
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this.activePointers.size === 1) {
      const rect = this.el.getBoundingClientRect();
      const pt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      this.tools.handlePointerMove(pt, e);
    } else if (this.activePointers.size === 2) {
      const pts = Array.from(this.activePointers.values());
      const currentDist = distVec(pts[0], pts[1]);

      if (this.initialPinchDistance > TOUCH_CONFIG.MIN_PINCH_DISTANCE) {
        const scaleFactor = currentDist / this.initialPinchDistance;
        editorStore.setZoom(this.initialZoom * scaleFactor);

        const currentMid = {
          x: (pts[0].x + pts[1].x) / 2,
          y: (pts[0].y + pts[1].y) / 2
        };
        const dx = currentMid.x - this.lastMidPoint.x;
        const dy = currentMid.y - this.lastMidPoint.y;

        editorStore.setPan({
          x: this.initialPan.x + dx,
          y: this.initialPan.y + dy
        });
      }
    }
  }

  onPointerUp(e) {
    if (this.activePointers.has(e.pointerId)) {
      this.activePointers.delete(e.pointerId);
    }

    if (this.activePointers.size === 0) {
      const rect = this.el.getBoundingClientRect();
      const pt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      this.tools.handlePointerUp(pt, e);
    }
  }
}

export default GestureManager;
