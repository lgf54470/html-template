/**
 * shared/components/composed/table —— 数据表格。
 * 用法：<fb-table></fb-table>，设置 columns（[{key,label,render?}]）与 rows（对象数组）。
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

class FbTable extends BaseComponent {
  constructor() {
    super();
    this.columns = [];
    this.rows = [];
    this.emptyText = '暂无数据';
  }

  render() {
    const thead = h('thead', {},
      h('tr', {}, this.columns.map((col) => h('th', { scope: 'col', class: col.className }, col.label ?? col.key))),
    );
    const tbody = h('tbody', {});
    if (this.rows.length === 0) {
      tbody.appendChild(h('tr', {}, h('td', { class: 'fb-table__empty', colspan: String(Math.max(this.columns.length, 1)) }, this.emptyText)));
    } else {
      for (const row of this.rows) {
        tbody.appendChild(h('tr', {}, this.columns.map((col) => {
          const value = row[col.key];
          const cell = col.render ? col.render(value, row) : String(value ?? '');
          return h('td', { class: col.cellClassName }, cell);
        })));
      }
    }
    this.replaceChildren(h('div', { class: 'fb-table-wrap' }, h('table', { class: 'fb-table' }, [thead, tbody])));
  }
}

defineComponent('table', FbTable);
