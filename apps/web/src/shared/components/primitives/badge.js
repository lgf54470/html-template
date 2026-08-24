/**
 * Badge — small status/count indicator.
 */

import { BaseComponent } from '../../../core/component/index.js';

export class Badge extends BaseComponent {
  static componentName = 'ui-badge';

  static get observedAttributes() {
    return ['variant'];
  }

  render() {
    const variant = this.getAttribute('variant') || 'default';

    const colors = {
      default: ['hsl(var(--color-secondary))', 'hsl(var(--color-secondary-foreground))'],
      outline: ['transparent', 'hsl(var(--color-foreground))'],
      destructive: ['hsl(var(--color-destructive) / 0.1)', 'hsl(var(--color-destructive))'],
      success: ['hsl(var(--color-success) / 0.1)', 'hsl(var(--color-success))'],
    };

    const [bg, fg] = colors[variant] || colors.default;

    const existingContent = this.textContent;
    this.innerHTML = '';
    const span = document.createElement('span');
    Object.assign(span.style, {
      display: 'inline-flex',
      alignItems: 'center',
      borderRadius: 'var(--radius-full)',
      paddingBlock: '0.125em',
      paddingInline: '0.625em',
      fontSize: 'var(--font-size-xs)',
      fontWeight: 'var(--font-weight-semibold)',
      background: bg,
      color: fg,
      border: variant === 'outline' ? '1px solid hsl(var(--color-border))' : 'none',
      whiteSpace: 'nowrap',
    });
    if (existingContent) span.textContent = existingContent;
    this.appendChild(span);
  }
}

if (!customElements.get('ui-badge')) {
  customElements.define('ui-badge', Badge);
}