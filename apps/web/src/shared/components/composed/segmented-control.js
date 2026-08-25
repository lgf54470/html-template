/**
 * shared/components/composed/segmented-control —— 分段控件。
 * 用法：<fb-segmented-control label="主题"></fb-segmented-control>，设置 options（[{value,label,icon?}]）。
 * 监听 change（detail.value）。三态深色模式与登录会话时长网格复用它。
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbSegmentedControl extends BaseComponent {
  static get observedAttributes() {
    return ['label', 'value', 'size'];
  }

  constructor() {
    super();
    this.options = [];
  }

  get value() {
    return this.getAttribute('value') ?? this.options[0]?.value ?? '';
  }

  set value(v) {
    this.setAttribute('value', v);
  }

  render() {
    const size = this.getAttribute('size') ?? 'default';
    const current = this.value;
    const buttons = this.options.map((opt) => {
      const selected = opt.value === current;
      const icon = opt.icon ? h('span', { class: 'fb-segmented__icon' }, opt.icon) : null;
      return h('button', {
        class: ['fb-segmented__item', selected ? 'fb-segmented__item--active' : ''].join(' '),
        type: 'button',
        'aria-pressed': selected ? 'true' : 'false',
        onClick: () => {
          if (this.value !== opt.value) {
            this.value = opt.value;
            this.emit('change', { value: opt.value });
          }
        },
      }, [icon, h('span', {}, opt.label)]);
    });
    const children = [];
    if (this.getAttribute('label')) {
      children.push(h('span', { class: 'fb-input__label' }, this.getAttribute('label')));
    }
    children.push(h('div', { class: ['fb-segmented', `fb-segmented--${size}`].join(' '), role: 'group' }, buttons));
    this.replaceChildren(h('div', { class: 'fb-segmented__wrap' }, children));
  }
}

defineComponent('segmented-control', FbSegmentedControl);
