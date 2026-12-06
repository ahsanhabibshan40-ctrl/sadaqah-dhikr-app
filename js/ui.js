// Small reusable interface pieces.
export const $ = (id) => document.getElementById(id);

export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props); // text is never parsed as HTML
  node.append(...children);
  return node;
}

let timer;
export function toast(message, actionLabel, action) {
  clearTimeout(timer);
  const box = $('toast');
  box.replaceChildren(el('span', { textContent: message }));
  if (actionLabel) box.append(el('button', { textContent: actionLabel, onclick: () => { box.hidden = true; action(); } }));
  box.hidden = false;
  timer = setTimeout(() => { box.hidden = true; }, actionLabel ? 8000 : 2800);
}

export function confirmBox(message, yes) {
  const dlg = $('confirm');
  $('confirm-msg').textContent = message;
  $('confirm-yes').textContent = yes;
  dlg.returnValue = '';
  dlg.showModal();
  return new Promise((resolve) => dlg.addEventListener('close', () => resolve(dlg.returnValue === 'yes'), { once: true }));
}

/** Expanding circle from the touch point (centre for keyboard taps). */
export function ripple(host, event) {
  const box = host.getBoundingClientRect();
  const keyboard = !event || event.detail === 0;
  const dot = el('span', { className: 'ripple' });
  dot.style.left = `${keyboard ? box.width / 2 : event.clientX - box.left}px`;
  dot.style.top = `${keyboard ? box.height / 2 : event.clientY - box.top}px`;
  host.append(dot);
  setTimeout(() => dot.remove(), 600);
}
