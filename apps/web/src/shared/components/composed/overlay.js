/**
 * shared/components/composed/overlay —— 浮层挂载通道（ARCHITECTURE.md § 5.1）。
 *
 * 模块不得自己 appendChild(document.body)；Dialog/Toast 等浮层统一挂到
 * 由本文件管理的 overlay 根节点，避免样式冲突与重复创建。
 */

let overlayRoot = null;

/** 取（或创建）全局浮层根节点。 */
export function ensureOverlayRoot() {
  if (!overlayRoot || !overlayRoot.isConnected) {
    overlayRoot = document.createElement('div');
    overlayRoot.id = 'fb-overlay-root';
    document.body.appendChild(overlayRoot);
  }
  return overlayRoot;
}
