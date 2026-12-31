// The masthead: the name stands on the horizon through one whole day. The sun drags its shadow across
// the ground, and after dark the letters light up, because the work goes on.
// Returns SVG markup and touches no DOM, so the page and tools/build.mjs draw the same picture.

import { outlines } from './lettering.js';

const DAY = 0.64; // share of the cycle between sunrise and sunset
const SECONDS = 24;
const STEPS = 20;
const round = (value) => Number(value.toFixed(2));

/** Sun position and the shadow it casts, for `t` from sunrise (0) to sunset (1). */
function light(t, reach, rise) {
  const across = -Math.cos(Math.PI * t);
  return {
    x: round(across * reach),
    y: round(-Math.sin(Math.PI * t) * rise),
    skew: round((Math.atan(-across * 1.7) * 180) / Math.PI),
    length: round(0.62 + 0.75 * across ** 2),
  };
}

const shadowOf = ({ skew, length }) => `skewX(${skew}deg) scaleY(${-length})`;
const placeOf = ({ x, y }) => `translate(${x}px,${y}px)`;

/** One keyframe rule from [percent, declarations] pairs. */
const frames = (name, stops) => `@keyframes ${name}{${stops.map(([at, css]) => `${round(at)}%{${css}}`).join('')}}`;

export function scene(name, colours, { height = 470, corner = 0, label = name } = {}) {
  const width = 1200;
  const { path, width: units } = outlines[name];
  const scale = Math.min(1072 / units, 0.34);
  const left = (width - units * scale) / 2;
  const ground = Math.round(height * 0.63);
  const reach = width / 2 + 10;
  const rise = ground - 74;
  const { hero, heroInk, mark, panel, panelInk } = colours;

  const samples = Array.from({ length: STEPS + 1 }, (_, i) => light(i / STEPS, reach, rise));
  const at = (i) => (i / STEPS) * DAY * 100;
  const noon = light(0.24, reach, rise);
  const moon = Array.from({ length: STEPS + 1 }, (_, i) => [(DAY + 0.03 + (0.3 * i) / STEPS) * 100, `transform:${placeOf(light(i / STEPS, reach, rise * 0.86))}`]);
  const dark = (DAY + 0.035) * 100;
  const css = [
    `.sky,.name,.sun,.moon,.shade,.glow{animation:${SECONDS}s linear -${SECONDS * DAY * 0.2}s infinite}`,
    '.sky{animation-name:sky}.name{animation-name:name}.sun{animation-name:sun}.moon{animation-name:moon}.shade{animation-name:shade}.glow{animation-name:glow}',
    frames('sky', [[0, `fill:${mark}`], [9, `fill:${hero}`], [DAY * 100 - 9, `fill:${hero}`], [DAY * 100, `fill:${mark}`], [dark, `fill:${panel}`], [97.5, `fill:${panel}`], [100, `fill:${mark}`]]),
    frames('name', [[0, `fill:${heroInk}`], [DAY * 100 - 1, `fill:${heroInk}`], [DAY * 100 + 2, `fill:${hero}`], [97, `fill:${hero}`], [100, `fill:${heroInk}`]]),
    frames('sun', [...samples.map((s, i) => [at(i), `fill:${i > 2 && i < STEPS - 2 ? mark : hero};transform:${placeOf(s)}`]), [DAY * 100 + 2, `fill:${hero};transform:translate(${reach}px,60px)`], [99, `fill:${hero};transform:translate(${-reach}px,60px)`], [100, `fill:${hero};transform:${placeOf(samples[0])}`]]),
    frames('moon', [[0, `transform:translate(${-reach}px,60px)`], [DAY * 100 + 2.9, `transform:translate(${-reach}px,60px)`], ...moon, [100, `transform:translate(${reach}px,60px)`]]),
    frames('shade', [...samples.map((s, i) => [at(i), `opacity:${i === 0 || i === STEPS ? 0 : 0.3};transform:${shadowOf(s)}`]), [100, `opacity:0;transform:${shadowOf(samples[0])}`]]),
    frames('glow', [[0, 'opacity:0'], [DAY * 100 + 1, 'opacity:0'], [dark, 'opacity:.26'], [95, 'opacity:.26'], [99, 'opacity:0'], [100, 'opacity:0']]),
    '@media (prefers-reduced-motion:reduce){.sky,.name,.sun,.moon,.shade,.glow{animation:none}}',
  ].join('\n');

  // The attributes below are the still picture: mid-morning, long shadow, moon under the ground.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">
<style>
${css}
</style>
<defs>
<path id="name" transform="scale(${scale.toFixed(4)})" d="${path}"/>
<clipPath id="card"><rect width="${width}" height="${height}" rx="${corner}"/></clipPath>
<clipPath id="above"><rect width="${width}" height="${ground}"/></clipPath>
<clipPath id="below"><rect y="${ground}" width="${width}" height="${height - ground}"/></clipPath>
</defs>
<g clip-path="url(#card)">
<rect class="sky" width="${width}" height="${height}" fill="${hero}"/>
<g clip-path="url(#above)"><g transform="translate(${width / 2} ${ground})">
<circle class="sun" r="46" fill="${mark}" style="transform:${placeOf(noon)}"/>
<circle class="moon" r="30" fill="${panelInk}" style="transform:translate(${-reach}px,60px)"/>
</g></g>
<rect y="${ground}" width="${width}" height="${height - ground}" fill="#000" opacity=".07"/>
<g clip-path="url(#below)"><g transform="translate(${round(left)} ${ground})">
<g class="shade" fill="${heroInk}" opacity=".3" style="transform:${shadowOf(noon)}"><use href="#name"/></g>
<g class="glow" fill="${hero}" opacity="0"><use href="#name" transform="scale(1 -1)"/></g>
</g></g>
<g class="name" fill="${heroInk}" transform="translate(${round(left)} ${ground})"><use href="#name"/></g>
</g>
</svg>`;
}
