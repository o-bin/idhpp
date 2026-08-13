export class ToolBase {
  constructor(viewport) {
    this.viewport = viewport;
  }

  onPointerDown(screenPt, event) {}
  onPointerMove(screenPt, event) {}
  onPointerUp(screenPt, event) {}
  onActivate() {}
  onDeactivate() {}
}

export default ToolBase;
