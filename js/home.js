import { $, load, DB, chip, mem, num, calm, it } from './lib.js';
import { defs, layer, house, sails, wheel, bob, room, img, rnd, INK } from './art.js';
const s = `stroke="${INK}" stroke-width="3" stroke-linejoin="bevel"`;
/* Две раскладки одного разреза: широкая и узкая. Координаты в единицах рисунка */
const WIDE = { W: 1240, H: 1600, g: 600, clay: 735, st: 850, dp: 1060, core: 1370, cord: 640, tower: [400, 170], fs: 33, sm: 17 };
const TALL = { W: 640, H: 2330, g: 760, clay: 1150, st: 1330, dp: 1660, core: 2010, cord: 118, tower: [44, 150], fs: 46, sm: 24 };
function label(L, h, t, x, y, to, dark, sub, anchor = 'start') { // надпись с отметкой высоты и выноской
  const c = dark ? '#f2f3ed' : INK, dx = anchor === 'end' ? -1 : 1;
  return `<g class="lb" fill="${c}"><text x="${x + 30 * dx}" y="${y}" font-size="${L.fs}" text-anchor="${anchor}">${t}</text><path d="M${x - 1} ${y - L.fs * .62}h${22 * dx}l${-11 * dx} 14z" fill="#d8401f"/><text class="s" x="${x + 30 * dx}" y="${y + L.sm + 5}" font-size="${L.sm}" text-anchor="${anchor}">${h}${sub ? ' · ' + sub : ''}</text>${to ? `<path d="M${to}" fill="none" stroke="${c}" stroke-width="2"/>` : ''}</g>`;
}
const zone = (h, t, inner) => `<a class="zone" href="#/${h}" aria-label="${t}">${inner}</a>`;
const ores = (L, y0, y1, n, seed, cols) => { const r = rnd(seed); let o = ''; for (let i = 0; i < n; i++) { const x = r() * L.W, y = y0 + r() * (y1 - y0), c = cols[r() * cols.length | 0]; for (let k = 0; k < 4 + r() * 4; k++)o += `<path d="M${(x + r() * 44) | 0} ${(y + r() * 32) | 0}h${7 + r() * 9 | 0}v${6 + r() * 7 | 0}h-${7 + r() * 9 | 0}z" fill="${c}"/>` } return o };
function scene(L, wide) {
  const { W, H, g } = L, [tx, tw] = L.tower, r = rnd(7); let o = defs;
  /* небо ступенями, звёзды */
  o += `<path d="M0 0h${W}v${H}H0z" fill="#1b2140"/>`;
  [['#2b3863', .3], ['#50688c', .52], ['#93aeb9', .72], ['#ccd9d4', .88]].forEach(([c, k], i) => o += `<path d="M-10 ${H}V${layerTop(W, g * k, 20 + i * 5, 31 + i)}L${W + 10} ${H}z" fill="${c}"/>`);
  for (let i = 0; i < (wide ? 70 : 60); i++) { const z = r() > .85 ? 4 : 2; o += `<path class="${r() > .7 ? 'tw' : ''}" d="M${r() * W | 0} ${r() * g * .34 | 0}h${z}v${z}h-${z}z" fill="#e9ece6"/>` }
  const mx = wide ? 1010 : 520, my = wide ? 116 : 110; o += `<path d="M${mx} ${my - 46}h34v12h12v12h12v44h-12v12h-12v12h-34v-12h22v-12h12v-44h-12v-12h-22z" fill="#f1c644"/>`;
  /* дальние холмы */
  o += `<path d="M-10 ${g}V${layerTop(W, g - 92, 26, 91)}L${W + 10} ${g}z" fill="#6f9080"/><path d="M-10 ${g}V${layerTop(W, g - 44, 16, 55)}L${W + 10} ${g}z" fill="#4f7560"/>`;
  /* толща */
  o += layer(W, g + 4, H, 7, 3, '#6f8256', 'p-soil') + layer(W, L.clay, H, 16, 4, '#b9583c', 'p-clay') + layer(W, L.st, H, 18, 5, '#8c9a9f', 'p-stone') + ores(L, L.st + 20, L.dp - 20, wide ? 17 : 13, 12, ['#d87f55', '#cfd6dc', '#e6b98f', '#22282c']) + layer(W, L.dp, H, 20, 6, '#33434c', 'p-deep') + ores(L, L.dp + 20, L.core - 20, wide ? 14 : 10, 21, ['#4fd0bc', '#f4c93a', '#8f7bd0']) + layer(W, L.core, H, 22, 8, '#2a0f10', 'p-core');
  const G = {};
  /* башня: чары и ступени */
  const top = wide ? 190 : 250, tc = tx + tw / 2; const wall = `<path d="M${tx} ${g + 6}V${top}h${tw}v${g + 6 - top}z" fill="#dfe3df"/><path d="M${tx} ${g + 6}V${top}h${tw}v${g + 6 - top}z" fill="url(#p-wall)"/><path d="M${tx} ${g + 6}V${top}h${tw}v${g + 6 - top}" fill="none" ${s}/>`;
  o += zone('spells', 'Чары, отметка плюс 24', `<path d="M${tx - 14} ${top}h${tw + 28}v-16h${-tw - 28}z" fill="#8f9b9c" ${s}/><path d="M${tx + 4} ${top - 16}v-26l22-34 34-18h${tw - 120}l34 18 22 34v26z" fill="#2f8074" ${s}/><path d="M${tx + 4} ${top - 16}v-26l22-34 34-18h${tw - 120}l34 18 22 34v26z" fill="url(#p-cop)"/><path d="M${tc - 12} ${top - 16}v-78h24v78z" fill="#1b2140" ${s}/><path d="M${tc - 8} ${top - 40}l70-72 14 14-70 72z" fill="#e0a92e" ${s}/>` + (wide ? label(L, '+24', 'Чары', tx - 34, top - 44, `${tx - 30} ${top - 52}h26`, 1, '42 плетения', 'end') : label(L, '+24', 'Чары', tx + tw + 40, top - 44, 0, 1, '42 плетения')));
  o += zone('growth', 'Ступени, отметка плюс 18', wall + (() => { let q = ''; const n = wide ? 5 : 5, h = (g - top - 70) / n; for (let i = 0; i < n; i++) { const y = g - 10 - i * h, a = i % 2; q += `<path d="M${tx + 14} ${y}h${tw - 28}" stroke="#7b5732" stroke-width="8"/><path d="M${a ? tx + 26 : tx + tw - 26} ${y}L${a ? tx + tw - 40 : tx + 40} ${y - h}" stroke="#4b3420" stroke-width="5"/><text x="${a ? tx + tw - 22 : tx + 22}" y="${y - 14}" font-size="30" text-anchor="middle" fill="#c43c1f">${['I', 'II', 'III', 'IV', 'V'][i]}</text>` } return q })() + (wide ? label(L, '+18', 'Ступени', tx - 34, top + 74, `${tx - 30} ${top + 66}h28`, 1, 'пути развития', 'end') : label(L, '+18', 'Ступени', tx + tw + 40, top + 80, 0, 1, 'пути развития')));
  /* кран с отвесом */
  const cy = top + 14, cx = L.cord; if (wide) o += `<path d="M${tx + tw} ${cy + 74}L${cx - 8} ${cy + 6}M${tx + tw} ${cy}H${cx + 22}" stroke="${INK}" stroke-width="15"/><path d="M${tx + tw} ${cy + 74}L${cx - 8} ${cy + 6}M${tx + tw} ${cy}H${cx + 22}" stroke="#94693b" stroke-width="9"/>`;
  /* город */
  if (wide) G.town = zone('crafts', 'Ремёсла, отметка плюс 12', house(26, g + 6, 104, 132, { wall: '#f1d9a0', roof: '#c43c1f', sign: 'trade_crate' }) + house(270, g + 6, 100, 108, { wall: '#d9cfe0', roof: '#5a3f7a', sign: 'vitriol' }) + house(142, g + 6, 118, 166, { wall: '#eceee8', roof: '#2c776d', rp: 'p-cop', sign: 'clock_movement' }) + label(L, '+12', 'Ремёсла', 30, g - 292, 0, 1, 'пятнадцать цехов'));
  else G.town = zone('crafts', 'Ремёсла, отметка плюс 12', house(250, g + 6, 112, 120, { wall: '#f1d9a0', roof: '#c43c1f', sign: 'trade_crate' }) + house(500, g + 6, 112, 112, { wall: '#d9cfe0', roof: '#5a3f7a', sign: 'vitriol' }) + house(374, g + 6, 116, 164, { wall: '#eceee8', roof: '#2c776d', rp: 'p-cop', sign: 'clock_movement' }) + label(L, '+12', 'Ремёсла', 234, g - 300, 0, 0, 'пятнадцать цехов'));
  o += G.town;
  /* мастерская */
  const shop = (x, y, w, h) => zone('recipes', 'Рецепты, отметка плюс 4', (wide ? `<path d="M${x - 14} ${y}L${x + w / 2} ${y - 92}L${x + w + 14} ${y}Z" fill="#2f3b42" ${s}/><path d="M${x - 14} ${y}L${x + w / 2} ${y - 92}L${x + w + 14} ${y}Z" fill="url(#p-cop)"/><path d="M${x + 32} ${y - 22}v-88h28v66" fill="#9c5445" ${s}/>` : '') + room(x, y, w, h, img('block_forge_hearth', x + 14, y + h - 98, 94) + img('block_bellows', x + 96, y + h - 78, 70) + img('block_stone_anvil', x + 160, y + h - 68, 64) + (w > 260 ? img('smith_hammer', x + 226, y + h - 62, 54) : ''), { fill: '#3a2b22' }));
  if (wide) o += shop(712, g - 142, 246, 148) + zone('recipes', 'Рецепты', label(L, '+4', 'Рецепты', 716, g - 262, `${800} ${g - 238}v26`, 0, `${num(DB.cnt.recipes)} способов`));
  /* река, колесо, мельница */
  if (wide) {
    o += `<path d="M984 ${g - 8}h130v74h-130z" fill="#35708a" ${s}/><path d="M984 ${g - 8}h130v74h-130z" fill="url(#p-water)"/>`;
    o += zone('works', 'Механизмы, отметка плюс 3', `<path d="M1122 ${g + 4}l14-150h62l14 150z" fill="#eceee8" ${s}/><path d="M1132 ${g - 146}l35-46 35 46z" fill="#c43c1f" ${s}/><path d="M1156 ${g + 4}v-44h24v44z" fill="#5a3d26" ${s}/>` + sails(1167, g - 152, 104) + `<path d="M1048 ${g - 12}h82" stroke="${INK}" stroke-width="13"/><path d="M1048 ${g - 12}h82" stroke="#94693b" stroke-width="7"/>` + wheel(1048, g - 12, 58) + label(L, '+3', 'Механизмы', 992, g - 296, `1044 ${g - 270}v170`, 0, 'вода и ветер'));
  }
  /* помещения под землёй */
  const shelf = (x, y, w, ids, z) => `<path d="M${x} ${y}h${w}" stroke="#94693b" stroke-width="8"/>` + ids.map((k, i) => img(k, x + 6 + i * (w - 12) / ids.length, y - z - 2, z)).join('');
  if (wide) {
    o += zone('blocks', 'Блоки, отметка минус 3', room(92, 662, 380, 128, img('block_barrel', 112, 700, 88) + img('block_order_board', 198, 690, 98) + img('block_climbing_kiln', 290, 690, 98) + img('block_loom_frame', 380, 700, 86)) + label(L, '−3', 'Блоки', 96, 834, 0, 1, 'станки и постройки'));
    o += zone('items', 'Предметы, отметка минус 6', room(760, 686, 384, 150, shelf(784, 754, 338, ['copper_ingot', 'steel_sword', 'aqua_vitae', 'meat_pie', 'temporal_gear', 'lens' in DB.by ? 'lens' : 'ground_lens'], 46) + shelf(784, 830, 338, ['mold_pickaxe', 'bronze_axe', 'cheese_wheel', 'tower_shield', 'clock_movement', 'coin_gold'], 50)) + label(L, '−6', 'Предметы', 764, 882, 0, 0, `${num(DB.cnt.items)} вещей`));
    o += zone('resources', 'Сырьё, отметка минус 12', room(70, 934, 486, 112, img('block_support_beam', 92, 946, 96) + img('block_deposit_node', 196, 950, 96) + img('ore_rich', 306, 984, 56) + img('sulfur_lump', 366, 988, 52) + img('block_support_beam', 440, 946, 96), { fill: '#222c31' }) + label(L, '−12', 'Сырьё', 74, 1100, 0, 1, 'где искать и как взять'));
    o += zone('creatures', 'Существа, отметка минус 24', cave(716, 1080, 470, 210) + img('mob_shiver', 742, 1150, 124) + img('mob_drifter', 850, 1112, 160) + img('mob_rust_bell', 1010, 1122, 150) + label(L, '−24', 'Существа', 750, 1338, 0, 1, 'кто живёт в темноте'));
  } else {
    const y = [812, 996, 1210, 1406, 1732];
    o += shop(236, y[0], 372, 142) + zone('recipes', 'Рецепты', label(L, '+4', 'Рецепты', 240, y[0] + 178, 0, 1, `${num(DB.cnt.recipes)} способов`));
    o += zone('works', 'Механизмы', room(236, y[1] + 34, 372, 132, wheel(320, y[1] + 104, 50) + `<path d="M320 ${y[1] + 104}h170" stroke="${INK}" stroke-width="13"/><path d="M320 ${y[1] + 104}h170" stroke="#94693b" stroke-width="7"/>` + img('block_quern', 480, y[1] + 66, 98)) + label(L, '+3', 'Механизмы', 240, y[1] + 202, 0, 1, 'вода и ветер'));
    o += zone('blocks', 'Блоки', room(236, y[2] + 40, 372, 120, img('block_barrel', 256, y[2] + 70, 88) + img('block_order_board', 366, y[2] + 60, 98) + img('block_loom_frame', 484, y[2] + 68, 90)) + label(L, '−3', 'Блоки', 240, y[2] + 196, 0, 0, 'станки и постройки'));
    o += zone('items', 'Предметы', room(236, y[3] + 40, 372, 100, shelf(256, y[3] + 134, 332, ['copper_ingot', 'steel_sword', 'aqua_vitae', 'cheese_wheel', 'temporal_gear'], 56)) + label(L, '−6', 'Предметы', 240, y[3] + 176, 0, 0, `${num(DB.cnt.items)} вещей`));
    o += zone('resources', 'Сырьё', room(20, 1690, 330, 108, img('block_support_beam', 40, 1704, 92) + img('ore_rich', 160, 1738, 58) + img('block_deposit_node', 236, 1706, 92), { fill: '#222c31' }) + label(L, '−12', 'Сырьё', 370, 1744, 0, 1, 'где искать'));
    o += zone('creatures', 'Существа', cave(190, 1812, 420, 150) + img('mob_shiver', 216, 1846, 104) + img('mob_drifter', 320, 1822, 132) + img('mob_rust_bell', 460, 1826, 130) + label(L, '−24', 'Существа', 200, 2006, 0, 1, 'кто живёт в темноте'));
  }
  /* логово под последней отметкой */
  const bx = wide ? 640 : 420, by = wide ? 1500 : 2196, q = wide ? 1 : 1.05;
  o += zone('bosses', 'Боссы, отметка минус 40', `<circle cx="${bx}" cy="${by - 14}" r="${100 * q}" fill="#f1932c"/><g class="spin slow" style="transform-origin:${bx}px ${by - 14}px">${Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5} ${bx} ${by - 14})" d="M${bx - 6} ${by - 14 - 104 * q}l6 ${i % 2 ? -14 : -26} 6 ${i % 2 ? 14 : 26}z" fill="#f1932c"/>`).join('')}</g><circle cx="${bx}" cy="${by - 14}" r="${88 * q}" fill="#120607"/>` + img('boss_kars', bx - 84, by - 96, 168) + (wide ? label(L, '−40', 'Боссы', 800, 1500, 0, 1, 'Карс и Проклятый воин') : label(L, '−40', 'Боссы', 40, 2130, 0, 1, 'Карс и воин')));
  /* шахта и отвес поверх всего */
  const yb = wide ? 1300 : 1575; o += `<path d="M${cx - 27} ${g}h54V${yb + 20}h-54z" fill="#10181c" ${s}/>`; for (let y = g + 40; y < yb; y += 74) o += `<path d="M${cx - 27} ${y}h54" stroke="#7b5732" stroke-width="7"/>`;
  o += `<g class="plumb" style="transform-origin:${cx}px ${wide ? cy : top + 20}px"><path d="M${cx} ${wide ? cy : top + 30}V${yb - 64}" stroke="#0c1216" stroke-width="5"/><path d="M${cx} ${wide ? cy : top + 30}V${yb - 64}" stroke="#f2f3ed" stroke-width="2.4"/>${bob(cx, yb - 66, .88)}</g>`;
  if (!wide) o += `<path d="M${cx - 27} ${g - 6}h54v14h-54z" fill="#94693b" ${s}/>`;
  return `<svg class="scene ${wide ? 'w' : 't'}" viewBox="0 0 ${W} ${H}" role="group" aria-label="Мир в разрезе. Каждое место ведёт в свой раздел">${o}</svg>`;
}
const layerTop = (w, y, a, seed) => { const r = rnd(seed); let x = -10, h = y, d = `${y | 0}`; while (x < w) { x += 40 + r() * 90; d += `L${x | 0} ${h | 0}`; h = y + (r() - .5) * 2 * a; d += `L${x | 0} ${h | 0}` } return d };
const cave = (x, y, w, h) => { const r = rnd(x); let d = `M${x} ${y + h}`; let cx = x, top = y + h * .5; while (cx < x + w) { d += `L${cx | 0} ${top | 0}`; const k = (cx - x) / w; top = y + h * (.55 - Math.sin(Math.PI * Math.min(1, k + .08)) * .52) + r() * 22; d += `L${cx | 0} ${top | 0}`; cx += 34 + r() * 26 } return `<path d="${d}L${x + w} ${y + h}Z" fill="#0b1316" ${s}/><path d="M${x} ${y + h}h${w}" stroke="${INK}" stroke-width="6"/>` };
export async function home() {
  const wide = innerWidth > 820, w = await load('world'), L = wide ? WIDE : TALL, c = w.changes[0];
  const html = `<div class="home">${scene(L, wide)}<div class="hello"><h1>Отвес</h1><p>Атлас ремёсел MedievalClasses. Здесь мир показан в разрезе: от звёзд над башней до логова под последней шахтой.</p><p class="go"><a class="btn hot" href="#/start">Начать с нуля</a><button class="btn" data-find>Найти вещь</button></p></div></div>
  <section class="after"><div><h2>На поверхности</h2><p><a href="#/map">Кто кому нужен</a> показывает, у кого покупать и кому продавать. <a href="#/town">Рынок и стройки</a> рассказывает, чем живёт поселение. <a href="#/calc">Расчёты</a> помогут не испортить плавку.</p></div>
  <div><h2>${mem.seen.length ? 'Вы смотрели' : 'Загляните сюда'}</h2><div class="flow">${(mem.seen.length ? mem.seen : ['block_climbing_kiln', 'wooden_bucket', 'block_column_still', 'steel_sword', 'pocket_watch', 'solar_prize_19']).filter(i => DB.by[i]).slice(0, 6).map(i => chip(i)).join('')}</div></div>
  <div><h2>Последняя запись летописи</h2><p><b>${c.n}</b>, ${c.date}. ${c.items[0]}</p><p><a href="#/changes">Вся летопись</a></p></div></section>`;
  return { t: 'Атлас ремёсел MedievalClasses', html, on(el) { $('[data-find]', el).onclick = () => $('#go-find').click(); const f = () => { if (innerWidth > 820 !== wide) dispatchEvent(new Event('hashchange')) }; addEventListener('resize', f); return () => removeEventListener('resize', f) } };
}
