/**
 * shared/components/composed/empty-state —— 空状态占位。
 * 用法：<fb-empty-state title="暂无笔记" description="点击右上角新建"></fb-empty-state>
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';
import { icon } from '../../icons/index.js';

class FbEmptyState extends BaseComponent {
  static get observedAttributes() {
    return ['title', 'description', 'icon'];
  }

  render() {
    const title = this.getAttribute('title') ?? '';
    const description = this.getAttribute('description');
    const iconName = this.getAttribute('icon') ?? 'inbox';
    this.replaceChildren(
      h('div', { class: 'fb-empty-state' }, [
        h('span', { class: 'fb-empty-state__icon' }, icon(iconName)),
        h('p', { class: 'fb-empty-state__title' }, title),
        description ? h('p', { class: 'fb-empty-state__description' }, description) : null,
      ]),
    );
  }
}

defineComponent('empty-state', FbEmptyState);
