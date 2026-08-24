export class BaseComponent extends globalThis.HTMLElement {
  constructor(componentName = 'component') {
    super();
    this.componentName = componentName;
  }

  connectedCallback() {
    this.dataset.component = this.componentName;
    this.render();
  }

  render() {}

  emit(name, detail) {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
  }
}
