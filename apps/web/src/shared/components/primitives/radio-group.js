/**
 * shared/components/primitives/radio-group —— 单选组。
 * 用法：<fb-radio-group label="性别"></fb-radio-group>，设置 options（[{value,label}]）。
 * 监听 change（detail.value）。
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbRadioGroup extends BaseComponent {
  static get observedAttributes() {
    return ['label', 'value', 'name'];
  }

  constructor() {
    super();
    this.options = [];
  }

  get value() {
    return this.querySelector('input:checked')?.value ?? '';
  }

  set value(v) {
    const input = this.querySelector(`input[value="${CSS.escape(v)}"]`);
    if (input) input.checked = true;
  }

  connectedCallback() {
    super.connectedCallback();
    this.on(this, 'change', (e) => {
      if (e.target instanceof HTMLInputElement && e.target.type === 'radio') {
        this.emit('change', { value: e.target.value });
      }
    });
  }

  render() {
    const name = this.getAttribute('name') ?? 'fb-radio';
    const label = this.getAttribute('label');
    const current = this.getAttribute('value') ?? '';
    const items = this.options.map((opt) =>
      h('label', { class: 'fb-radio' }, [
        h('input', {
          class: 'fb-radio__control',
          type: 'radio',
          name,
          value: opt.value,
          checked: opt.value === current ? '' : undefined,
        }),
        h('span', { class: 'fb-radio__dot' }),
        h('span', { class: 'fb-radio__label' }, opt.label),
      ]),
    );
    const children = [];
    if (label) children.push(h('span', { class: 'fb-input__label' }, label));
    children.push(h('div', { class: 'fb-radio-group', role: 'radiogroup' }, items));
    this.replaceChildren(h('div', { class: 'fb-radio-group__wrap' }, children));
  }
}

defineComponent('radio-group', FbRadioGroup);
