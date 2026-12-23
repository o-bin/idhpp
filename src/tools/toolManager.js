import { SelectTool } from './selectTool.js';
import { RangeTool } from './rangeTool.js';
import { PenTool } from './penTool.js';
import { HandleTool } from './handleTool.js';
import { ShapeTool } from './shapeTool.js';
import { EDITOR_TOOLS, SHAPE_TYPES } from '../constants/editor.js';
import { editorStore } from '../state/editorStore.js';
import { eventBus } from '../state/eventBus.js';

export class ToolManager {
  constructor(viewport) {
    this.viewport = viewport;
    this.tools = new Map();

    this.tools.set(EDITOR_TOOLS.SELECT, new SelectTool(viewport));
    this.tools.set(EDITOR_TOOLS.RANGE, new RangeTool(viewport));
    this.tools.set(EDITOR_TOOLS.PEN, new PenTool(viewport));
    this.tools.set(EDITOR_TOOLS.HANDLE, new HandleTool(viewport));

    const rectTool = new ShapeTool(viewport);
    rectTool.setShapeType(SHAPE_TYPES.RECTANGLE);
    this.tools.set(EDITOR_TOOLS.SHAPE, rectTool);

    const circleTool = new ShapeTool(viewport);
    circleTool.setShapeType(SHAPE_TYPES.CIRCLE);
    this.tools.set(EDITOR_TOOLS.CIRCLE, circleTool);

    const ringTool = new ShapeTool(viewport);
    ringTool.setShapeType(SHAPE_TYPES.RING);
    this.tools.set(EDITOR_TOOLS.RING, ringTool);

    this.activeToolInstance = this.tools.get(editorStore.activeTool);

    eventBus.on('tool:changed', toolId => {
      if (this.tools.has(toolId)) {
        if (this.activeToolInstance) {
          this.activeToolInstance.onDeactivate();
        }
        this.activeToolInstance = this.tools.get(toolId);
        this.activeToolInstance.onActivate();
      }
    });
  }

  getActiveTool() {
    return this.activeToolInstance;
  }

  handlePointerDown(screenPt, event) {
    this.activeToolInstance?.onPointerDown(screenPt, event);
  }

  handlePointerMove(screenPt, event) {
    this.activeToolInstance?.onPointerMove(screenPt, event);
  }

  handlePointerUp(screenPt, event) {
    this.activeToolInstance?.onPointerUp(screenPt, event);
  }
}

export default ToolManager;
