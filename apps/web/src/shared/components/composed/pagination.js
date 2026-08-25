/**
 * shared/components/composed/pagination —— 页码分页。
 *
 * 说明：本项目所有列表遵循游标分页（ARCHITECTURE.md § 6.5），
 * 本组件为页面型 UI（如未来的管理表格）预留；当前代码不依赖它。
 * 用法：<fb-pagination page="1" total="10"></fb-pagination>，监听 change（detail.page）。
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbPagination extends BaseComponent {
  static get observedAttributes() {
    return ['page', 'total'];
  }

  get page() {
    return Number(this.getAttribute('page') ?? 1);
  }

  get total() {
    return Math.max(Number(this.getAttribute('total') ?? 1), 1);
  }

  goTo(page) {
    const clamped = Math.min(Math.max(page, 1), this.total);
    if (clamped !== this.page) {
      this.setAttribute('page', String(clamped));
      this.emit('change', { page: clamped });
    }
  }

  render() {
    const page = this.page;
    const total = this.total;
    const pages = [];
    for (let p = 1; p <= total; p += 1) {
      if (total > 7 && p > 2 && p < total - 1 && Math.abs(p - page) > 1) {
        if (pages[pages.length - 1] !== '…') pages.push('…');
        continue;
      }
      pages.push(p);
    }
    const items = pages.map((p) =>
      p === '…'
        ? h('span', { class: 'fb-pagination__ellipsis' }, '…')
        : h('button', {
            class: ['fb-pagination__item', p === page ? 'fb-pagination__item--active' : ''].join(' '),
            type: 'button',
            'aria-current': p === page ? 'page' : undefined,
            onClick: () => this.goTo(p),
          }, String(p)),
    );
    this.replaceChildren(h('nav', { class: 'fb-pagination', 'aria-label': 'pagination' }, [
      h('button', { class: 'fb-pagination__item', type: 'button', disabled: page <= 1 ? '' : undefined, onClick: () => this.goTo(page - 1) }, '‹'),
      ...items,
      h('button', { class: 'fb-pagination__item', type: 'button', disabled: page >= total ? '' : undefined, onClick: () => this.goTo(page + 1) }, '›'),
    ]));
  }
}

defineComponent('pagination', FbPagination);
