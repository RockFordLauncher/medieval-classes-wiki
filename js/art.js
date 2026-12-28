/* Рисунки атласа: штриховки разреза, постройки, механизмы. Всё собирается в SVG на месте */
export const INK = '#141c22';
export const rnd = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
/* Условные знаки материалов, как на строительном чертеже */
export const defs = `<defs>
<pattern id="p-soil" width="26" height="18" patternUnits="userSpaceOnUse"><path d="M2 5h7M15 13h8M19 3h3M5 15h2" stroke="#26331f" stroke-width="2"/></pattern>
<pattern id="p-clay" width="22" height="12" patternUnits="userSpaceOnUse"><path d="M0 3h13M11 9h11" stroke="#7a2f1f" stroke-width="1.6"/></pattern>
<pattern id="p-stone" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 8h34M0 25h12M20 25h14" stroke="#53626a" stroke-width="1.8"/></pattern>
<pattern id="p-deep" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 6h26M0 13h26" stroke="#141f26" stroke-width="2"/></pattern>
<pattern id="p-core" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 10l5-6 5 6 5-6 5 6" fill="none" stroke="#5a1d14" stroke-width="2"/></pattern>
<pattern id="p-wall" width="44" height="28" patternUnits="userSpaceOnUse"><path d="M0 0h44M0 14h44M10 0v14M32 14v14" stroke="#8f9b9c" stroke-width="1.5" fill="none"/></pattern>
<pattern id="p-tile" width="14" height="12" patternUnits="userSpaceOnUse"><path d="M0 0v7l7 4 7-4V0" fill="none" stroke="#7d1f0e" stroke-width="1.6"/></pattern>
<pattern id="p-cop" width="16" height="40" patternUnits="userSpaceOnUse"><path d="M8 0v40" stroke="#1d5c55" stroke-width="1.8"/></pattern>
<pattern id="p-wood" width="40" height="14" patternUnits="userSpaceOnUse"><path d="M0 4h26M30 11h10M0 11h14" stroke="#4b3420" stroke-width="1.6"/></pattern>
<pattern id="p-water" width="28" height="12" patternUnits="userSpaceOnUse"><path d="M0 4q7-5 14 0t14 0" fill="none" stroke="#cfe4e6" stroke-width="1.8"/></pattern></defs>`;
const s = `stroke="${INK}" stroke-width="3" stroke-linejoin="bevel"`;
/* Ступенчатая граница слоя */
export function step(w, y, a, seed, x0 = -10) { const r = rnd(seed); let x = x0, h = y, d = `${x} ${y}`; while (x < w + 10) { x += 26 + r() * 70; d += ` ${x | 0} ${h | 0}`; h = y + (r() - .5) * 2 * a; d += ` ${x | 0} ${h | 0}` } return d }
const line = (w, y, a, seed) => step(w, y, a, seed).split(' ').reduce((d, v, i) => d + (i % 2 ? ' ' : i ? 'L' : '') + v, '');
export const layer = (w, y0, y1, a, seed, fill, pat) => { const t = line(w, y0, a, seed), d = `M${t}L${w + 90} ${y1}L-10 ${y1}Z`; return `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#${pat})"/><path d="M${t}" fill="none" ${s}/>` };
export const img = (id, x, y, z) => `<image href="img/${id}.webp" x="${x}" y="${y}" width="${z}" height="${z}"/>`;
export function house(x, y, w, h, o = {}) { // щипцовый дом: стена, фахверк, кровля
  const { wall = '#eceee8', roof = '#c43c1f', rp = 'p-tile', rh = w * .62, sign, door = 1, over = 12, win = 2, step: st } = o, r = [];
  r.push(`<path d="M${x} ${y}V${y - h}H${x + w}V${y}Z" fill="${wall}" ${s}/>`);
  if (st) { let d = `M${x - 4} ${y - h}`; const n = 5, dx = (w / 2 + 4) / n, dy = rh / n; for (let i = 0; i < n; i++)d += `v${-dy}h${dx}`; for (let i = 0; i < n; i++)d += `h${dx}v${dy}`; r.push(`<path d="${d}Z" fill="${roof}" ${s}/>`) }
  else { const d = `M${x - over} ${y - h}L${x + w / 2} ${y - h - rh}L${x + w + over} ${y - h}Z`; r.push(`<path d="${d}" fill="${roof}"/><path d="${d}" fill="url(#${rp})"/><path d="${d}" fill="none" ${s}/>`) }
  r.push(`<path d="M${x} ${y - h * .52}H${x + w}M${x + w * .5} ${y - h}V${y - h * .52}M${x} ${y - h * .52}L${x + w * .26} ${y - h}M${x + w} ${y - h * .52}L${x + w * .74} ${y - h}" stroke="#3b2b1e" stroke-width="4" fill="none"/>`);
  for (let i = 0; i < win; i++)r.push(`<path d="M${x + w * (i ? .62 : .16)} ${y - h * .9}h${w * .2}v${h * .24}h${-w * .2}z" fill="#f1b63c" ${s}/>`);
  if (door) r.push(`<path d="M${x + w * .12} ${y}v${-h * .4}l${w * .05} ${-h * .05}h${w * .18}l${w * .05} ${h * .05}V${y}z" fill="#5a3d26" ${s}/>`);
  if (sign) r.push(`<path d="M${x + w * .56} ${y - h * .5}h${w * .36}" stroke="${INK}" stroke-width="4"/>` + img(sign, x + w * .52, y - h * .5, w * .42));
  return `<g>${r.join('')}</g>`;
}
export const sails = (x, y, r, n = 4, cls = 'spin') => `<g class="${cls}" style="transform-origin:${x}px ${y}px">${Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n + 20} ${x} ${y})"><path d="M${x} ${y}V${y - r}" stroke="#3b2b1e" stroke-width="5"/><path d="M${x} ${y - r * .24}h${r * .26}v${-r * .74}h${-r * .26}z" fill="#f2f3ed" ${s}/><path d="M${x} ${y - r * .48}h${r * .26}M${x} ${y - r * .73}h${r * .26}" stroke="${INK}" stroke-width="2"/></g>`).join('')}<circle cx="${x}" cy="${y}" r="8" fill="#e0a92e" ${s}/></g>`;
export const wheel = (x, y, r, cls = 'spin') => `<g class="${cls}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r * .84}" fill="none" stroke="${INK}" stroke-width="${r * .17 + 5}"/><circle cx="${x}" cy="${y}" r="${r * .84}" fill="none" stroke="#8a5f36" stroke-width="${r * .17}"/>${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} ${x} ${y})" d="M${x - 3} ${y - r * .72}v${-r * .34}h6v${r * .34}z" fill="#6d4826" stroke="${INK}" stroke-width="2"/>`).join('')}${[0, 45, 90, 135].map(a => `<path transform="rotate(${a} ${x} ${y})" d="M${x} ${y - r * .78}V${y + r * .78}" stroke="#4b3420" stroke-width="6"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r * .14}" fill="#e0a92e" ${s}/></g>`;
export const gear = (x, y, r, n = 12, fill = '#c98f3a', cls = 'spin') => { let d = ''; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * Math.PI * 2 - Math.PI / n / 4, q = i % 4 < 2 ? r : r * .82; d += `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}` } return `<g class="${cls}" style="transform-origin:${x}px ${y}px"><path d="${d}Z" fill="${fill}" ${s}/><circle cx="${x}" cy="${y}" r="${r * .3}" fill="#7a5322" ${s}/><path d="M${x} ${y - r * .72}V${y - r * .36}M${x} ${y + r * .72}V${y + r * .36}" stroke="${INK}" stroke-width="3"/></g>` };
export const bob = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14 0h28l12 28L0 92-26 28z" fill="#d8401f" ${s}/><path d="M0 0L-26 28 0 92z" fill="#a62c10"/><path d="M-14 0h28l3 8h-34z" fill="#e0a92e" ${s}/></g>`;
/* Комната в разрезе: крепь и темнота внутри */
export const room = (x, y, w, h, inner = '', o = {}) => `<path d="M${x} ${y}h${w}v${h}h${-w}z" fill="${o.fill || '#1d272c'}" ${s}/>${o.bare ? '' : `<path d="M${x + 7} ${y}v${h}M${x + w - 7} ${y}v${h}" stroke="#7b5732" stroke-width="12"/><path d="M${x} ${y + 7}h${w}" stroke="#94693b" stroke-width="14"/><path d="M${x} ${y + 15}h${w}M${x + 14} ${y + 15}v${h - 15}M${x + w - 14} ${y + 15}v${h - 15}" stroke="${INK}" stroke-width="2.5"/>`}${inner}<path d="M${x} ${y + h}h${w}" stroke="${INK}" stroke-width="5"/>`;
/* Фасады пятнадцати цехов */
const FC = { smith: [150, 132, { wall: '#c9ced0', roof: '#2f3b42', rp: 'p-cop', win: 1 }], merchant: [170, 190, { wall: '#f1d9a0', step: 1, roof: '#d0892a' }], warrior: [140, 170, { wall: '#b9c1c3', step: 1, roof: '#6d7a80' }], farmer: [190, 104, { wall: '#efe9d2', roof: '#d3aa35', rp: 'p-soil', rh: 112 }], medic: [130, 150, { wall: '#f3f5f0', roof: '#2c776d', rp: 'p-cop' }], hunter: [140, 100, { wall: '#93704a', roof: '#4a6b3c', rp: 'p-soil', rh: 120 }], lumberjack: [170, 112, { wall: '#a87b48', roof: '#6b4a2b', rp: 'p-wood', rh: 78 }], clockmaker: [116, 226, { wall: '#e4e7e2', roof: '#2c776d', rp: 'p-cop', rh: 120 }], alchemist: [128, 176, { wall: '#d9cfe0', roof: '#5a3f7a', rp: 'p-tile', rh: 110 }], engineer: [160, 126, { wall: '#d3c5ae', roof: '#8c5f34', rp: 'p-wood', rh: 66 }], potter: [140, 118, { wall: '#e0a184', roof: '#a53c22', rh: 74 }], glassblower: [130, 146, { wall: '#d2e6e3', roof: '#3a6f91', rp: 'p-cop', rh: 86 }], mason: [160, 140, { wall: '#cdd3d2', step: 1, roof: '#9da8a8' }], angler: [150, 96, { wall: '#7fa3ab', roof: '#35586a', rp: 'p-water', rh: 92 }], wizard: [112, 204, { wall: '#c7cde6', roof: '#2b356b', rp: 'p-cop', rh: 140 }] };
export function facade(c, icon) {
  const [w, h, o] = FC[c], W = w + 54, rh = o.rh || w * .62, H = 330, x = 20, y = H - 4; let ex = '';
  if (c === 'smith') ex = `<path d="M${x + w - 34} ${y - h - 4}v-92h26v92" fill="#8d999c" ${s}/><g class="smoke"><path d="M${x + w - 24} ${y - h - 112}h18v12h-18zM${x + w - 14} ${y - h - 140}h22v14h-22z" fill="#6d7a80"/></g>`;
  if (c === 'clockmaker') ex = `<circle cx="${x + w / 2}" cy="${y - h - 34}" r="25" fill="#f2f3ed" ${s}/><path class="hand" style="transform-origin:${x + w / 2}px ${y - h - 34}px" d="M${x + w / 2} ${y - h - 34}v-18" stroke="#d8401f" stroke-width="4"/><path d="M${x + w / 2} ${y - h - 34}h11" stroke="${INK}" stroke-width="4"/>`;
  if (c === 'wizard') ex = `<path d="M${x + w / 2} ${y - h - rh - 34}l6 13 13 6-13 6-6 13-6-13-13-6 13-6z" fill="#f1c644" ${s}/>`;
  if (c === 'farmer') ex = `<path d="M${x + w - 6} ${y}v-46h30v46z" fill="#d3aa35" ${s}/><path d="M${x + w - 6} ${y - 28}h30" stroke="#a53c22" stroke-width="5"/>`;
  if (c === 'warrior') ex = `<path class="flag" d="M${x + w / 2} ${y - h - w * .62}v-52h44l-10 12 10 12h-44" fill="#d8401f" ${s}/>`;
  if (c === 'potter' || c === 'glassblower') ex = `<path d="M${x + w - 12} ${y}v-52l10-16h14l10 16v52z" fill="#a53c22" ${s}/><path d="M${x + w - 2} ${y}v-22h14v22z" fill="#f1b63c" ${s}/>`;
  if (c === 'lumberjack') ex = `<g fill="#b98a52" ${s}><circle cx="${x + w + 2}" cy="${y - 13}" r="13"/><circle cx="${x + w - 24}" cy="${y - 13}" r="13"/><circle cx="${x + w - 11}" cy="${y - 36}" r="13"/></g>`;
  if (c === 'angler') ex = `<path d="M0 ${y - 8}h${W}v12H0z" fill="#35586a"/><path d="M0 ${y - 8}h${W}v12H0z" fill="url(#p-water)"/>`;
  if (c === 'alchemist') ex = `<path d="M${x + 14} ${y - h - 20}v-66l-7-11h26l-7 11v52" fill="#d08a4a" ${s}/>`;
  return `<svg viewBox="0 0 ${W} ${H}" style="--w:${W}" aria-hidden="true">${house(x, y, w, h, { ...o, sign: icon })}${ex}</svg>`;
}
