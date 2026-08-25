/**
 * shared/components/primitives/switch —— 开关。
 * 用法：<fb-switch label="减少动效" checked></fb-switch>
 * 监听 change（detail.checked）。
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbSwitch extends BaseComponent {
  static get observedAttributes() {
    return ['label', 'checked', 'disabled'];
  }

  get checked() {
    return this.hasAttribute('checked');
  }

  set checked(v) {
    if (v) this.setAttribute('checked', '');
    else this.removeAttribute('checked');
  }

  connectedCallback() {
    super.connectedCallback();
    this.on(this, 'click', (e) => {
      if (this.hasAttribute('disabled')) return;
      if (e.target.closest('.fb-switch__thumb') || e.target.closest('.fb-switch')) {
        this.checked = !this.checked;
        this.emit('change', { checked: this.checked });
      }
    });
  }

  render() {
    const label = this.getAttribute('label');
    const checked = this.hasAttribute('checked');
    const track = h('span', { class: ['fb-switch__track', checked ? 'fb-switch__track--on' : ''].join(' ') });
    track.appendChild(h('span', { class: 'fb-switch__thumb' }));
    const labelNode = label ? h('span', { class: 'fb-switch__label' }, label) : null;
    this.replaceChildren(h('button', {
      class: ['fb-switch', checked ? 'fb-switch--on' : ''].join(' '),
      type: 'button',
      role: 'switch',
      'aria-checked': checked ? 'true' : 'false',
      disabled: this.hasAttribute('disabled') ? '' : undefined,
    }, [track, labelNode]));
  }
}

defineComponent('switch', FbSwitch);
