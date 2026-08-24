/**
 * Toast — non-blocking notification that auto-dismisses.
 */

class ToastContainer {
  #container;

  constructor() {
    this.#container = document.createElement('div');
    Object.assign(this.#container.style, {
      position: 'fixed',
      bottom: 'var(--space-4)',
      right: 'var(--space-4)',
      zIndex: '60',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-2)',
    });
    document.body.appendChild(this.#container);
  }

  /**
   * Show a toast message.
   * @param {{ message: string, type?: 'info'|'success'|'warn'|'error', duration?: number }} opts
   */
  show({ message, type = 'info', duration = 4000 }) {
    const toast = document.createElement('div');

    const colors = {
      info:    ['hsl(var(--color-info) / 0.1)', 'hsl(var(--color-info))'],
      success: ['hsl(var(--color-success) / 0.1)', 'hsl(var(--color-success))'],
      warn:    ['hsl(var(--color-warning) / 0.1)', 'hsl(var(--color-warning))'],
      error:   ['hsl(var(--color-destructive) / 0.1)', 'hsl(var(--color-destructive))'],
    };

    const [bg, fg] = colors[type] || colors.info;

    Object.assign(toast.style, {
      backgroundColor: bg,
      color: fg,
      padding: 'var(--space-3) var(--space-4)',
      borderRadius: 'var(--radius)',
      fontSize: 'var(--font-size-sm)',
      boxShadow: 'var(--shadow-md)',
      animation: 'toast-in 200ms ease',
      maxWidth: '24rem',
      cursor: 'pointer',
    });

    toast.textContent = message;
    toast.addEventListener('click', () => toast.remove());
    this.#container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 200ms ease';
      setTimeout(() => toast.remove(), 200);
    }, duration);
  }
}

const container = new ToastContainer();

export const toast = {
  info:    (msg) => container.show({ message: msg, type: 'info' }),
  success: (msg) => container.show({ message: msg, type: 'success' }),
  warn:    (msg) => container.show({ message: msg, type: 'warn' }),
  error:   (msg) => container.show({ message: msg, type: 'error' }),
};

// Toast animation
const style = document.createElement('style');
style.textContent = `
  @keyframes toast-in {
    from { opacity: 0; transform: translateY(0.5rem); }
    to   { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(style);