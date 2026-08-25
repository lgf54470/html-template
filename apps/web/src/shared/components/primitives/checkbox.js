/**
 * shared/components/primitives/checkbox —— 复选框。
 * 用法：<fb-checkbox label="记住我" checked></fb-checkbox>
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbCheckbox extends BaseComponent {
  static get observedAttributes() {
    return ['label', 'checked', 'disabled'];
  }

  get inputEl() {
    return this.querySelector('input');
  }

  get checked() {
    return this.inputEl?.checked ?? false;
  }

  set checked(v) {
    if (this.inputEl) this.inputEl.checked = Boolean(v);
  }

  connectedCallback() {
    super.connectedCallback();
    this.on(this, 'change', (e) => {
      if (e.target === this.inputEl) this.emit('change', { checked: this.inputEl.checked });
    });
  }

  render() {
    const label = this.getAttribute('label');
    const input = h('input', {
      class: 'fb-checkbox__control',
      type: 'checkbox',
      checked: this.hasAttribute('checked') ? '' : undefined,
      disabled: this.hasAttribute('disabled') ? '' : undefined,
    });
    const box = h('span', { class: 'fb-checkbox__box', 'aria-hidden': 'true' }, h('span', { class: 'fb-checkbox__tick' }));
    const labelNode = label ? h('span', { class: 'fb-checkbox__label' }, label) : null;
    this.replaceChildren(h('label', { class: 'fb-checkbox' }, [input, box, labelNode]));
  }
}

defineComponent('checkbox', FbCheckbox);
