// Writes everything that is derived from frontend/data: the README and its images, the favicon,
// theme.css and the head of index.html.
// `node tools/build.mjs` writes the files, `node tools/build.mjs --check` only compares them.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { glyph } from '../frontend/js/glyphs.js';
import { scene } from '../frontend/js/scene.js';

const root = new URL('../', import.meta.url);
const data = (name) => JSON.parse(readFileSync(new URL(`frontend/data/${name}.json`, root), 'utf8'));
const profile = data('profile');
const fields = data('fields');
const text = data('interface');
const { scheme, ...colours } = profile.theme;

const FONT = `font-family="'Be Vietnam Pro','Segoe UI',system-ui,-apple-system,Helvetica,Arial,sans-serif"`;
const escape = (value) => value.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

function theme() {
  const lines = Object.entries(colours).map(([name, value]) => `  --${kebab(name)}: ${value};`);
  return `/* Written by tools/build.mjs from data/profile.json. */\n\n:root {\n  color-scheme: ${scheme};\n${lines.join('\n')}\n}\n`;
}

/** The sun on the horizon. */
function favicon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><clipPath id="c"><rect width="32" height="32" rx="7"/></clipPath><g clip-path="url(#c)"><rect width="32" height="32" fill="${colours.hero}"/><circle cx="16" cy="20" r="9" fill="${colours.mark}"/><rect y="20" width="32" height="12" fill="${colours.heroInk}"/></g></svg>\n`;
}

/** Break a sentence into lines of at most `limit` characters. */
function wrap(sentence, limit) {
  const lines = [''];
  for (const word of sentence.split(' ')) {
    if (`${lines.at(-1)} ${word}`.trim().length > limit) lines.push('');
    lines[lines.length - 1] = `${lines.at(-1)} ${word}`.trim();
  }
  return lines;
}

function card(field, index) {
  const [ground, ink] = [1, 2].includes(index % 4) ? [colours.hero, colours.heroInk] : [colours.panel, colours.panelInk];
  const name = wrap(field.name, 13).map((line, i) => `<text x="36" y="${72 + i * 46}" font-size="42" font-weight="700" letter-spacing="-1">${escape(line)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 240" role="img" aria-label="${escape(`${field.name}. ${text.level[field.level]}.`)}" ${FONT}>
<rect width="560" height="240" rx="22" fill="${ground}"/>
<g fill="${ink}" color="${ink}" style="--mark:${colours.mark}">${name}
<text x="36" y="204" font-size="22">${escape(text.level[field.level])}</text>
<g transform="translate(372 44) scale(1.26)">${glyph(field.id)}</g></g>
</svg>\n`;
}

/** The page fills itself in, but link previews and search engines only read the head. */
function page() {
  return readFileSync(new URL('frontend/index.html', root), 'utf8')
    .replace(/<title>.*<\/title>/, () => `<title>${escape(profile.name)}</title>`)
    .replace(/(<meta name="description" content=").*(">)/, (_, open, close) => `${open}${escape(`${profile.title} ${profile.lead}`)}${close}`);
}

function readme() {
  const notes = (list) => list.map((item) => `- **${item.word}.** ${item.text}`).join('\n');
  return `${[
    '<!-- Written by tools/build.mjs from frontend/data. Edit the JSON, then run "node tools/build.mjs". -->',
    `<img src="assets/hero.svg" width="100%" alt="${escape(`${profile.name}. ${profile.title}`)}">`,
    `# ${profile.title}`, profile.lead,
    `## ${text.fields}`,
    fields.map((field) => `<img src="assets/cards/${field.id}.svg" width="49%" alt="${escape(field.name)}">`).join('\n'),
    `| | | |\n| --- | --- | --- |\n${fields.map((field) => `| **${field.name}** | ${field.text} | ${field.tools.join(', ')} |`).join('\n')}`,
    `## ${text.likes}`, notes(profile.likes),
    `## ${text.loop}`, profile.loop.map((step, i) => `${i + 1}. **${step.word}**: ${step.text}`).join('\n'),
    `## ${text.strengths}`, notes(profile.strengths),
    `## ${text.habits}`, notes(profile.habits),
    `## ${text.principles}`, profile.principles.map((line) => `> ${line}`).join('\n>\n'),
    `## ${text.contact}`, profile.links.map((link) => `[${link.label}](${link.url})`).join(' &nbsp; '),
    '---', `${text.source} [How it works](public/docs/SITE.md)`,
  ].join('\n\n')}\n`;
}

const files = {
  'README.md': readme(),
  'frontend/index.html': page(),
  'frontend/css/theme.css': theme(),
  'frontend/favicon.svg': favicon(),
  'assets/hero.svg': `${scene(profile.name, colours, { corner: 28, label: escape(`${profile.name}. ${profile.title}`) })}\n`,
};
fields.forEach((field, i) => { files[`assets/cards/${field.id}.svg`] = card(field, i); });

const stale = [];
mkdirSync(new URL('assets/cards/', root), { recursive: true });
for (const [name, content] of Object.entries(files)) {
  const file = new URL(name, root);
  if (process.argv.includes('--check')) {
    let current = '';
    try { current = readFileSync(file, 'utf8'); } catch { /* reported as stale */ }
    if (current !== content) stale.push(name);
  } else {
    writeFileSync(file, content);
  }
}
if (stale.length) {
  console.error(`Out of date, run "node tools/build.mjs": ${stale.join(', ')}`);
  process.exit(1);
}
console.log(`${Object.keys(files).length} files ${process.argv.includes('--check') ? 'are up to date' : 'written'}`);
