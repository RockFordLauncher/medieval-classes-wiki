import { $, $$, head, load, pic, chip, lnk, num, ROM, CR, mem, save, recipes, sheet, esc, it, mark, plural, err, DB } from './lib.js';
import { facade, defs } from './art.js';
export async function crafts() {
  const { c: C, edges: E } = await load('crafts'), K = Object.keys(C), out = k => E.filter(e => e[0] === k).length, inn = k => E.filter(e => e[1] === k).length;
  return { html: `<svg width="0" height="0" style="position:absolute">${defs}</svg>` + head('Ремёсла', 'Пятнадцать дворов одной улицы. Ни один не проживёт без соседей.', 12) + `
    <div class="street">${K.map(k => `<a href="#/craft/${k}">${facade(k, C[k].icon)}<b>${CR[k]}</b><p>${esc(C[k].why)}</p></a>`).join('')}</div>
    <section class="sec"><h2>Сравнить</h2><div class="scroll"><table class="tb"><thead><tr><th>Ремесло</th><th>Полевое дело</th><th>Специализации</th><th>Соседи берут</th><th>Берёт у соседей</th><th>Ступеней</th></tr></thead><tbody>${K.map(k => `<tr><td><a href="#/craft/${k}"><b>${CR[k]}</b></a>${C[k].secret ? '<br><small>замены нет</small>' : ''}</td><td>${esc(C[k].feat)}</td><td>${C[k].specs.map(s => s.n).join(', ')}</td><td>${out(k)} ${plural(out(k), 'цех', 'цеха', 'цехов')}</td><td>${inn(k)} ${plural(inn(k), 'цех', 'цеха', 'цехов')}</td><td>${ROM[C[k].lev.length]}</td></tr>`).join('')}</tbody></table></div><p><a class="btn" href="#/map">Кто кому нужен</a></p></section>` };
}
export async function craft({ id, q, el }) {
  const D = await load('crafts'), c = D.c[id]; if (!c) return { html: err('Такого ремесла нет') };
  const { R } = await recipes(), sell = D.edges.filter(e => e[0] === id), buy = D.edges.filter(e => e[1] === id), goal = mem.goal[id] ||= {}, open = +q.get('l') || 1;
  const nice = { resource_save_chance: ['Шанс сберечь сырьё', v => Math.round(v * 100) + ' %'] };
  const floor = x => `<details class="fl" id="l${x.l}" ${x.l === open || (open === 1 && x.l === 2) ? 'open' : ''}><summary><span class="rn">${ROM[x.l]}</span><b>${x.title}</b><small>${x.xp ? num(x.xp, 0) + ' опыта' : 'с первого дня'}</small><span class="fl-i">${x.open.slice(0, 6).map(i => pic(i, 32)).join('')}</span></summary><div class="fl-b">
    ${x.goal.length ? `<div class="tr"><h3>Испытание</h3><p class="plain">Без него ступень не откроется. Отмечайте выполненное.</p>${x.goal.map((g, k) => `<label><input type="checkbox" data-g="${x.l}.${k}" ${goal[`${x.l}.${k}`] ? 'checked' : ''}><span>${esc(g.t)}${g.f ? ' <a href="#/craft/' + id + '" data-help>как засчитать</a>' : ''}</span></label>`).join('')}</div>` : ''}
    <div class="op"><h3>Открывает</h3><div class="flow">${x.open.map(i => chip(i)).join('') || '<p class="plain">Новых вещей нет. Растут качество и вес мастера в цехе.</p>'}</div>${x.arts?.length ? `<p><b>${x.arts.length > 1 ? 'Умения' : 'Умение'}:</b> ${x.arts.map((a, i) => esc(i ? a[0].toLowerCase() + a.slice(1) : a)).join(', ')}.</p>` : ''}${x.tip ? `<p class="plain">${esc(x.tip)}</p>` : ''}${Object.entries(x.stats || {}).filter(([k, v]) => nice[k] && v).map(([k, v]) => `<p class="plain">${nice[k][0]}: ${nice[k][1](v)}</p>`).join('')}</div>
    ${x.rec?.length ? `<details class="rest"><summary>Новые рецепты: ${x.rec.length}</summary><div class="sheets">${x.rec.map(i => sheet(R[i])).join('')}</div></details>` : ''}</div></details>`;
  const side = (L, w) => L.map(e => `<li><a href="#/craft/${e[w]}"><b>${CR[e[w]]}</b></a><span>${e[2].slice(0, 5).map(i => lnk(i)).join(', ')}${e[2].length > 5 ? ` и ещё ${e[2].length - 5}` : ''}</span></li>`).join('') || '<li>Никого</li>';
  return {
    t: CR[id], html: `<svg width="0" height="0" style="position:absolute">${defs}</svg><header class="cr-h"><div class="cr-f">${facade(id, c.icon)}</div><div>${mark(12)}<h1>${CR[id]}</h1><p class="lead">${esc(c.why)}</p>${c.secret ? '<p class="gate"><b>!</b><span>Ремесло закрытое. Наставник его не передаёт, грубого способа нет: вещи мастера можно только купить.</span></p>' : ''}<div class="acts"><button data-mine aria-pressed="${mem.craft === id}">Моё ремесло</button><a class="btn" href="#/items?o=${id}">Все вещи цеха</a><a class="btn" href="#/recipes?own=${id}">Рецепты цеха</a></div></div></header><div class="cut"></div>
    <section class="cr-2"><div><h2>Первые шаги</h2><ol class="how">${c.first.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div><div id="feat"><h2>${esc(c.feat)}</h2><p class="plain">Полевое дело цеха. Его требует каждое испытание начиная со II ступени.</p><ul class="how">${c.help.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div></section>
    <section class="sec"><h2>Ступени</h2><div class="tower">${[...c.lev].reverse().map(floor).join('')}</div></section>
    <section class="sec cr-2"><div><h2>Специализации</h2>${c.specs.map(s => `<p><b class="sp-n">${s.n}</b><br>${esc(s.t)}</p>`).join('')}<p class="plain">Выбирают одну на III ступени.</p></div><div><h2>На поздних ступенях</h2>${[c.ten, c.fifty, c.max].map(t => `<p>${esc(t)}</p>`).join('')}${c.field?.length ? `<ul class="how">${c.field.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}</div></section>
    <section class="sec cr-2 deal"><div><h2>Кому нужен</h2><ul>${side(sell, 1)}</ul></div><div><h2>Кто нужен ему</h2><ul>${side(buy, 0)}</ul></div></section>
    <section class="sec cr-2"><div><h2>Услуги</h2><ul class="how">${c.services.map(s => `<li>${esc(s)}</li>`).join('')}</ul>${c.raw.length ? `<h3>Сырьё с поля</h3><div class="flow">${c.raw.map(i => chip(i)).join('')}</div>` : ''}</div><div><h2>Если его нет</h2><p>${esc(c.gone)}</p></div></section>`,
    on() {
      if (open > 1) requestAnimationFrame(() => $('#l' + open)?.scrollIntoView({ block: 'center' }));
      el.onclick = e => { const m = e.target.closest('[data-mine]'); if (m) { mem.craft = mem.craft === id ? '' : id; save(); m.setAttribute('aria-pressed', mem.craft === id) } if (e.target.closest('[data-help]')) { e.preventDefault(); $('#feat').scrollIntoView({ block: 'center' }) } };
      el.onchange = e => { const g = e.target.dataset?.g; if (g) { goal[g] = e.target.checked; save() } }; return () => { el.onclick = el.onchange = null };
    }
  };
}
/* Дуги: сверху поставки вправо по улице, снизу обратные */
export async function map({ q, set, el }) {
  const { c: C, edges: E } = await load('crafts'), K = Object.keys(C), n = K.length; let me = K.includes(q.get('c')) ? q.get('c') : mem.craft && K.includes(mem.craft) ? mem.craft : 'smith';
  const W = 1200, X = k => 45 + K.indexOf(k) * (W - 90) / (n - 1), Y = 330, arc = ([a, b, v]) => { const x = X(a), y = X(b), r = Math.abs(y - x) / 2, up = y > x, h = Math.min(r * .95, 300); return `<path class="ar" data-a="${a}" data-b="${b}" d="M${x} ${Y + (up ? -26 : 50)}C${x} ${Y + (up ? -26 - h * 1.2 : 50 + h * 1.2)} ${y} ${Y + (up ? -26 - h * 1.2 : 50 + h * 1.2)} ${y} ${Y + (up ? -26 : 50)}" stroke-width="${1.5 + Math.min(v.length, 6) * 1.4}"/>` };
  const info = () => { const S = E.filter(e => e[0] === me), B = E.filter(e => e[1] === me), row = (L, w) => L.map(e => `<li><button data-c="${e[w]}">${CR[e[w]]}</button><div class="flow">${e[2].map(i => chip(i, 0, 0, 34)).join('')}</div></li>`).join('') || '<li>Никого</li>'; return `<div><h2>${CR[me]} поставляет</h2><ul class="dl out">${row(S, 1)}</ul></div><div><h2>${CR[me]} берёт</h2><ul class="dl in">${row(B, 0)}</ul></div>` };
  return {
    html: head('Кто кому нужен', `${E.length} связей из настоящих рецептов. Дуга сверху идёт вправо по улице, снизу влево. Толще та, по которой ходит больше товаров.`, 9) + `<div class="arcs"><svg viewBox="0 0 ${W} 660" role="group" aria-label="Связи ремёсел">${E.map(arc).join('')}${K.map(k => `<g class="nd" data-c="${k}" role="button" tabindex="0" aria-label="${CR[k]}"><path d="M${X(k) - 37} ${Y - 26}h74v76h-74z"/><image href="img/${C[k].icon}.webp" x="${X(k) - 23}" y="${Y - 23}" width="46" height="46"/><text x="${X(k)}" y="${Y + 41}" text-anchor="middle">${CR[k].split(' ').at(-1).replace(/^./, a => a.toUpperCase())}</text></g>`).join('')}</svg></div>
    <div class="nd-l">${K.map(k => `<button data-c="${k}">${CR[k]}</button>`).join('')}</div><section class="cr-2" id="info" aria-live="polite"></section><p><a class="btn" id="go">Открыть страницу ремесла</a></p>`,
    on() {
      const up = () => { $$('.ar').forEach(p => { p.classList.toggle('out', p.dataset.a === me); p.classList.toggle('in', p.dataset.b === me) }); const s = $('.arcs svg'); $$('.ar.out,.ar.in').forEach(p => s.insertBefore(p, $('.nd'))); $$('.nd,.nd-l button').forEach(g => g.classList.toggle('on', g.dataset.c === me)); $('#info').innerHTML = info(); $('#go').href = '#/craft/' + me }; up();
      const pick = k => { me = k; set('c', k); up() }; el.onclick = e => { const b = e.target.closest('[data-c]'); if (b) pick(b.dataset.c) }; el.onkeydown = e => { const b = e.target.closest?.('.nd'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(b.dataset.c) } }; return () => { el.onclick = el.onkeydown = null };
    }
  };
}
