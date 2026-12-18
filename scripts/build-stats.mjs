// Builds assets/stats.svg, assets/languages.svg and assets/activity.svg from the GitHub GraphQL API.
// Usage: GITHUB_TOKEN=... node scripts/build-stats.mjs [login]
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { C, SANS, MONO, esc, defs, backdrop, svg } from './theme.mjs';

const LOGIN = process.argv[2] || 'Pracasap';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!TOKEN) {
  console.error('GITHUB_TOKEN is required');
  process.exit(1);
}

// Generated/vendor languages that don't reflect hand-written code (e.g. Unity shader packages).
const EXCLUDE = new Set(['ShaderLab', 'HLSL', 'Pug', 'Jade', 'Procfile']);
const RAMP = ['#38BDF8', '#2563EB', '#7DD3FC', '#1D4ED8', '#94A3B8', '#475569'];

async function gql(query, variables = {}) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-stats' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors || json));
  return json.data;
}

const base = await gql(
  `query($login: String!) {
    user(login: $login) {
      createdAt
      contributionsCollection { contributionYears }
      repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100) {
        totalCount
        nodes { languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name } } } }
      }
    }
  }`,
  { login: LOGIN }
);
const user = base.user;

const now = new Date();
const years = [...user.contributionsCollection.contributionYears].sort((a, b) => a - b);
const perYear = [];
for (const y of years) {
  const to = y === now.getUTCFullYear() ? now.toISOString() : `${y}-12-31T23:59:59Z`;
  const d = await gql(
    `query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) { contributionsCollection(from: $from, to: $to) { contributionCalendar { totalContributions } } }
    }`,
    { login: LOGIN, from: `${y}-01-01T00:00:00Z`, to }
  );
  perYear.push({ year: y, count: d.user.contributionsCollection.contributionCalendar.totalContributions });
}
const total = perYear.reduce((s, p) => s + p.count, 0);

const langTotals = {};
for (const r of user.repositories.nodes)
  for (const e of r.languages.edges)
    if (!EXCLUDE.has(e.node.name)) langTotals[e.node.name] = (langTotals[e.node.name] || 0) + e.size;
const langSum = Object.values(langTotals).reduce((a, b) => a + b, 0) || 1;
let langs = Object.entries(langTotals).sort((a, b) => b[1] - a[1]);
if (langs.length > 6) {
  const rest = langs.slice(5).reduce((s, [, v]) => s + v, 0);
  langs = [...langs.slice(0, 5), ['Other', rest]];
}
langs = langs.map(([name, size]) => ({ name, pct: (size / langSum) * 100 }));

const updated = now.toISOString().slice(0, 10);
const write = (name, content) => {
  writeFileSync(fileURLToPath(new URL(`../assets/${name}`, import.meta.url)), content);
  console.log('wrote assets/' + name);
};
const kicker = (t, x = 32) =>
  `<text x="${x}" y="44" font-family="${MONO}" font-size="12" letter-spacing="2.5" fill="${C.cyan}">${esc(t)}</text>`;

/* ---------- Overview ---------- */
{
  const w = 600, h = 236, id = 'st';
  const metrics = [
    [String(user.repositories.totalCount), 'PUBLIC REPOS'],
    [total.toLocaleString('en-US'), 'CONTRIBUTIONS'],
    [user.createdAt.slice(0, 4), 'ON GITHUB SINCE'],
  ];
  const peak = perYear.reduce((a, b) => (b.count > a.count ? b : a), perYear[0] || { year: '-', count: 0 });
  const body = `
  ${defs(id, { w, h, glowX: 0, glowY: 0 })}
  ${backdrop(id, w, h)}
  ${kicker('GITHUB · OVERVIEW')}
  ${metrics
    .map(
      ([v, l], i) => `
  <g transform="translate(${32 + i * 184} 72)">
    ${i ? `<path d="M-16 4V96" stroke="${C.cyan}" stroke-opacity="0.18"/>` : ''}
    <text x="0" y="48" font-family="${SANS}" font-size="40" font-weight="700" fill="${C.ice}">${esc(v)}</text>
    <path d="M0 64H28" stroke="${C.cyan}" stroke-width="2" stroke-linecap="round"/>
    <text x="0" y="88" font-family="${MONO}" font-size="11" letter-spacing="1.8" fill="${C.slate}">${esc(l)}</text>
  </g>`
    )
    .join('')}
  <path d="M32 186H568" stroke="${C.cyan}" stroke-opacity="0.15"/>
  <text x="32" y="210" font-family="${MONO}" font-size="11" fill="${C.slate}">Most active year: <tspan fill="${C.ice}">${peak.year}</tspan> (${peak.count} contributions)</text>
  <text x="568" y="210" text-anchor="end" font-family="${MONO}" font-size="11" fill="${C.slate}" fill-opacity="0.75">updated ${updated}</text>`;
  write('stats.svg', svg(w, h, `GitHub overview: ${metrics.map((m) => `${m[0]} ${m[1].toLowerCase()}`).join(', ')}`, body));
}

/* ---------- Languages ---------- */
{
  const w = 600, h = 236, id = 'lg';
  let x = 32;
  const barW = 536;
  const segs = langs
    .map((l, i) => {
      const sw = Math.max((l.pct / 100) * barW, 2);
      const r = `<rect x="${x.toFixed(1)}" y="72" width="${sw.toFixed(1)}" height="12" fill="${RAMP[i]}"/>`;
      x += sw;
      return r;
    })
    .join('');
  const legend = langs
    .map((l, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const lx = 32 + col * 276, ly = 124 + row * 30;
      return `
  <rect x="${lx}" y="${ly - 10}" width="10" height="10" rx="2" fill="${RAMP[i]}"/>
  <text x="${lx + 20}" y="${ly}" font-family="${SANS}" font-size="15" fill="${C.ice}">${esc(l.name)}</text>
  <text x="${lx + 236}" y="${ly}" text-anchor="end" font-family="${MONO}" font-size="13" fill="${C.slate}">${l.pct.toFixed(1)}%</text>`;
    })
    .join('');
  const body = `
  ${defs(id, { w, h, glowX: 1, glowY: 0 })}
  ${backdrop(id, w, h)}
  ${kicker('LANGUAGES · BY CODE SIZE')}
  <defs><clipPath id="lg-bar"><rect x="32" y="72" width="${barW}" height="12" rx="6"/></clipPath></defs>
  <g clip-path="url(#lg-bar)">${segs}</g>
  ${legend}
  <path d="M32 186H568" stroke="${C.cyan}" stroke-opacity="0.15"/>
  <text x="32" y="210" font-family="${MONO}" font-size="11" fill="${C.slate}">Across ${user.repositories.totalCount} original public repositories</text>
  <text x="568" y="210" text-anchor="end" font-family="${MONO}" font-size="11" fill="${C.slate}" fill-opacity="0.75">excl. Unity shaders</text>`;
  write('languages.svg', svg(w, h, `Languages: ${langs.map((l) => `${l.name} ${l.pct.toFixed(1)}%`).join(', ')}`, body));
}

/* ---------- Contributions by year ---------- */
{
  const w = 1200, h = 280, id = 'ac';
  const top = 76, bottom = 222, left = 48, right = 1152;
  const max = Math.max(...perYear.map((p) => p.count), 1);
  const slot = (right - left) / Math.max(perYear.length, 1);
  const bw = Math.min(64, slot * 0.5);
  const grid = [0.25, 0.5, 0.75, 1]
    .map((f) => `<path d="M${left} ${bottom - f * (bottom - top)}H${right}" stroke="${C.cyan}" stroke-opacity="0.08" stroke-dasharray="2 6"/>`)
    .join('');
  const bars = perYear
    .map((p, i) => {
      const cx = left + slot * (i + 0.5);
      const bh = p.count ? Math.max((p.count / max) * (bottom - top), 3) : 0;
      const y = bottom - bh;
      return `
  <g>
    ${bh ? `<rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${bh}" rx="3" fill="url(#ac-bar)"/>
    <path d="M${cx - bw / 2 + 2} ${y}H${cx + bw / 2 - 2}" stroke="${C.cyan}" stroke-width="2"/>` : ''}
    <text x="${cx}" y="${y - 10}" text-anchor="middle" font-family="${MONO}" font-size="12" fill="${p.count ? C.ice : C.slate}">${p.count}</text>
    <text x="${cx}" y="${bottom + 24}" text-anchor="middle" font-family="${MONO}" font-size="12" fill="${C.slate}">${p.year}</text>
  </g>`;
    })
    .join('');
  const body = `
  ${defs(id, { w, h, glowX: 0.3, glowY: 0.1 })}
  <defs>
    <linearGradient id="ac-bar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.blue}" stop-opacity="0.95"/>
      <stop offset="1" stop-color="${C.blue}" stop-opacity="0.25"/>
    </linearGradient>
  </defs>
  ${backdrop(id, w, h)}
  ${kicker('CONTRIBUTIONS · BY YEAR')}
  <text x="1168" y="44" text-anchor="end" font-family="${MONO}" font-size="11" fill="${C.slate}" fill-opacity="0.75">${total.toLocaleString('en-US')} total · updated ${updated}</text>
  ${grid}
  <path d="M${left} ${bottom}H${right}" stroke="${C.cyan}" stroke-opacity="0.35"/>
  ${bars}`;
  write('activity.svg', svg(w, h, `Contributions by year: ${perYear.map((p) => `${p.year}: ${p.count}`).join(', ')}`, body));
}
