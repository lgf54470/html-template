/**
 * Button — primary interactive control.
 */

import { BaseComponent } from '../../../core/component/index.js';

export class Button extends BaseComponent {
  static componentName = 'ui-button';

  static get observedAttributes() {
    return ['variant', 'size', 'disabled'];
  }

  constructor() {
    super();
    this._button = null;
    this._handleClick = this._handleClick.bind(this);
  }

  get variant() { return this.getAttribute('variant') || 'default'; }
  get size() { return this.getAttribute('size') || 'md'; }
  get disabled() { return this.hasAttribute('disabled'); }

  _handleClick() {
    if (!this.disabled) {
      this.emitEvent('ui:action');
    }
  }

  render() {
    const variant = this.variant;
    const size = this.size;

    const variants = {
      default: 'hsl(var(--color-primary)) hsl(var(--color-primary-foreground))',
      secondary: 'hsl(var(--color-secondary)) hsl(var(--color-secondary-foreground))',
      destructive: 'hsl(var(--color-destructive)) hsl(var(--color-destructive-foreground))',
      outline: 'transparent hsl(var(--color-foreground))',
      ghost: 'transparent hsl(var(--color-foreground))',
      link: 'transparent hsl(var(--color-primary))',
    };

    const sizes = {
      sm: 'var(--font-size-xs) var(--space-2) var(--space-3)',
      md: 'var(--font-size-sm) var(--space-3) var(--space-4)',
      lg: 'var(--font-size-base) var(--space-4) var(--space-6)',
    };

    const [bg, fg] = variants[variant]?.split(' ') || variants.default.split(' ');
    const sizeStr = sizes[size] || sizes.md;
    const isOutline = variant === 'outline' || variant === 'ghost';
    const isLink = variant === 'link';

    // Capture content before clearing (slots don't work without Shadow DOM)
    const existingContent = this.textContent;
    this.innerHTML = '';
    this._button = document.createElement('button');
    this._button.type = 'button';
    this._button.disabled = this.disabled;
    if (existingContent) this._button.textContent = existingContent;

    Object.assign(this._button.style, {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 'var(--space-2)',
      background: bg,
      color: fg,
      border: isOutline ? `1px solid hsl(var(--color-border))` : isLink ? 'none' : 'none',
      borderRadius: 'var(--radius)',
      cursor: this.disabled ? 'not-allowed' : 'pointer',
      opacity: this.disabled ? '0.5' : '1',
      fontWeight: 'var(--font-weight-medium)',
      fontSize: sizeStr.split(' ')[0],
      paddingBlock: sizeStr.split(' ')[1],
      paddingInline: sizeStr.split(' ')[2],
      textDecoration: isLink ? 'underline' : 'none',
      textUnderlineOffset: '4px',
      transition: 'background var(--transition-fast), color var(--transition-fast)',
      whiteSpace: 'nowrap',
    });

    // Hover state via style for simplicity
    if (!this.disabled) {
      this._button.dataset.hoverBg = variant === 'default' ? 'hsl(var(--color-primary) / 0.9)'
        : variant === 'destructive' ? 'hsl(var(--color-destructive) / 0.9)'
        : 'hsl(var(--color-accent))';
      this._button.classList.add('ui-btn-hover');
    }

    this.appendChild(this._button);

    // Wire click from the internal button
    this._button.addEventListener('click', (e) => {
      e.stopPropagation();
      this._handleClick();
    });
  }
}

if (!customElements.get('ui-button')) {
  customElements.define('ui-button', Button);
}

// Hover effect — inject as a regular <style> element (works without Shadow DOM)
let _hoverStyleInjected = false;
function injectHoverStyle() {
  if (_hoverStyleInjected) return;
  _hoverStyleInjected = true;
  const style = document.createElement('style');
  style.textContent = '.ui-btn-hover:hover { opacity: 0.85; }';
  document.head.appendChild(style);
}
try { injectHoverStyle(); } catch { /* SSR / test env */ }