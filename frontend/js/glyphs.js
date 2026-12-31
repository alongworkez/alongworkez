// One drawing per field of work, all with one pen width.
// `currentColor` is the ink and `var(--mark)` the accent, so a glyph fits any ground.

const ring = (cx, cy, r, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" ${extra}/>`;
const mark = 'fill="var(--mark)" stroke="none"';
const solid = 'fill="currentColor" stroke="none"';

const glyphs = {
  // A dashboard with one value that has just changed.
  web: () => `<rect x="12" y="20" width="96" height="80" rx="12"/><path d="M12 44H108M32 84V68M52 84V60"/>${ring(82, 72, 13, mark)}`,
  // A voice in the conversation that is not a person.
  bots: () => `<path d="M24 22H96A12 12 0 0 1 108 34V74A12 12 0 0 1 96 86H58L36 104V86H24A12 12 0 0 1 12 74V34A12 12 0 0 1 24 22Z"/>${ring(42, 54, 7, solid)}${ring(78, 54, 11, mark)}`,
  // Three machines, one of them asking for attention.
  servers: () => `<rect x="14" y="14" width="92" height="26" rx="8"/><rect x="14" y="47" width="92" height="26" rx="8"/><rect x="14" y="80" width="92" height="26" rx="8"/>${ring(84, 27, 5, solid)}${ring(84, 60, 11, mark)}${ring(84, 93, 5, solid)}`,
  // The closing tag, with the slash as the accent.
  tools: () => `<path d="M38 32L12 60L38 88M82 32L108 60L82 88"/><path d="M71 20L49 100" stroke="var(--mark)"/>`,
  // Many points, one line through them, one that does not fit.
  data: () => `<path d="M14 98C44 92 66 70 106 58"/>${[[24, 76], [44, 98], [56, 66], [80, 82], [94, 42]].map(([x, y]) => ring(x, y, 7, solid)).join('')}${ring(40, 32, 13, mark)}`,
  // A phone in front of a screen.
  apps: () => `<path d="M58 84H20A8 8 0 0 1 12 76V28A8 8 0 0 1 20 20H92A8 8 0 0 1 100 28V36M36 102H58"/><rect x="70" y="48" width="38" height="58" rx="9"/>${ring(89, 77, 10, mark)}`,
};

export function glyph(name) {
  return `<g fill="none" stroke="currentColor" stroke-width="8">${glyphs[name]()}</g>`;
}
