/**
 * shared/components/primitives/button —— 按钮（variant/size/loading 语义）。
 * 用法：<fb-button variant="primary" size="sm" disabled>保存</fb-button>
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbButton extends BaseComponent {
  static get observedAttributes() {
    return ['variant', 'size', 'disabled', 'type'];
  }

  get variant() {
    return this.getAttribute('variant') ?? 'default';
  }

  get size() {
    return this.getAttribute('size') ?? 'default';
  }

  render() {
    const props = {
      class: ['fb-btn', `fb-btn--${this.variant}`, `fb-btn--${this.size}`].join(' '),
      type: this.getAttribute('type') ?? 'button',
      disabled: this.hasAttribute('disabled') ? '' : undefined,
    };
    const node = h('button', props, [...this.childNodes].map((n) => n.cloneNode(true)));
    this.replaceChildren(node);
  }
}

defineComponent('button', FbButton);
