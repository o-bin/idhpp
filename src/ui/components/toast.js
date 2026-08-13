import { APP_CONFIG } from '../../constants/config.js';
import { eventBus } from '../../state/eventBus.js';

export class ToastManager {
  constructor(container) {
    this.el = container;
    this.bindEvents();
  }

  bindEvents() {
    eventBus.on('toast:show', message => {
      this.show(message);
    });
  }

  show(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.textContent = message;

    this.el.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'opacity 0.2s ease';
      toast.style.opacity = '0';
      setTimeout(() => {
        if (toast.parentElement) {
          toast.parentElement.removeChild(toast);
        }
      }, 200);
    }, APP_CONFIG.TOAST_DURATION_MS);
  }
}

export default ToastManager;
