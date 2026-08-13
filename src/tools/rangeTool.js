import { ToolBase } from './toolBase.js';
import { evaluateMarqueeSelection } from '../touch/marqueeSelect.js';
import { fontStore } from '../state/fontStore.js';
import { eventBus } from '../state/eventBus.js';

export class RangeTool extends ToolBase {
  constructor(viewport) {
    super(viewport);
    this.isDragging = false;
    this.startFontPt = { x: 0, y: 0 };
    this.startScreenPt = { x: 0, y: 0 };
  }

  onPointerDown(screenPt, event) {
    const glyph = fontStore.getSelectedGlyph();
    if (!glyph) return;

    this.isDragging = true;
    this.startScreenPt = screenPt;
    this.startFontPt = this.viewport.screenToFont(screenPt);
  }

  onPointerMove(screenPt, event) {
    if (!this.isDragging) return;
    eventBus.emit('editor:marquee_box', {
      x0: this.startScreenPt.x,
      y0: this.startScreenPt.y,
      x1: screenPt.x,
      y1: screenPt.y
    });
  }

  onPointerUp(screenPt, event) {
    if (this.isDragging) {
      eventBus.emit('editor:marquee_box', null);
      evaluateMarqueeSelection(
        fontStore.getSelectedGlyph(),
        this.startFontPt,
        this.viewport.screenToFont(screenPt)
      );
    }
    this.isDragging = false;
  }
}

export default RangeTool;
