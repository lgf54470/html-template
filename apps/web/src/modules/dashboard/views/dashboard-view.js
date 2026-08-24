/**
 * Dashboard — overview cards with stats.
 */

import { BaseComponent } from '../../../core/component/index.js';
import { apiRequest } from '../../../core/api-client/index.js';
import { formatDate } from '../../../shared/utils/index.js';
import { icon } from '../../../shared/icons/index.js';
import { createLogger } from '../../../core/logger/index.js';

const log = createLogger({ app: 'web', module: 'dashboard' });

export class DashboardView extends BaseComponent {
  static componentName = 'dashboard-view';

  async render() {
    const t = this.ctx?.t || ((k) => k);

    this.innerHTML = '';

    const header = document.createElement('div');
    Object.assign(header.style, {
      marginBottom: 'var(--space-6)',
    });

    const title = document.createElement('h1');
    title.textContent = t('nav.dashboard');
    Object.assign(title.style, {
      fontSize: 'var(--font-size-2xl)',
      fontWeight: 'var(--font-weight-bold)',
    });
    header.appendChild(title);

    const subtitle = document.createElement('p');
    subtitle.textContent = `Welcome! Today is ${formatDate(new Date())}`;
    Object.assign(subtitle.style, {
      fontSize: 'var(--font-size-sm)',
      color: 'hsl(var(--color-muted-foreground))',
      marginTop: 'var(--space-1)',
    });
    header.appendChild(subtitle);

    this.appendChild(header);

    // Stat cards
    const grid = document.createElement('div');
    Object.assign(grid.style, {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
      gap: 'var(--space-4)',
    });

    grid.appendChild(this.#statCard(
      icon('notebook-pen', { size: 24 }),
      '0',
      'Notes',
      '---',
    ));

    grid.appendChild(this.#statCard(
      icon('message-circle', { size: 24 }),
      '0',
      'Conversations',
      '---',
    ));

    grid.appendChild(this.#statCard(
      icon('settings', { size: 24 }),
      t('nav.settings'),
      'Configure',
      '---',
    ));

    this.appendChild(grid);
  }

  #statCard(iconEl, value, label, sub = '') {
    const card = document.createElement('div');
    Object.assign(card.style, {
      padding: 'var(--space-4)',
      backgroundColor: 'hsl(var(--color-card))',
      border: '1px solid hsl(var(--color-border))',
      borderRadius: 'var(--radius-lg)',
    });

    const header = document.createElement('div');
    header.style.display = 'flex';
    header.style.alignItems = 'center';
    header.style.justifyContent = 'space-between';
    header.style.marginBottom = 'var(--space-2)';

    const labelEl = document.createElement('span');
    labelEl.textContent = label;
    labelEl.style.fontSize = 'var(--font-size-sm)';
    labelEl.style.color = 'hsl(var(--color-muted-foreground))';

    header.appendChild(labelEl);
    if (iconEl) {
      iconEl.style.opacity = '0.5';
      header.appendChild(iconEl);
    }

    const valueEl = document.createElement('div');
    valueEl.textContent = value;
    valueEl.style.fontSize = 'var(--font-size-2xl)';
    valueEl.style.fontWeight = 'var(--font-weight-bold)';
    valueEl.style.lineHeight = 'var(--line-height-tight)';

    const subEl = document.createElement('div');
    subEl.textContent = sub;
    subEl.style.fontSize = 'var(--font-size-xs)';
    subEl.style.color = 'hsl(var(--color-muted-foreground))';
    subEl.style.marginTop = 'var(--space-1)';

    card.appendChild(header);
    card.appendChild(valueEl);
    card.appendChild(subEl);

    return card;
  }
}

if (!customElements.get('dashboard-view')) {
  customElements.define('dashboard-view', DashboardView);
}