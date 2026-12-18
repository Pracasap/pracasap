// Midnight Blueprint — shared palette and SVG building blocks.

export const C = {
  midnight: '#080F1E',
  navy: '#122B49',
  blue: '#2563EB',
  cyan: '#38BDF8',
  ice: '#F1F5F9',
  slate: '#94A3B8',
};

export const SANS = "Inter, 'Segoe UI', -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif";
export const MONO = "'JetBrains Mono', SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Gradient background + blueprint grid, clipped to a rounded card.
export function defs(id, { w, h, glowX = 0.85, glowY = 0.2 } = {}) {
  return `
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.midnight}"/>
      <stop offset="1" stop-color="${C.navy}"/>
    </linearGradient>
    <radialGradient id="${id}-glow" cx="${glowX}" cy="${glowY}" r="0.6">
      <stop offset="0" stop-color="${C.blue}" stop-opacity="0.28"/>
      <stop offset="1" stop-color="${C.blue}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="${id}-minor" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M20 0H0V20" fill="none" stroke="${C.cyan}" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
    <pattern id="${id}-major" width="100" height="100" patternUnits="userSpaceOnUse">
      <path d="M100 0H0V100" fill="none" stroke="${C.cyan}" stroke-opacity="0.09" stroke-width="1"/>
    </pattern>
    <clipPath id="${id}-clip"><rect width="${w}" height="${h}" rx="14"/></clipPath>
  </defs>`;
}

export function backdrop(id, w, h) {
  return `
  <g clip-path="url(#${id}-clip)">
    <rect width="${w}" height="${h}" fill="url(#${id}-bg)"/>
    <rect width="${w}" height="${h}" fill="url(#${id}-glow)"/>
    <rect width="${w}" height="${h}" fill="url(#${id}-minor)"/>
    <rect width="${w}" height="${h}" fill="url(#${id}-major)"/>
  </g>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="14" fill="none" stroke="${C.cyan}" stroke-opacity="0.22"/>`;
}

// Blueprint corner ticks inset from the card edge.
export function corners(w, h, inset = 14, len = 14) {
  const a = inset, b = w - inset, c = h - inset;
  return `
  <g stroke="${C.cyan}" stroke-opacity="0.55" stroke-width="1.5" fill="none">
    <path d="M${a} ${a + len}V${a}H${a + len}"/>
    <path d="M${b - len} ${a}H${b}V${a + len}"/>
    <path d="M${a} ${c - len}V${c}H${a + len}"/>
    <path d="M${b - len} ${c}H${b}V${c - len}"/>
  </g>`;
}

export function svg(w, h, title, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t">
  <title id="t">${esc(title)}</title>${body}
</svg>
`;
}
