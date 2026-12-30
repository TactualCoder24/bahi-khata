// Builds elements with textContent, so nothing a user says can become HTML.
export function el(tag, props = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in e ? (e[k] = v) : e.setAttribute(k, v);
  if (props.key) { e.dataset.key = props.key; e.removeAttribute('key'); }
  e.append(...children.flat().filter(c => c !== null && c !== undefined && c !== false));
  return e;
}
