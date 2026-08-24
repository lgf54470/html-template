/**
 * Shared components barrel — side-effect imports to register all custom elements.
 * Import this once in main.js so all primitives and composed components are available
 * anywhere in the app without individual files needing to import each other.
 */

// Primitives
import './primitives/button.js';
import './primitives/input.js';
import './primitives/badge.js';
import './primitives/switch.js';

// Composed
import './composed/dialog.js';
import './composed/confirm-dialog.js';
import './composed/toast.js';
import './composed/segmented-control.js';

// Layout
import './layout/stack.js';
import './layout/grid.js';
import './layout/container.js';