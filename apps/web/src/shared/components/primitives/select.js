/**
 * shared/components/primitives/select —— 下拉选择。
 * 用法：<fb-select label="语言"></fb-select>，设置 options 属性（[{value,label}]）后调用 render()。
 * 监听 change（detail.value）。
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbSelect extends BaseComponent {
  static get observedAttributes() {
    return ['label', 'value', 'disabled'];
  }

  constructor() {
    super();
    this.options = [];
  }

  get selectEl() {
    return this.querySelector('select');
  }

  get value() {
    return this.selectEl?.value ?? '';
  }

  set value(v) {
    if (this.selectEl) this.selectEl.value = v;
    this.setAttribute('value', v);
  }

  connectedCallback() {
    super.connectedCallback();
    this.on(this, 'change', (e) => {
      if (e.target === this.selectEl) this.emit('change', { value: this.selectEl.value });
    });
  }

  render() {
    const label = this.getAttribute('label');
    const options = this.options.map((opt) => h('option', { value: opt.value, selected: opt.value === this.getAttribute('value') ? '' : undefined }, opt.label));
    const select = h('select', {
      class: 'fb-select__control',
      disabled: this.hasAttribute('disabled') ? '' : undefined,
    }, options);
    if (this.getAttribute('value')) select.value = this.getAttribute('value');
    const children = [];
    if (label) children.push(h('label', { class: 'fb-input__label' }, label));
    children.push(select);
    this.replaceChildren(h('div', { class: 'fb-select' }, children));
  }
}

defineComponent('select', FbSelect);
