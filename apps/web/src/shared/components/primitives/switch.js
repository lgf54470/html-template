/**
 * Switch — toggle control.
 */

import { BaseComponent } from '../../../core/component/index.js';

export class Switch extends BaseComponent {
  static componentName = 'ui-switch';

  static get observedAttributes() {
    return ['checked'];
  }

  constructor() {
    super();
    this._handleClick = this._handleClick.bind(this);
  }

  get checked() {
    return this.hasAttribute('checked');
  }

  set checked(val) {
    if (val) this.setAttribute('checked', '');
    else this.removeAttribute('checked');
  }

  _handleClick() {
    this.checked = !this.checked;
    this.emitEvent('ui:change', { checked: this.checked });
  }

  render() {
    const checked = this.checked;

    this.innerHTML = '';
    this.style.cursor = 'pointer';
    this.style.display = 'inline-block';

    const track = document.createElement('span');
    Object.assign(track.style, {
      display: 'inline-block',
      width: '2.25rem',
      height: '1.25rem',
      borderRadius: 'var(--radius-full)',
      backgroundColor: checked ? 'hsl(var(--color-primary))' : 'hsl(var(--color-input))',
      position: 'relative',
      transition: 'background-color var(--transition-fast)',
    });

    const thumb = document.createElement('span');
    Object.assign(thumb.style, {
      display: 'block',
      width: '0.875rem',
      height: '0.875rem',
      borderRadius: 'var(--radius-full)',
      backgroundColor: '#fff',
      position: 'absolute',
      top: '0.1875rem',
      left: checked ? 'calc(100% - 0.875rem - 0.1875rem)' : '0.1875rem',
      transition: 'left var(--transition-fast)',
      boxShadow: '0 1px 2px rgb(0 0 0 / 0.15)',
    });

    track.appendChild(thumb);
    this.appendChild(track);
    this.addEventListener('click', this._handleClick);
  }
}

if (!customElements.get('ui-switch')) {
  customElements.define('ui-switch', Switch);
}