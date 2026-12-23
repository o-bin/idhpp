export class ToastManager {
  constructor(container) {
    this.el = container;
  }

  show(message) {
    // Notifications suppressed to keep the web app non-invasive
  }
}

export default ToastManager;
