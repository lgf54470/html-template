/**
 * shared/components/primitives/badge —— 徽标。
 * 用法：<fb-badge variant="secondary">工作</fb-badge>
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbBadge extends BaseComponent {
  static get observedAttributes() {
    return ['variant'];
  }

  render() {
    const variant = this.getAttribute('variant') ?? 'secondary';
    const content = [...this.childNodes].map((n) => n.cloneNode(true));
    this.replaceChildren(h('span', { class: `fb-badge fb-badge--${variant}` }, content));
  }
}

defineComponent('badge', FbBadge);
