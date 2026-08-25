/**
 * shared/components/primitives/avatar —— 头像（展示姓名首字母，无图片源）。
 * 用法：<fb-avatar name="张三" size="sm"></fb-avatar>
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';

/** 取姓名首字母（中文取末字，英文取首字母）。 */
export function initialsOf(name) {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return '?';
  const chars = [...trimmed];
  return /[\u4e00-\u9fff]/.test(chars[0]) ? chars[chars.length - 1] : chars[0].toUpperCase();
}

class FbAvatar extends BaseComponent {
  static get observedAttributes() {
    return ['name', 'size'];
  }

  render() {
    const name = this.getAttribute('name') ?? '';
    const size = this.getAttribute('size') ?? 'default';
    const initial = initialsOf(name);
    this.replaceChildren(
      h('span', { class: `fb-avatar fb-avatar--${size}`, title: name, 'aria-label': name }, initial),
    );
  }
}

defineComponent('avatar', FbAvatar);
