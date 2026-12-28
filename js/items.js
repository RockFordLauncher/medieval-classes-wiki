import { shy, $, $$, head, DB, pic, esc, num, CR, ROM, plural, mem, toggle } from './lib.js';
const ORD = { item: ['Руда и металл', 'Заготовки и формы', 'Оружие и инструмент', 'Доспехи и одежда', 'Цеховые товары', 'Еда и питьё', 'Лекарства и травы', 'Быт и двор', 'Торг и дорога', 'Чары', 'Древности и добыча', 'Трофеи Карса', 'Обычные материалы'], block: ['Огонь и металл', 'Механизмы', 'Станки цехов', 'Кухня и погреб', 'Земля и промысел', 'Лечение и чары', 'Торг и совет', 'Ратное дело', 'Время и дорога'] };
const HT = ['h-ore', 'h-clay', 'h-steel', 'h-weave', 'h-brick', 'h-grain', 'h-leaf', 'h-wood', 'h-road', 'h-star', 'h-bone', 'h-sun', 'h-sand'];
const norm = s => s.toLowerCase().replaceAll('ё', 'е');
function page(kind, title, sub, h) {
  return ({ q, set, el }) => {
    const all = DB.list.filter(e => e.k === kind || (kind === 'item' && e.k === 'raw')), S = { c: q.get('c') || '', o: q.get('o') || '', l: q.get('l') || '', s: q.get('s') || 'n', v: q.get('v') || 'shelf', q: q.get('q') || '' };
    if (S.c && !ORD[kind].includes(S.c)) S.c = '';
    const list = () => all.filter(e => (!S.c || e.c === S.c) && (!S.o || e.o === S.o || e.l?.[0] === S.o) && (!S.l || (e.l && e.l[1] <= +S.l)) && (!S.q || norm(e.n + ' ' + e.i).includes(norm(S.q))));
    const by = { n: (a, b) => a.n.localeCompare(b.n, 'ru'), l: (a, b) => (a.l?.[1] || 9) - (b.l?.[1] || 9) || by.n(a, b), a: (a, b) => (b.a || 0) - (a.a || 0) || by.n(a, b), u: (a, b) => (b.u || 0) - (a.u || 0) || by.n(a, b), o: (a, b) => (a.o || 'я').localeCompare(b.o || 'я') || by.n(a, b) };
    const cell = e => `<a class="th" href="#/item/${e.i}" data-tip="${e.i}">${pic(e.i, kind === 'block' ? 88 : 64)}<span>${shy(esc(e.n))}</span></a>`;
    const MET = { 'Медь': '#c9713f', 'Бронза': '#b5843a', 'Железо': '#d5dadb', 'Золото': '#f1c13c', 'Сталь': '#5d6b75', 'Латунь': '#d9b24a', 'Мельхиор': '#a9b8b4', 'Серебрение': '#eef2f5', 'Вольфрамовая сталь': '#39424d' };
    const pack = a => { const G = {}, o = []; a.forEach(e => { const [b, m] = e.n.split(' · '); if (!m) return o.push([e]); if (!G[b]) o.push(G[b] = []); G[b].push(e) }); return o.map(g => { if (g.length < 2) return cell(g[0]); const f = g.find(e => e.n.endsWith('Железо')) || g[0]; return `<div class="th set"><a href="#/item/${f.i}" data-tip="${f.i}">${pic(f.i, 64)}<span>${shy(esc(f.n.split(' · ')[0]))}</span></a><p>${g.map(e => { const m = e.n.split(' · ')[1]; return `<a href="#/item/${e.i}" data-tip="${e.i}" aria-label="${esc(e.n)}" style="--m:${MET[m] || '#888'}"></a>` }).join('')}</p></div>` }).join('') };
    const own = a => { const G = {}; a.forEach(e => (G[e.o || e.l?.[0] || ''] ||= []).push(e)); return Object.keys(CR).filter(k => G[k]).map(k => `<h3><a href="#/craft/${k}">${CR[k]}</a></h3>${pack(G[k])}`).join('') + (G[''] ? pack(G['']) : '') };
    const body = () => {
      const L = list().sort(by[S.s] || by.n); $('#cnt').textContent = `${L.length} ${plural(L.length, 'вещь', 'вещи', 'вещей')}`;
      if (!L.length) return `<div class="empty"><h2>Ничего не нашлось</h2><p>Снимите часть условий или ищите по всему атласу клавишей /.</p></div>`;
      if (S.v === 'table') return `<div class="scroll"><table class="tb"><thead><tr><th></th>${[['n', 'Название'], ['', 'Раздел'], ['o', 'Ремесло'], ['l', 'Ступень'], ['a', 'Урон'], ['u', 'Прочность']].map(([k, t]) => k ? `<th aria-sort="${S.s === k ? (k === 'a' || k === 'u' ? 'descending' : 'ascending') : 'none'}"><button data-sort="${k}">${t}</button></th>` : `<th>${t}</th>`).join('')}<th>Сравнить</th></tr></thead><tbody>${L.map(e => `<tr><td>${pic(e.i, 36)}</td><td><a href="#/item/${e.i}" data-tip="${e.i}">${esc(e.n)}</a></td><td>${esc(e.c)}</td><td>${CR[e.o || e.l?.[0]] || ''}</td><td>${e.l ? ROM[e.l[1]] : ''}</td><td>${e.a ? num(e.a) : ''}</td><td>${e.u || ''}</td><td><input type="checkbox" data-cmp="${e.i}" ${mem.cmp.includes(e.i) ? 'checked' : ''} aria-label="Сравнить ${esc(e.n)}"></td></tr>`).join('')}</tbody></table></div>`;
      return ORD[kind].map((c, k) => { const a = L.filter(e => e.c === c); return a.length ? `<section class="core"><h2 class="${HT[k % HT.length]}"><button data-c="${c}">${c}<small>${a.length}</small></button></h2><div class="shelf k-${kind}">${c === 'Цеховые товары' && !S.o ? own(a) : pack(a)}</div></section>` : '' }).join('');
    };
    return {
      t: title, html: head(title, sub, h, `<p class="cnt" id="cnt"></p>`) + `<form class="filt" onsubmit="return false"><label class="f-q">Название<input type="search" name="q" value="${esc(S.q)}" placeholder="Например, оселок"></label>
      <label>Раздел<select name="c"><option value="">Все</option>${ORD[kind].map(c => `<option ${S.c === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
      <label>Ремесло<select name="o"><option value="">Любое</option>${Object.entries(CR).filter(([k]) => k !== 'commoner').map(([k, n]) => `<option value="${k}" ${S.o === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Ступень<select name="l"><option value="">Любая</option>${[1, 2, 3, 4, 5, 6, 7].map(l => `<option value="${l}" ${S.l == l ? 'selected' : ''}>до ${ROM[l]}</option>`).join('')}</select></label>
      <label>Порядок<select name="s">${[['n', 'По имени'], ['l', 'По ступени'], ['a', 'По урону'], ['u', 'По прочности'], ['o', 'По ремеслу']].map(([k, n]) => `<option value="${k}" ${S.s === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <div class="seg" role="group" aria-label="Вид"><button data-v="shelf" aria-pressed="${S.v === 'shelf'}">Полки</button><button data-v="table" aria-pressed="${S.v === 'table'}">Таблица</button></div></form><div id="list"></div>`,
      on() {
        const go = () => { $('#list').innerHTML = body(); $$('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.v)); $('[name=c]').value = S.c; $('[name=s]').value = S.s }, up = (k, v) => { S[k] = v; set(k, v === 'n' || v === 'shelf' ? '' : v); go() };
        go(); $('.filt').oninput = e => e.target.name && up(e.target.name, e.target.value);
        el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v) up('v', b.dataset.v); if (b.dataset.sort) up('s', b.dataset.sort); if (b.dataset.c) { up('c', S.c === b.dataset.c ? '' : b.dataset.c) } };
        el.onchange = e => { const i = e.target.dataset?.cmp; if (i) { if (toggle('cmp', i, 4) && mem.cmp.length > 4) go(); $$('[data-cmp]').forEach(x => x.checked = mem.cmp.includes(x.dataset.cmp)) } };
        return () => { el.onclick = el.onchange = null };
      }
    };
  };
}
export const items = page('item', 'Предметы', 'Керн из всей толщи: от руды до трофеев. Нажмите на слой, чтобы оставить только его.', -6);
export const blocks = page('block', 'Блоки', 'Станки, печи, механизмы и постройки. Каждую модель можно повернуть и разобрать.', -3);
