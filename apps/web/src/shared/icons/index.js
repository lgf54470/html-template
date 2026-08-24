/**
 * Icons — inline SVG sprite registry.
 * All icons are Lucide-style 24x24 strokes.
 */

const icons = {};

/**
 * Register an SVG icon.
 * @param {string} name
 * @param {string} svgContent Inner SVG content (without <svg> wrapper)
 */
export function registerIcon(name, svgContent) {
  icons[name] = svgContent;
}

/**
 * Render an icon to an SVG element.
 * @param {string} name
 * @param {{ size?: number, class?: string, strokeWidth?: number }} [opts]
 * @returns {SVGElement}
 */
export function icon(name, opts = {}) {
  const { size = 20, strokeWidth = 1.5 } = opts;
  const content = icons[name];
  if (!content) {
    console.warn(`Icon not found: ${name}`);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    return svg;
  }

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', strokeWidth);
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.innerHTML = content;

  if (opts.class) svg.classList.add(opts.class);

  return svg;
}

// Register default icons (Lucide-style paths)
registerIcon('layout-dashboard', '<path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>');
registerIcon('notebook-pen', '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4M2 6h4M2 10h4M2 14h4M2 18h4"/><path d="M21.378 5.626a1 1 0 0 0-1.78-.91l-2.24 4.97-3.09 1.05 1.05-3.09 4.97-2.24a1 1 0 0 0 .91 0z"/>');
registerIcon('message-circle', '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>');
registerIcon('settings', '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>');
registerIcon('log-in', '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M13.8 12H3"/>');
registerIcon('log-out', '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>');
registerIcon('moon', '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>');
registerIcon('sun', '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>');
registerIcon('monitor', '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>');
registerIcon('menu', '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>');
registerIcon('x', '<path d="M18 6 6 18M6 6l12 12"/>');
registerIcon('chevron-right', '<path d="m9 18 6-6-6-6"/>');
registerIcon('chevron-left', '<path d="m15 18-6-6 6-6"/>');
registerIcon('plus', '<path d="M5 12h14M12 5v14"/>');
registerIcon('search', '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>');
registerIcon('trash', '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>');
registerIcon('edit', '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>');