/**
 * shared/components/primitives/textarea —— 多行文本框。
 * 用法：<fb-textarea label="内容" value="..." rows="6"></fb-textarea>
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbTextarea extends BaseComponent {
  static get observedAttributes() {
    return ['label', 'value', 'placeholder', 'rows', 'disabled', 'maxlength'];
  }

  get textareaEl() {
    return this.querySelector('textarea');
  }

  get value() {
    return this.textareaEl?.value ?? '';
  }

  set value(v) {
    if (this.textareaEl) this.textareaEl.value = v;
  }

  connectedCallback() {
    super.connectedCallback();
    this.on(this, 'change', (e) => {
      if (e.target === this.textareaEl) this.emit('change', { value: this.textareaEl.value });
    });
  }

  render() {
    const label = this.getAttribute('label');
    const area = h('textarea', {
      class: 'fb-textarea__control',
      rows: this.getAttribute('rows') ?? '4',
      placeholder: this.getAttribute('placeholder'),
      disabled: this.hasAttribute('disabled') ? '' : undefined,
      maxlength: this.getAttribute('maxlength'),
    });
    if (this.getAttribute('value')) area.value = this.getAttribute('value');
    const children = [];
    if (label) children.push(h('label', { class: 'fb-input__label' }, label));
    children.push(area);
    this.replaceChildren(h('div', { class: 'fb-textarea' }, children));
  }
}

defineComponent('textarea', FbTextarea);
