/**
 * shared/components/layout/container —— 内容容器（限宽居中）。
 * 用法：<fb-container max="md"></fb-container>
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbContainer extends BaseComponent {
  static get observedAttributes() {
    return ['max'];
  }

  render() {
    const max = this.getAttribute('max') ?? 'md';
    this.replaceChildren(
      h('div', { class: `fb-container fb-container--${max}` }, [...this.childNodes].map((n) => n.cloneNode(true))),
    );
  }
}

defineComponent('container', FbContainer);
