import { el } from './dom.js';

// Opens a dialog above the game. The page behind it cannot be tapped until it closes.
export function openDialog(className, ...children) {
  const dialog = el('dialog', { class: className }, ...children);
  dialog.addEventListener('close', () => dialog.remove());
  document.getElementById('app').append(dialog);
  dialog.showModal();
  return dialog;
}

export function toast(text) {
  document.querySelector('.toast')?.remove();
  const node = el('p', { class: 'toast', role: 'status' }, text);
  document.body.append(node);
  setTimeout(() => node.remove(), 1800);
}
