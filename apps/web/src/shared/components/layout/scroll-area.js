/**
 * shared/components/layout/scroll-area —— 可滚动区域。
 * 用法：<fb-scroll-area class="…"></fb-scroll-area>
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbScrollArea extends BaseComponent {
  render() {
    this.replaceChildren(
      h('div', { class: 'fb-scroll-area' }, [...this.childNodes].map((n) => n.cloneNode(true))),
    );
  }
}

defineComponent('scroll-area', FbScrollArea);
