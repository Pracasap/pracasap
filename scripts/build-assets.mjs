// Builds the static SVG assets (banner, link buttons, divider, footer).
// Usage: node scripts/build-assets.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { C, SANS, MONO, esc, defs, backdrop, corners, svg } from './theme.mjs';

const out = (name, content) => {
  writeFileSync(fileURLToPath(new URL(`../assets/${name}`, import.meta.url)), content);
  console.log('wrote assets/' + name);
};

/* ---------- Banner ---------- */
function banner() {
  const w = 1200, h = 400, id = 'bn';
  const node = (y, label, tech) => `
    <g>
      <rect x="860" y="${y}" width="250" height="58" rx="8" fill="${C.midnight}" fill-opacity="0.55" stroke="${C.cyan}" stroke-opacity="0.45"/>
      <circle cx="884" cy="${y + 29}" r="4" fill="${C.cyan}" filter="url(#bn-blur)"/>
      <circle cx="884" cy="${y + 29}" r="2.5" fill="${C.cyan}"/>
      <text x="902" y="${y + 25}" font-family="${MONO}" font-size="12" letter-spacing="2" fill="${C.slate}">${label}</text>
      <text x="902" y="${y + 43}" font-family="${MONO}" font-size="14" fill="${C.ice}">${tech}</text>
    </g>`;
  const link = (y1, y2) => `
    <path d="M985 ${y1}V${y2}" stroke="${C.cyan}" stroke-opacity="0.6" stroke-dasharray="3 4"/>
    <circle cx="985" cy="${(y1 + y2) / 2}" r="2.5" fill="${C.cyan}"/>`;

  const body = `
  ${defs(id, { w, h, glowX: 0.82, glowY: 0.45 })}
  <defs>
    <filter id="bn-blur" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3"/></filter>
    <marker id="bn-arrow" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M0 0L8 4L0 8" fill="none" stroke="${C.slate}" stroke-width="1.2"/>
    </marker>
  </defs>
  ${backdrop(id, w, h)}
  ${corners(w, h, 20, 18)}

  <!-- isometric wireframe, faint -->
  <g fill="none" stroke="${C.cyan}" stroke-opacity="0.10" stroke-width="1">
    <path d="M985 40L1135 115L985 190L835 115Z"/>
    <path d="M835 115V285L985 360L1135 285V115"/>
    <path d="M985 190V360"/>
  </g>

  <!-- architecture stack -->
  ${node(86, 'CLIENT', 'React · Redux')}
  ${link(144, 168)}
  ${node(168, 'SERVER', 'Node.js · Express')}
  ${link(226, 250)}
  ${node(250, 'DATA', 'MongoDB · Mongoose')}

  <!-- dimension line -->
  <g stroke="${C.slate}" stroke-opacity="0.7">
    <path d="M828 86V308" marker-start="url(#bn-arrow)" marker-end="url(#bn-arrow)"/>
    <path d="M820 86H836M820 308H836"/>
  </g>
  <text x="812" y="197" transform="rotate(-90 812 197)" text-anchor="middle" font-family="${MONO}" font-size="11" letter-spacing="3" fill="${C.slate}">FULL STACK</text>

  <!-- text -->
  <text x="72" y="92" font-family="${MONO}" font-size="14" letter-spacing="3" fill="${C.cyan}">// GITHUB.COM/PRACASAP</text>
  <text x="68" y="190" font-family="${SANS}" font-size="78" font-weight="700" letter-spacing="-1.5" fill="${C.ice}">Prakash Sapkota</text>
  <path d="M72 218H168" stroke="${C.cyan}" stroke-width="3" stroke-linecap="round"/>
  <path d="M180 218H700" stroke="${C.slate}" stroke-opacity="0.35" stroke-dasharray="2 6"/>
  <text x="72" y="270" font-family="${SANS}" font-size="30" font-weight="500" fill="${C.ice}">Software Developer<tspan fill="${C.cyan}" dx="10">|</tspan><tspan fill="${C.slate}" dx="10">Full-Stack Development</tspan></text>
  <text x="72" y="328" font-family="${MONO}" font-size="22" font-weight="500" fill="${C.cyan}">Design. Develop. Build.</text>

  <text x="1166" y="378" text-anchor="end" font-family="${MONO}" font-size="11" letter-spacing="2" fill="${C.slate}" fill-opacity="0.7">DALLAS, TX</text>`;
  return svg(w, h, 'Prakash Sapkota — Software Developer | Full-Stack Development — Design. Develop. Build.', body);
}

/* ---------- Link buttons ---------- */
function button(label, icon) {
  const textW = Math.round(label.length * 8.4);
  const w = 52 + textW + 20, h = 40, id = 'b' + label.toLowerCase().replace(/\W/g, '');
  const body = `
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.midnight}"/><stop offset="1" stop-color="${C.navy}"/>
    </linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="8" fill="url(#${id})" stroke="${C.cyan}" stroke-opacity="0.45"/>
  <g transform="translate(16 10)" fill="none" stroke="${C.cyan}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icon}</g>
  <text x="46" y="25" font-family="${MONO}" font-size="13" font-weight="600" letter-spacing="1.5" fill="${C.ice}">${esc(label)}</text>`;
  return svg(w, h, label, body);
}
const ICONS = {
  linkedin: `<rect x="1" y="1" width="18" height="18" rx="3"/><path d="M6 8.5V14.5M6 5.6V5.7M9.5 14.5V8.5M9.5 11C9.5 9.5 10.5 8.5 12 8.5S14.5 9.5 14.5 11V14.5"/>`,
  email: `<rect x="1" y="3" width="18" height="14" rx="2"/><path d="M1.5 4.5L10 11L18.5 4.5"/>`,
  github: `<path d="M7 18.5C3.5 19.5 3.5 16.5 2 16M12.5 19.5V16.5C12.6 15.6 12.3 14.8 11.7 14.2C14.5 13.9 17.5 12.8 17.5 8C17.5 6.7 17 5.5 16.1 4.6C16.5 3.4 16.5 2.2 16 1C16 1 15 0.7 12.5 2.4C10.5 1.9 8.5 1.9 6.5 2.4C4 0.7 3 1 3 1C2.5 2.2 2.5 3.4 2.9 4.6C2 5.5 1.5 6.7 1.5 8C1.5 12.8 4.5 13.9 7.3 14.2C6.7 14.8 6.4 15.6 6.5 16.5V19.5"/>`,
};

/* ---------- Divider (transparent; works on light and dark) ---------- */
function divider() {
  const w = 1200, h = 24;
  const body = `
  <defs>
    <linearGradient id="dv" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1200" y2="0">
      <stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/>
      <stop offset="0.5" stop-color="${C.blue}" stop-opacity="0.9"/>
      <stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <path d="M0 12H576M624 12H1200" stroke="url(#dv)" stroke-width="1.5"/>
  <rect x="593" y="5" width="14" height="14" transform="rotate(45 600 12)" fill="none" stroke="${C.blue}" stroke-width="1.5"/>
  <circle cx="600" cy="12" r="2.5" fill="${C.cyan}"/>`;
  return svg(w, h, 'divider', body);
}

/* ---------- Footer ---------- */
function footer() {
  const w = 1200, h = 96, id = 'ft';
  const body = `
  ${defs(id, { w, h, glowX: 0.5, glowY: 0.5 })}
  ${backdrop(id, w, h)}
  ${corners(w, h, 12, 12)}
  <text x="600" y="44" text-anchor="middle" font-family="${MONO}" font-size="16" font-weight="500" fill="${C.cyan}">Design. Develop. Build.</text>
  <text x="600" y="70" text-anchor="middle" font-family="${MONO}" font-size="12" letter-spacing="2" fill="${C.slate}">PRAKASH SAPKOTA · SOFTWARE DEVELOPER · DALLAS, TX</text>`;
  return svg(w, h, 'Design. Develop. Build. — Prakash Sapkota, Software Developer, Dallas, TX', body);
}

out('banner.svg', banner());
out('divider.svg', divider());
out('footer.svg', footer());
out('link-linkedin.svg', button('LINKEDIN', ICONS.linkedin));
out('link-email.svg', button('EMAIL', ICONS.email));
out('link-github.svg', button('REPOSITORIES', ICONS.github));
