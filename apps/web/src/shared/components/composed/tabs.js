/**
 * shared/components/composed/tabs —— 标签页。
 * 用法：<fb-tabs active="all"></fb-tabs>，设置 tabs（[{id,label}]），插入 <div slot="panel-<id>"> 内容。
 * 监听 change（detail.id）。
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbTabs extends BaseComponent {
  static get observedAttributes() {
    return ['active'];
  }

  constructor() {
    super();
    this.tabs = [];
  }

  get active() {
    return this.getAttribute('active') ?? this.tabs[0]?.id ?? '';
  }

  render() {
    const active = this.active;
    const headers = this.tabs.map((tab) =>
      h('button', {
        class: ['fb-tabs__tab', tab.id === active ? 'fb-tabs__tab--active' : ''].join(' '),
        type: 'button',
        role: 'tab',
        'aria-selected': tab.id === active ? 'true' : 'false',
        onClick: () => {
          if (this.active !== tab.id) {
            this.setAttribute('active', tab.id);
            this.emit('change', { id: tab.id });
          }
        },
      }, tab.label),
    );
    const panels = [];
    for (const tab of this.tabs) {
      const slot = this.querySelector(`[slot="panel-${tab.id}"]`);
      if (slot && tab.id === active) {
        panels.push(h('div', { class: 'fb-tabs__panel', role: 'tabpanel' }, [...slot.childNodes].map((n) => n.cloneNode(true))));
      }
    }
    this.replaceChildren(
      h('div', { class: 'fb-tabs' }, [
        h('div', { class: 'fb-tabs__list', role: 'tablist' }, headers),
        h('div', { class: 'fb-tabs__panels' }, panels),
      ]),
    );
  }
}

defineComponent('tabs', FbTabs);
