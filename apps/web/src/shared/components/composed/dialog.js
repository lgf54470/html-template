export function createDialogHost() {
  const host = document.createElement('div');
  host.className = 'dialog-host';

  function showConfirmation({ title, description, confirmLabel = 'Confirm', cancelLabel = 'Cancel' }) {
    const dialog = document.createElement('dialog');
    dialog.className = 'dialog';
    const heading = document.createElement('h2');
    heading.textContent = title;
    const body = document.createElement('p');
    body.textContent = description;
    const actions = document.createElement('div');
    actions.className = 'row dialog__actions';
    const cancel = document.createElement('button');
    cancel.className = 'button button--secondary';
    cancel.textContent = cancelLabel;
    const confirm = document.createElement('button');
    confirm.className = 'button button--primary';
    confirm.textContent = confirmLabel;
    actions.append(cancel, confirm);
    dialog.append(heading, body, actions);
    host.append(dialog);
    return new Promise((resolve) => {
      const finish = (value) => { dialog.close(); dialog.remove(); resolve(value); };
      cancel.addEventListener('click', () => finish(false));
      confirm.addEventListener('click', () => finish(true));
      dialog.addEventListener('cancel', () => finish(false), { once: true });
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    });
  }

  return { element: host, showConfirmation };
}
