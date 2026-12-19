// Builds the tech stack icon tiles in assets/stack/.
// Icons come from Simple Icons (CC0, https://simpleicons.org), drawn in the theme's cyan.
// Usage: node scripts/build-stack.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { C, MONO, esc, svg } from './theme.mjs';

const ICONS_VERSION = '9.21.0'; // last line with csharp and visualstudiocode

export const STACK = {
  'Front end': [
    ['javascript', 'JavaScript'],
    ['react', 'React'],
    ['redux', 'Redux'],
    ['reactrouter', 'React Router'],
    ['html5', 'HTML'],
    ['css3', 'CSS'],
    ['sass', 'Sass'],
    ['bootstrap', 'Bootstrap'],
    ['tailwindcss', 'Tailwind CSS'],
  ],
  'Back end': [
    ['nodedotjs', 'Node.js'],
    ['express', 'Express'],
    ['mongodb', 'MongoDB'],
    ['mongoose', 'Mongoose'],
    ['passport', 'Passport'],
    ['jsonwebtokens', 'JWT'],
  ],
  'Also used': [
    ['react', 'React Native', 'react-native'],
    ['expo', 'Expo'],
    ['python', 'Python'],
    ['django', 'Django'],
    ['csharp', 'C#'],
    ['unity', 'Unity'],
  ],
  Tools: [
    ['git', 'Git'],
    ['github', 'GitHub'],
    ['visualstudiocode', 'VS Code'],
  ],
};

const dir = fileURLToPath(new URL('../assets/stack/', import.meta.url));
mkdirSync(dir, { recursive: true });

async function iconPath(slug) {
  const res = await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@${ICONS_VERSION}/icons/${slug}.svg`);
  if (!res.ok) throw new Error(`icon ${slug}: HTTP ${res.status}`);
  const d = (await res.text()).match(/<path d="([^"]+)"/);
  if (!d) throw new Error(`icon ${slug}: no path`);
  return d[1];
}

function tile(d, label) {
  const w = 96, h = 96;
  const body = `
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.midnight}"/><stop offset="1" stop-color="${C.navy}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.38" r="0.45">
      <stop offset="0" stop-color="${C.blue}" stop-opacity="0.35"/><stop offset="1" stop-color="${C.blue}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="12" fill="url(#g)" stroke="${C.cyan}" stroke-opacity="0.3"/>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="12" fill="url(#glow)"/>
  <g transform="translate(30 18) scale(1.5)" fill="${C.cyan}"><path d="${d}"/></g>
  <text x="${w / 2}" y="80" text-anchor="middle" font-family="${MONO}" font-size="${label.length > 10 ? 9.5 : 11}" fill="${C.ice}">${esc(label)}</text>`;
  return svg(w, h, label, body);
}

for (const items of Object.values(STACK)) {
  for (const [slug, label, file = slug] of items) {
    writeFileSync(dir + file + '.svg', tile(await iconPath(slug), label));
    console.log(`wrote assets/stack/${file}.svg`);
  }
}
