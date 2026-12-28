import { shy, $, $$, head, load, DB, it, pic, chip, lnk, num, CR, esc, err, mark, plural, calm } from './lib.js';
export async function resources() {
  const W = await load('world'), dw = W.deposits.reduce((a, d) => a + d.w, 0), G = {}; W.raw.forEach(r => (G[r[1]] ||= []).push(r)); let acc = 0;
  const C = ['#d07a4e', '#b9c1c3', '#e8bd45', '#e9e5d2', '#e6d944', '#8a9aa1', '#4fb3a5'];
  return {
    html: head('Сырьё', 'Чего ни один станок не сделает. За этим идут в поле, в воду и под землю.', -12) + `<section class="vein"><div><h2>Что покажет съёмка</h2><p>Шесть видов жил. Чем шире полоса, тем чаще такая встретится.</p><ol>${W.deposits.map((d, i) => `<li><i style="background:${C[i]}"></i><b>${shy(esc(d.n))}</b><span>${Math.round(d.w / dw * 100)} %</span><div class="flow">${[...new Set(d.drops)].map(x => chip(x, 0, 0, 34)).join('')}</div></li>`).join('')}</ol><p><a href="#/works/vein">Как устроена разработка жилы</a></p></div><svg viewBox="0 0 420 560" role="img" aria-label="Доли жил"><path d="M0 0h420v560H0z" fill="#12302d"/>${W.deposits.map((d, i) => { const y = acc / dw * 560; acc += d.w; const h = d.w / dw * 560, z = (i % 2 ? 26 : -26); return `<path d="M0 ${y + z}L140 ${y - z}L290 ${y + z}L420 ${y - z}V${y + h - 5 - z}L290 ${y + h - 5 + z}L140 ${y + h - 5 - z}L0 ${y + h - 5 + z}z" fill="${C[i]}" stroke="#0c1f1d" stroke-width="3"/>` }).join('')}</svg></section>
    <section class="sec"><h2>Кто что добывает</h2><div class="hv">${Object.entries(G).map(([k, L]) => `<section><h3><a href="#/craft/${k}">${CR[k]}</a></h3>${L.map(([i, , t]) => `<div>${pic(i, 72)}<p><a href="#/item/${i}" data-tip="${i}"><b>${esc(it(i).n)}</b></a><br>${esc(t)}</p></div>`).join('')}</section>`).join('')}</div></section>
    <section class="sec cols"><div><h2>Олово</h2><p>Оловянная руда лежит между высотами ${W.tin[0]} и ${W.tin[1]}. Берите медную кирку.</p>${chip('ore_nugget_tin', 0, 0, 52)}</div><div><h2>Кирка по породе</h2><p>Слабая кирка руду не возьмёт.</p><a class="btn" href="#/growth/picks">Чем что добывать</a></div></section>` };
}
const fig = (k, m) => `<a class="fig" href="#/creature/${k.slice(4)}"><img src="img/${k}.webp" alt="" loading="lazy"><b>${shy(esc(m.n))}</b><small>${num(m.hp)} здоровья · ${num(m.dmg)} урона</small></a>`;
export async function creatures() {
  const W = await load('world'), A = [...Object.entries(W.mobs), ['mob_cursed_knight', W.knight]], Z = ['Поверхность', 'Шахты', 'Глубина'];
  return {
    html: head('Существа', 'Чем глубже, тем тяжелее шаги. Нажмите на фигуру, чтобы осмотреть её со всех сторон.', -24) + `<div class="row0">${A.map(([k, m]) => fig(k, m)).join('')}</div>
    <section class="sec"><h2>Где кого ждать</h2><ul class="zones">${Z.map((z, i) => `<li style="--z:${i}"><b>${z}</b><span>${A.filter(([, m]) => m.zone === z).map(([k, m]) => `<a href="#/creature/${k.slice(4)}">${m.n}</a>`).join(', ')}</span></li>`).join('')}<li style="--z:3"><b>Башня Джонаса</b><span><a href="#/creature/cursed_knight">${W.knight.n}</a></span></li></ul></section>
    <section class="sec"><h2>Когда мир злее</h2><div class="scroll"><table><thead><tr><th>Когда</th><th>Здоровье</th><th>Урон</th><th></th></tr></thead><tbody>${W.danger.map(([n, h, d, t]) => `<tr><td><b>${esc(n)}</b></td><td>×${num(h, 2)}</td><td>×${num(d, 2)}</td><td>${esc(t)}</td></tr>`).join('')}</tbody></table></div></section>
    <section class="sec cols"><div><h2>${W.lair.n}</h2><p>${esc(W.lair.t)}</p><ol class="how">${W.lair.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div><div><h2>Трофеи логова</h2><div class="flow">${W.lair.drops.map(i => chip(i, 0, 0, 52)).join('')}</div></div></section>` };
}
export async function creature({ id }) {
  const W = await load('world'), k = 'mob_' + id, m = id === 'cursed_knight' ? W.knight : W.mobs[k]; if (!m) return { html: err('Такого существа нет') };
  return {
    t: m.n, html: `<div class="item beast"><div class="stand" id="v3"></div><div class="about"><p class="crumb"><a href="#/creatures">Существа</a> · ${m.zone || 'Башня Джонаса'}</p><h1>${esc(m.n)}</h1><p class="lead">${esc(m.look)}</p><dl class="facts"><div><dt>Здоровье</dt><dd>${num(m.hp)}</dd></div><div><dt>Урон</dt><dd>${num(m.dmg)}</dd></div><div><dt>Скорость</dt><dd>${num(m.speed, 2)}</dd></div></dl><h3>Где</h3><p>${esc(m.where)}</p><h3>Повадки</h3><ul class="how">${m.do.map(s => `<li>${esc(s)}</li>`).join('')}</ul>${m.tip ? `<h3>Как бить</h3><p>${esc(m.tip)}</p>` : ''}</div></div>
    <section class="sec"><h2>Добыча</h2><div class="loot">${m.drops.map(([i, n, p]) => `<div><i style="height:${p}%"></i>${chip(i, 0, 0, 56)}<b>${p} %</b><small>${n} шт.</small></div>`).join('')}</div></section>`,
    async on() { const { view } = await import('./view3d.js?v=' + document.documentElement.dataset.v); return view($('#v3'), k, m.n) }
  };
}
/* Схема удара сверху: босс в центре, клетка в 5 блоков, красное опасно */
const hit = a => {
  const r = a.r * 5, z = { circle: `<circle r="${r}"/>`, ring: `<path fill-rule="evenodd" d="M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0M${-(a.r1 || 0) * 5} 0a${(a.r1 || 0) * 5} ${(a.r1 || 0) * 5} 0 1 0 ${(a.r1 || 0) * 10} 0a${(a.r1 || 0) * 5} ${(a.r1 || 0) * 5} 0 1 0 ${-(a.r1 || 0) * 10} 0"/>`, cone: `<path d="M0 0L${-r * .8} ${-r * .6}A${r} ${r} 0 0 1 ${r * .8} ${-r * .6}z"/>`, beam: `<path d="M-7 0V${-r}h14V0z"/>`, cross: `<path d="M-7 ${-r}h14V-7H${r}v14H7V${r}H-7V7H${-r}V-7H-7z"/>`, tether: `<circle r="${r}" opacity=".35"/><path d="M0 0L34-40" stroke="#ff6a2b" stroke-width="5" stroke-dasharray="8 6"/>`, marks: `<circle cx="-44" cy="-30" r="${r}"/><circle cx="36" cy="-52" r="${r}"/><circle cx="50" cy="26" r="${r}"/><circle cx="-26" cy="50" r="${r}"/>`, gaze: `<circle r="${r}" opacity=".3"/><path d="M-22-46q22-20 44 0-22 20-44 0z"/>`, wings: `<path d="M-8-10L${-r}-46V46L-8 10zM8-10L${r}-46V46L8 10z"/>`, jump: `<circle r="${r}" opacity=".3"/><path d="M0-6C-6-70 40-70 44-20l12-6-14 32-22-26 12 2" /><circle cx="42" cy="14" r="20"/>` }[a.s];
  return `<svg viewBox="-92 -92 184 184" class="hit" role="img" aria-label="Зона удара, радиус ${num(a.r)} ${plural(Math.round(a.r), 'блок', 'блока', 'блоков')}"><path class="gr" d="M-75-90V90M-50-90V90M-25-90V90M0-90V90M25-90V90M50-90V90M75-90V90M-90-75H90M-90-50H90M-90-25H90M-90 0H90M-90 25H90M-90 50H90M-90 75H90"/><g class="dz">${z}</g><path class="bs2" d="M0-9L8 0 0 9-8 0z"/></svg>` };
export async function bosses() {
  const { kars: K } = await load('world');
  return {
    html: `<header class="sun"><div class="disc" aria-hidden="true"><svg viewBox="0 0 800 800"><g class="ray">${Array.from({ length: 48 }, (_, i) => `<path transform="rotate(${i * 7.5} 400 400)" d="M396 40h8l${i % 2 ? 6 : 2} ${i % 2 ? 130 : 90}h${i % 2 ? -20 : -12}z"/>`).join('')}</g><circle cx="400" cy="400" r="232"/></svg></div><div class="kv" id="v3"></div><div class="kt">${mark(-40)}<h1>Карс</h1><p class="lead">Покоритель солнца. ${esc(K.intro)}</p></div></header><div class="cut"></div>
    <section class="cols"><div><h2>Как он приходит</h2><ul class="how">${K.call.map(s => `<li>${esc(s)}</li>`).join('')}</ul><p>${esc(K.time)}</p></div><div><h2>Здоровье</h2><label>Игроков рядом: <b id="pn">2</b><input type="range" id="pr" min="2" max="8" value="2"></label><div class="hpb"><i id="hp"></i><s style="left:66%"></s><s style="left:30%"></s></div><p class="lead"><b id="hv"></b> здоровья. Фазы меняются на 66 % и 30 %.</p></div></section>
    ${K.phases.map((p, i) => `<section class="ph"><h2><span>${p.at}</span>${p.n}</h2><ol>${K.attacks.filter(a => a.p === i + 1).map(a => `<li>${hit(a)}<h3>${esc(a.n)}</h3><p><b>${num(a.d)}</b> урона. ${esc(a.t)}</p></li>`).join('')}</ol></section>`).join('')}
    <section class="sec"><h2>Наверняка</h2><div class="flow big">${K.sure.map(([i, n]) => chip(i, n, 0, 64)).join('')}</div></section><section class="sec"><h2>Трофеи по шансу</h2><p>Каждый бросок отдельный, выпасть может сразу несколько.</p><ol class="pz">${K.prizes.map(([i, p]) => `<li><a href="#/item/${i}" data-tip="${i}">${pic(i, 56)}<span>${esc(it(i).n)}</span></a><i style="width:${p}%"></i><b>${p} %</b></li>`).join('')}</ol></section>`,
    on() {
      const r = $('#pr'), up = () => { const n = +r.value, h = Math.min(1000, 500 + 80 * n); $('#pn').textContent = n; $('#hv').textContent = h; $('#hp').style.width = h / 10 + '%' }; up(); r.oninput = up; let off, gone; const id = 'boss_kars';
      import('./view3d.js?v=' + document.documentElement.dataset.v).then(m => m.view($('#v3'), id, 'Карс')).then(f => gone ? f?.() : off = f).catch(() => { }); return () => { gone = 1; off?.() };
    }
  };
}
