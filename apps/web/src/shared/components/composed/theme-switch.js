/**
 * shared/components/composed/theme-switch —— 三态深色模式开关（ARCHITECTURE.md § 5.3 复用示例）。
 *
 * 与登录页“会话时长网格”一样复用 SegmentedControl，只是数据源不同：
 * 这是“同一视觉模式第二次出现立刻抽象”的黄金标准落地。
 */

import { BaseComponent, defineComponent } from '../../../core/component/index.js';
import { icon } from '../../icons/index.js';

class FbThemeSwitch extends BaseComponent {
  connectedCallback() {
    super.connectedCallback();
    const segmented = this.querySelector('fb-segmented-control');
    if (segmented) {
      this.on(segmented, 'change', (e) => {
        this.emit('change', { value: e.detail.value });
      });
    }
  }

  render() {
    this.replaceChildren();
    const labels = this.labels ?? { system: '系统', light: '浅色', dark: '深色' };
    const segmented = document.createElement('fb-segmented-control');
    segmented.options = [
      { value: 'system', label: labels.system, icon: icon('monitor') },
      { value: 'light', label: labels.light, icon: icon('sun') },
      { value: 'dark', label: labels.dark, icon: icon('moon') },
    ];
    segmented.setAttribute('value', this.getAttribute('value') ?? 'system');
    segmented.setAttribute('size', this.getAttribute('size') ?? 'sm');
    this.appendChild(segmented);
  }
}

defineComponent('theme-switch', FbThemeSwitch);
