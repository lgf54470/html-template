/**
 * shared/components/composed/dialog —— 对话框（浮层通道）。
 *
 * 组件用法：<fb-dialog open title="标题"><div>内容</div></fb-dialog>
 * 命令式用法：Dialog.show({ title, content, footer }) → Promise（resolve 关闭）
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { h } from '../../utils/dom.js';
import { ensureOverlayRoot } from './overlay.js';

class FbDialog extends BaseComponent {
  static get observedAttributes() {
    return ['open', 'title', 'size'];
  }

  constructor() {
    super();
    /** 首次连接时捕获的 light DOM 内容（render 重建时以此为源，避免被清空）。 */
    this._slotted = [];
  }

  connectedCallback() {
    // 首次连接即捕获外部挂载的子节点（showDialog 在 connect 前 append 内容）
    if (this._slotted.length === 0 && this.childNodes.length > 0) {
      this._slotted = [...this.childNodes];
    }
    super.connectedCallback();
    // 浮层统一挂到 overlay 通道（AGENTS.md 黄金法则 3）。
    // appendChild 会把元素移动到 overlay 根，触发第二次 connectedCallback，
    // 因此“移动后立即返回”，第二次进入时 parentElement 已是 overlay 根，正常注册监听。
    const root = ensureOverlayRoot();
    if (this.parentElement !== root) {
      root.appendChild(this);
      return;
    }
    this.on(document, 'keydown', (e) => {
      if (e.key === 'Escape' && this.hasAttribute('open')) this.close();
    });
  }

  /** 打开。 */
  show() {
    this.setAttribute('open', '');
  }

  /** 关闭并派发 close 事件。 */
  close() {
    this.removeAttribute('open');
    this.emit('close', {});
  }

  render() {
    const open = this.hasAttribute('open');
    if (!open) {
      this.replaceChildren();
      return;
    }
    const title = this.getAttribute('title') ?? '';
    const size = this.getAttribute('size') ?? 'md';
    // 注意：这里移动（而非 clone）外部挂载的子节点。
    // cloneNode 不会复制事件监听器，确认对话框的按钮 onClick 会因此失效。
    const body = h('div', { class: 'fb-dialog__body' });
    for (const node of this._slotted) body.appendChild(node);
    const panel = h('div', {
      class: ['fb-dialog__panel', `fb-dialog__panel--${size}`].join(' '),
      role: 'dialog',
      'aria-modal': 'true',
    }, [
      h('div', { class: 'fb-dialog__header' }, [
        h('h2', { class: 'fb-dialog__title' }, title),
        h('button', { class: 'fb-dialog__close', 'aria-label': 'close', onClick: () => this.close() }, '×'),
      ]),
      body,
    ]);
    this.replaceChildren(
      h('div', { class: 'fb-dialog__overlay', onClick: () => this.close() }, panel),
    );
  }
}

defineComponent('dialog', FbDialog);

/** 命令式对话框：返回打开后的组件实例。 */
export function showDialog({ title, content, footer, size }) {
  const dialog = document.createElement('fb-dialog');
  if (size) dialog.setAttribute('size', size);
  if (title) dialog.setAttribute('title', title);
  const body = h('div', { class: 'fb-dialog__content' });
  if (typeof content === 'string') body.textContent = content;
  else if (content instanceof Node) body.appendChild(content);
  if (footer) {
    body.appendChild(h('div', { class: 'fb-dialog__footer' }, footer));
  }
  dialog.appendChild(body);
  ensureOverlayRoot().appendChild(dialog);
  dialog.show();
  return dialog;
}
