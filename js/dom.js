// Builds an element. Children that are strings become text, never markup, so player names are safe.
const SVG = 'http://www.w3.org/2000/svg';
const SVG_TAGS = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'text']);

export function el(tag, props = {}, ...children) {
  const node = SVG_TAGS.has(tag) ? document.createElementNS(SVG, tag) : document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === 'style') node.style.cssText = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}

const ICONS = {
  finger: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18', 'M12 7.500a4.500 4.500 0 1 0 0 9a4.500 4.500 0 1 0 0-9'],
  truth: ['M13 3L5 14h6l-1 7 9-12h-6z'],
  spin: ['M10 3h4v5l2 3v10H8V11l2-3z'],
  back: ['M15 5l-7 7 7 7'],
};

export function icon(name, size = 46) {
  return el('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' },
    ICONS[name].map((d) => el('path', { d })));
}
