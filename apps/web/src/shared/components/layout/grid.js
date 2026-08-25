/**
 * shared/components/layout/grid —— 网格布局。
 * 用法：<fb-grid cols="4" gap="4"></fb-grid>
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbGrid extends BaseComponent {
  static get observedAttributes() {
    return ['cols', 'gap'];
  }

  render() {
    const cols = this.getAttribute('cols') ?? '2';
    const gap = this.getAttribute('gap') ?? '4';
    this.replaceChildren(
      h('div', {
        class: ['fb-grid', `fb-grid--cols-${cols}`, `fb-grid--gap-${gap}`].join(' '),
      }, [...this.childNodes].map((n) => n.cloneNode(true))),
    );
  }
}

defineComponent('grid', FbGrid);
