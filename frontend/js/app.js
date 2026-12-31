import { glyph } from './glyphs.js';
import { scene } from './scene.js';
import { load } from './source.js';

const $ = (id) => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)');

function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
}

const note = ({ word, text }) => element('div', {}, element('dt', { textContent: word }), element('dd', { textContent: text }));

function fill(profile, fields, text) {
  document.title = profile.name;
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = text[node.dataset.text];
  $('title').textContent = profile.title;
  $('lead').textContent = profile.lead;

  $('field-list').append(...fields.map((field) => element('li', { className: 'field' },
    element('div', { innerHTML: `<svg viewBox="0 0 120 120" aria-hidden="true">${glyph(field.id)}</svg>` }),
    element('div', {}, element('h3', { textContent: field.name }), element('p', { className: 'level', textContent: text.level[field.level] })),
    element('div', { className: 'body' }, element('p', { textContent: field.text }), element('p', { className: 'tools', textContent: field.tools.join(', ') })))));

  $('steps').append(...profile.loop.map((step) => element('li', {},
    element('h3', { textContent: step.word }), element('p', { textContent: step.text }))));
  for (const list of ['likes', 'strengths', 'habits']) $(list).append(...profile[list].map(note));
  $('principles').append(...profile.principles.map((line) => element('li', { textContent: line })));
  $('links').append(...profile.links.map((link) => element('li', {}, element('a', { href: link.url, textContent: link.label }))));
}

/** The masthead. A phone gets a taller sky, because the name is small there. */
function masthead(profile, text) {
  const narrow = matchMedia('(max-width: 48rem)');
  const button = $('motion');
  let running = true;

  const apply = () => {
    for (const animation of $('scene').getAnimations({ subtree: true })) animation[running ? 'play' : 'pause']();
    button.textContent = running ? text.pause : text.play;
    button.hidden = still.matches;
  };
  const draw = () => {
    $('scene').innerHTML = scene(profile.name, profile.theme, { height: narrow.matches ? 760 : 470 });
    apply();
  };

  button.addEventListener('click', () => { running = !running; apply(); });
  narrow.addEventListener('change', draw);
  still.addEventListener('change', apply);
  draw();
}

try {
  const { profile, fields, text } = await load();
  fill(profile, fields, text);
  masthead(profile, text);
  // The sections were empty when the browser first looked for the address in the link.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
} catch (error) {
  console.error(error);
  $('failed').textContent = 'The content did not load. Reload the page to try again.';
  $('failed').hidden = false;
}
