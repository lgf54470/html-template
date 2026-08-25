/**
 * shared/components/composed/card —— 卡片容器。
 * 用法：<fb-card title="统计" description="说明" icon="layout-dashboard">正文</fb-card>
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';
import { icon } from '../../icons/index.js';

class FbCard extends BaseComponent {
  static get observedAttributes() {
    return ['title', 'description', 'icon', 'action'];
  }

  render() {
    const title = this.getAttribute('title');
    const description = this.getAttribute('description');
    const iconName = this.getAttribute('icon');
    const action = this.getAttribute('action');
    const header = title || description || action
      ? h('div', { class: 'fb-card__header' }, [
          iconName ? h('span', { class: 'fb-card__icon' }, icon(iconName)) : null,
          h('div', { class: 'fb-card__titles' }, [
            title ? h('h3', { class: 'fb-card__title' }, title) : null,
            description ? h('p', { class: 'fb-card__description' }, description) : null,
          ]),
          action ? h('div', { class: 'fb-card__action' }, action) : null,
        ])
      : null;
    this.replaceChildren(h('section', { class: 'fb-card' }, [
      header,
      h('div', { class: 'fb-card__content' }, [...this.childNodes].map((n) => n.cloneNode(true))),
    ]));
  }
}

defineComponent('card', FbCard);
