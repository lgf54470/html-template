/**
 * shared/components/primitives/input —— 文本框（label/error/密码可见性由使用者控制）。
 * 用法：<fb-input label="标题" value="..." placeholder="..." invalid error="必填"></fb-input>
 * 监听 change 事件（detail.value）。
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbInput extends BaseComponent {
  static get observedAttributes() {
    return ['label', 'value', 'placeholder', 'type', 'invalid', 'error', 'disabled', 'maxlength'];
  }

  get inputEl() {
    return this.querySelector('input');
  }

  get value() {
    return this.inputEl?.value ?? '';
  }

  set value(v) {
    if (this.inputEl) this.inputEl.value = v;
  }

  connectedCallback() {
    super.connectedCallback();
    this.on(this, 'change', (e) => {
      if (e.target === this.inputEl) this.emit('change', { value: this.inputEl.value });
    });
  }

  render() {
    const label = this.getAttribute('label');
    const invalid = this.hasAttribute('invalid');
    const error = this.getAttribute('error');
    const input = h('input', {
      class: 'fb-input__control',
      type: this.getAttribute('type') ?? 'text',
      value: this.getAttribute('value') ?? '',
      placeholder: this.getAttribute('placeholder'),
      disabled: this.hasAttribute('disabled') ? '' : undefined,
      maxlength: this.getAttribute('maxlength'),
      'aria-invalid': invalid ? 'true' : undefined,
    });
    const children = [];
    if (label) children.push(h('label', { class: 'fb-input__label', for: 'fb-input-control' }, label));
    children.push(input);
    if (invalid && error) children.push(h('p', { class: 'fb-input__error' }, error));
    this.replaceChildren(h('div', { class: ['fb-input', invalid ? 'fb-input--invalid' : ''].join(' ') }, children));
  }
}

defineComponent('input', FbInput);
