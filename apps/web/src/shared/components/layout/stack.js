/**
 * shared/components/layout/stack —— 纵向堆叠。
 * 用法：<fb-stack gap="4"></fb-stack>
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbStack extends BaseComponent {
  static get observedAttributes() {
    return ['gap'];
  }

  render() {
    const gap = this.getAttribute('gap') ?? '4';
    this.replaceChildren(
      h('div', { class: ['fb-stack', `fb-stack--gap-${gap}`].join(' ') }, [...this.childNodes].map((n) => n.cloneNode(true))),
    );
  }
}

defineComponent('stack', FbStack);
