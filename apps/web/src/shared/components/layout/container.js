export function createContainer(content) {
  const element = document.createElement('div');
  element.className = 'container';
  if (content) element.append(content);
  return element;
}
