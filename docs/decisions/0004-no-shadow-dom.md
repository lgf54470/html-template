# ADR-0004: No Shadow DOM for Component Isolation

## Status
Accepted (2025-01)

## Context
Web Components can use Shadow DOM for style encapsulation. However, Shadow DOM blocks global CSS variable inheritance and utility classes, requiring each component to duplicate design token imports.

## Decision
Use lightweight convention-based isolation:
- Components extend `BaseComponent` (HTMLElement without Shadow DOM)
- Each component's root element gets `data-component="name"` attribute
- Styles are scoped via CSS `@scope` or BEM-like class prefixes
- Design tokens cascade naturally through the DOM tree

## Consequences
- +: CSS variables and utility classes work seamlessly across components
- +: Smaller runtime overhead (no shadow root creation)
- +: Easier debugging (DOM inspector shows flat tree)
- -: Weaker style isolation — naming conventions must be respected
- -: External CSS can accidentally affect components