/* Поиск: опечатки, забытая раскладка, внутренние имена, «ё» как «е» */
import { $, $$, DB, load, pic, esc, CR, ROM, mem, save, cap } from './lib.js';
const norm = s => s.toLowerCase().replaceAll('ё', 'е').replace(/[«»"().,:;·\-_/]+/g, ' ').replace(/\s+/g, ' ').trim();
const EN = "qwertyuiop[]asdfghjkl;'zxcvbnm,.`", RU = 'йцукенгшщзхъфывапролджэячсмитьбюё';
const flip = s => [...s.toLowerCase()].map(c => EN.includes(c) ? RU[EN.indexOf(c)] : c).join('');
const PL = [['Чары', 'spells', 'магия заклинания волшебник'], ['Ступени', 'growth', 'уровни прокачка развитие дерево опыт'], ['Чем что добывать', 'growth/picks', 'кирка инструменты добыча'], ['Ремёсла', 'crafts', 'профессии классы'], ['Кто кому нужен', 'map', 'карта связей торговля цепочки'], ['Рынок и стройки', 'town', 'продажа город проекты'], ['Бодрость, травмы, износ', 'town/needs', 'усталость ремонт станок'], ['Рецепты', 'recipes', 'крафт книга рецептов'], ['Механизмы', 'works', 'вода ветер вал мельница'], ['Лепка из глины', 'works/clay', 'формы глина'], ['Расчёт сырья', 'calc/raw', 'калькулятор ресурсы'], ['Расчёт сплавов', 'calc/alloy', 'бронза калькулятор олово медь'], ['Расчёт жара', 'calc/heat', 'температура топливо время плавка'], ['Срок хранения еды', 'calc/time', 'погреб порча'], ['С чего начать', 'start', 'новичок гайд помощь'], ['Сырьё', 'resources', 'ресурсы руды жилы'], ['Существа', 'creatures', 'мобы монстры'], ['Боссы', 'bosses', 'карс затмение'], ['Моя полка', 'shelf', 'избранное история'], ['Сравнение', 'compare', 'сравнить'], ['Словарь', 'glossary', 'термины'], ['Памятки', 'guide', 'ремонт погреб полевые'], ['Команды', 'commands', ''], ['Летопись', 'changes', 'обновления изменения']];
/* Расстояние Дамерау — Левенштейна с ранним выходом */
export function dist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1; let p2, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const r = [i]; let lo = i; for (let j = 1; j <= b.length; j++) { let v = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1); r[j] = v; lo = Math.min(lo, v) } if (lo > max) return max + 1; p2 = p; p = r }
  return p[b.length];
}
let IX;
async function index() {
  const [M, W] = await Promise.all([load('magic'), load('world')]), out = [], add = (g, n, h, s, im, extra = '') => out.push({ g, n, h, s, im, w: norm(n).split(' '), f: norm(n), x: norm(extra), id: extra.split(' ')[0] });
  for (const e of DB.list) add(e.k === 'block' ? 'Блоки' : 'Предметы', e.n, '#/item/' + e.i, e.l ? `${CR[e.l[0]]} ${ROM[e.l[1]]}` : e.c, e.i, `${e.i} ${e.c}`);
  for (const [k, n] of Object.entries(CR)) if (k !== 'commoner') add('Ремёсла', n, '#/craft/' + k, 'Ремесло', '', k);
  for (const t of M.threads) for (const f of M.forms) add('Чары', M.weaves[t.id][f.id][0], `#/spell/${f.id}_${t.id}`, `${f.n}, ${t.n.toLowerCase()}`, `mg_${f.id}_${t.id}`, `${f.id}_${t.id}`);
  for (const [k, m] of Object.entries(W.mobs)) add('Существа', m.n, '#/creature/' + k.slice(4), m.zone, k, k);
  add('Существа', W.knight.n, '#/creature/cursed_knight', 'Башня Джонаса', 'mob_cursed_knight'); add('Существа', W.kars.n, '#/bosses', 'Босс', '', 'kars boss');
  for (const [n, t] of W.glossary) add('Словарь', cap(n), '#/glossary?q=' + encodeURIComponent(n), t.length > 80 ? t.slice(0, 78) + '…' : t);
  for (const [n, h, x] of PL) add('Разделы', n, '#/' + h, '', '', x); return out;
}
function rate(e, q, words) {
  if (e.f === q) return 0; if (e.id && e.id.toLowerCase() === q.replaceAll(' ', '_')) return 0; if (e.f.startsWith(q)) return 1 + e.f.length / 100; let sum = 2;
  for (const w of words) {
    let b = 99; for (const x of e.w) { if (x === w) b = 0; else if (x.startsWith(w)) b = Math.min(b, .6); else if (w.length > 2 && x.includes(w)) b = Math.min(b, 1.2); else if (w.length > 3) { const m = w.length > 6 ? 2 : 1, d = Math.min(dist(w, x, m), dist(w, x.slice(0, w.length), m)); if (d <= m) b = Math.min(b, 1.6 + d) } }
    if (b === 99 && w.length > 2 && e.x.includes(w)) b = 2.4; if (b === 99) return 99; sum += b;
  } return sum + e.f.length / 100;
}
export function look(q) { const words = q.split(' '); return IX.map(e => [rate(e, q, words), e]).filter(x => x[0] < 99).sort((a, b) => a[0] - b[0]) }
const box = $('#find'); let back, at = -1;
const close = () => { box.hidden = true; box.innerHTML = ''; document.body.style.overflow = ''; back?.focus?.({ preventScroll: true }) };
export async function open(text) {
  back = document.activeElement; document.body.style.overflow = 'hidden'; box.hidden = false; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Поиск по атласу');
  box.innerHTML = `<div class="f-in"><input type="search" aria-label="Что найти" placeholder="Что найти?" autocomplete="off" spellcheck="false"><button class="x">Закрыть</button></div><p class="f-note" aria-live="polite"></p><div class="hits"></div>`;
  const inp = $('input', box), note = $('.f-note', box), hits = $('.hits', box); inp.value = text || ''; inp.focus(); IX ||= await index();
  const paint = () => {
    at = -1; const q = norm(inp.value); hits.innerHTML = ''; if (!q) { note.innerHTML = mem.find.length ? 'Недавно искали: ' + mem.find.map(t => `<button data-t="${esc(t)}">${esc(t)}</button>`).join(', ') : 'Опечатки и чужая раскладка не мешают. Можно искать и по внутреннему имени.'; return }
    let r = look(q), alt = norm(flip(inp.value)), used = ''; if ((!r.length || r[0][0] > 3) && alt !== q) { const z = look(alt); if (z.length) { r = z; used = alt } }
    note.textContent = r.length ? used ? `Показано по запросу «${used}»` : r[0][0] >= 3.6 ? 'Точного совпадения нет. Самое похожее:' : '' : 'Ничего похожего. Попробуйте одно слово из названия.';
    const G = new Map(); for (const [, e] of r.slice(0, 60)) { const a = G.get(e.g) || G.set(e.g, []).get(e.g); if (a.length < 9) a.push(e) }
    hits.innerHTML = [...G].map(([g, a]) => `<section><h2>${g}</h2>${a.map(e => `<a href="${e.h}">${e.im ? pic(e.im, 40, 1) : ''}<span>${esc(e.n)}<small>${esc(e.s)}</small></span></a>`).join('')}</section>`).join('');
  };
  inp.oninput = paint; paint(); $('.x', box).onclick = close;
  box.onclick = e => { const t = e.target.dataset?.t; if (t) { inp.value = t; paint(); inp.focus() } if (e.target.closest('.hits a')) { const v = inp.value.trim(); mem.find = [v, ...mem.find.filter(x => x !== v)].slice(0, 6); save(); setTimeout(close) } };
  box.onkeydown = e => {
    const L = $$('.hits a', box); if (e.key === 'Escape') { e.stopPropagation(); return close() }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!L.length) return; at = (at + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length; L.forEach((a, i) => a.setAttribute('aria-selected', i === at)); L[at].scrollIntoView({ block: 'nearest' }) }
    if (e.key === 'Enter' && document.activeElement === inp && L.length) { e.preventDefault(); L[Math.max(at, 0)].click() }
    if (e.key === 'Tab') { const F = $$('input,button,a', box), a = F[0], z = F.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() } }
  };
}
