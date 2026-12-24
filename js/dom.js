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
  scores: ['M8 4h8v6a4 4 0 0 1-8 0z', 'M8 5H4c0 4 2 5 4 5M16 5h4c0 4-2 5-4 5M12 14v4M8 20h8'],
  charades: ['M12 2.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 1 0 0-5', 'M4 7l8 4 8-4M12 11v5M12 16l-4 5M12 16l4 5'],
  reverse: ['M7 4a2 2 0 1 0 0 4a2 2 0 1 0 0-4M17 4a2 2 0 1 0 0 4a2 2 0 1 0 0-4', 'M2 9l5 3 5-3 5 3 5-3M7 12v4M17 12v4M7 16l-3 5M7 16l3 5M17 16l-3 5M17 16l3 5'],
  forbidden: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18', 'M5.700 5.700l12.600 12.600'],
  movie: ['M5 6h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z', 'M3 10h18M8 6l-2 4M14 6l-2 4M20 6l-2 4'],
  word: ['M4 6h11a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z', 'M8 3h12a1 1 0 0 1 1 1v13M6.500 17l3-7 3 7M7.500 15h4'],
  imposter: ['M3 8c3-2 6-1 9 0 3-1 6-2 9 0 0 6-2 9-5 9-2 0-3-2-4-2s-2 2-4 2c-3 0-5-3-5-9z', 'M7 11h2M15 11h2'],
  question: ['M4 4h16v12h-9l-5 4v-4H4z', 'M10 8.500a2 2 0 1 1 2 2v.500M12 13.500v.010'],
  number: ['M9 4L7 20M17 4l-2 16M4 9h16M3 15h16'],
  mission: ['M3 6h18v12H3z', 'M3 7l9 7 9-7'],
  killer: ['M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z'],
  finger: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18', 'M12 7.500a4.500 4.500 0 1 0 0 9a4.500 4.500 0 1 0 0-9'],
  truth: ['M13 3L5 14h6l-1 7 9-12h-6z'],
  spin: ['M10 3h4v5l2 3v10H8V11l2-3z'],
  never: ['M7 12V6a1.500 1.500 0 0 1 3 0v5M10 10V4.500a1.500 1.500 0 0 1 3 0V10M13 10V5.500a1.500 1.500 0 0 1 3 0V12M16 9a1.500 1.500 0 0 1 3 0v5a7 7 0 0 1-7 7c-3 0-4.500-1.500-6-4l-2-3.500a1.500 1.500 0 0 1 2.500-1.500L7 13.500'],
  lie: ['M4 6h9M4 12h9M4 18h9', 'M16 6l1.500 1.500L21 4M16 12l1.500 1.500L21 10M16.500 16l4 4M20.500 16l-4 4'],
  spectrum: ['M3 15h18M3 11v8M21 11v8', 'M14 15m-2.500 0a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0', 'M14 4v5M12 7l2 2 2-2'],
  sound: ['M4 9h4l5-4v14l-5-4H4z', 'M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11'],
  back: ['M15 5l-7 7 7 7'],
};

export function icon(name, size = 46) {
  return el('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' },
    ICONS[name].map((d) => el('path', { d })));
}
