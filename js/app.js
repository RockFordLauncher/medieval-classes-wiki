import { $, $$, boot, load, DB, it, pic, mem, save, esc, need, calm, CR, err, V } from './lib.js';
/* Разделы сверху вниз: [путь, имя, высота, ярус, модуль] */
const S = [
  ['spells', 'Чары', 24, 'sky', 'spells'], ['growth', 'Ступени', 18, 'air', 'growth'], ['crafts', 'Ремёсла', 12, 'town', 'crafts'], ['map', 'Кто кому нужен', 9, 'town', 'crafts'],
  ['town', 'Рынок и стройки', 6, 'town', 'town'], ['recipes', 'Рецепты', 4, 'shop', 'recipes'], ['works', 'Механизмы', 3, 'shop', 'works'], ['calc', 'Расчёты', 2, 'shop', 'calc'],
  ['', 'Разрез', 0, 'ground', 'home'], ['start', 'С чего начать', 0, 'ground', 'start'], ['blocks', 'Блоки', -3, 'stone', 'items'], ['items', 'Предметы', -6, 'stone', 'items'],
  ['resources', 'Сырьё', -12, 'ore', 'world'], ['creatures', 'Существа', -24, 'deep', 'world'], ['bosses', 'Боссы', -40, 'core', 'world']];
const MORE = [['shelf', 'Моя полка', 0, 'town', 'misc'], ['compare', 'Сравнение', 0, 'stone', 'misc'], ['glossary', 'Словарь', 0, 'town', 'misc'], ['guide', 'Памятки', 0, 'town', 'misc'], ['commands', 'Что нажать', 0, 'town', 'misc'], ['changes', 'Летопись', 0, 'town', 'misc']];
const ONE = { item: ['item', 'Предмет', -6, 'stone', 'item'], craft: ['craft', 'Ремесло', 12, 'town', 'crafts'], creature: ['creature', 'Существо', -24, 'deep', 'world'], spell: ['spell', 'Заклинание', 24, 'sky', 'spells'] };
const UP = { item: 'items', craft: 'crafts', creature: 'creatures', spell: 'spells' };
/* Ссылки прежнего сайта */
const OLD = { catalog: 'items', tools: 'growth/picks', firepit: 'calc/heat', clay: 'works/clay', armor: 'items?c=Доспехи и одежда', workshops: 'crafts', metal: 'works/steel', wine: 'works/spirit', homestead: 'works/cheese', industry: 'works', mech: 'works/water', world: 'creatures', gallery: 'commands', trades: 'map', trade_process: 'recipes', trade_needs: 'town/needs', trade_town: 'town', repair: 'guide/repair', pantry: 'guide/pantry', field: 'guide/field', class_commoner: 'start', recipes: 'recipes', start: 'start' };

const rail = $('#rail'), main = $('#main'), bar = $('#bar');
rail.innerHTML = `<a class="logo" href="#/" aria-label="Отвес, атлас ремёсел. На главную"><b>Отвес</b><span>атлас ремёсел<br>MedievalClasses</span></a>
<div class="shaft"><i class="cord"></i><i class="bob" aria-hidden="true"><svg viewBox="0 0 26 44"><path class="bb" d="M8 6h10l5 11-10 26L3 17z"/><path class="bh" d="M8 6h10l1 3H7z"/><path class="bs" d="M13 17v24"/></svg></i>${S.map(([p, n, h, s]) => `<a href="#/${p}" data-p="${p}" data-s="${s}"><small>${h > 0 ? '+' : h < 0 ? '−' : ''}${Math.abs(h)}</small>${n}</a>`).join('')}</div>
<div class="more">${MORE.map(([p, n]) => `<a href="#/${p}" data-p="${p}">${n}</a>`).join('')}</div>`;
bar.innerHTML = `<button id="go-menu" aria-expanded="false" aria-controls="rail"><svg viewBox="0 0 26 44" aria-hidden="true"><path d="M13 0v8M8 8h10l5 9-10 26L3 17z"/></svg><span>Разрез</span></button><button id="go-find"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3a7 7 0 1 0 4.2 12.6L20 21.5l1.5-1.5-5.9-5.8A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/></svg><span>Найти вещь, чары, ремесло</span><kbd>/</kbd></button><a id="go-shelf" href="#/shelf" aria-label="Моя полка"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2h14v20l-7-5-7 5z"/></svg><b></b></a>`;
const menu = on => { document.body.classList.toggle('menu', on); $('#go-menu').setAttribute('aria-expanded', on) };
$('#go-menu').onclick = () => menu(!document.body.classList.contains('menu'));
const count = () => { $('#go-shelf b').textContent = mem.fav.length || ''; };
addEventListener('mem', count); count();

let was = 0, leave = null, turn = 0, swing;
function bob(p, h) {
  const a = $(`.shaft a[data-p="${p}"]`), b = $('.bob'); if (!a) return;
  b.style.transform = `translateY(${a.offsetTop + a.offsetHeight / 2 - 24}px)`; $('.cord').style.height = a.offsetTop + a.offsetHeight / 2 - 18 + 'px';
  if (!calm()) { b.classList.remove('swing'); void b.offsetWidth; b.classList.add('swing') }
}
async function route() {
  const me = ++turn; let raw = decodeURIComponent(location.hash.slice(1));
  if (raw && raw[0] !== '/') { // прежние адреса
    const c = raw.match(/^class_(\w+)$/); await ready;
    raw = OLD[raw] ? '/' + OLD[raw] : c ? '/craft/' + c[1] : DB.by[raw] ? '/item/' + raw : raw === 'main' ? null : '/'; if (raw === null) return;
    history.replaceState(null, '', '#' + raw);
  }
  const [path, q = ''] = raw.slice(1).split('?'), [p, ...rest] = path.split('/'), par = new URLSearchParams(q);
  if (p === 'crafts' && CR[rest[0]]) { location.replace('#/craft/' + rest[0]); return }
  const s = S.find(x => x[0] === p) || MORE.find(x => x[0] === p) || ONE[p]; menu(false); tipOff();
  if (!s) { document.body.dataset.s = 'town'; main.innerHTML = err('Такого раздела нет'); return }
  const nav = UP[p] || p;
  $$('#rail a[data-p]').forEach(a => a.dataset.p === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); bob(nav, s[2]);
  let mod; try { [mod] = await Promise.all([import(`./${s[4]}.js?v=${V}`), ready]) } catch (e) { console.error(e); main.innerHTML = err('Не удалось загрузить раздел'); return }
  if (me !== turn) return; leave?.(); leave = null;
  const same = main.dataset.p === p && p !== 'item' && p !== 'craft';
  try {
    const r = await mod[p || 'home']({ id: rest[0], rest, q: par, el: main, set: (k, v) => { v ? par.set(k, v) : par.delete(k); history.replaceState(null, '', `#/${path}${[...par].length ? '?' + par : ''}`) } });
    if (me !== turn) { r?.off?.(); return }
    document.body.dataset.s = r.s || s[3]; $('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--bg').trim();
    if (r.html != null) main.innerHTML = r.html; main.dataset.p = p;
    document.title = `${r.t || s[1]} · Отвес`;
    if (!same) { main.classList.remove('dn', 'up'); if (!calm()) { void main.offsetWidth; main.classList.add(s[2] < was ? 'dn' : 'up') } scrollTo(0, 0) }
    was = s[2]; const u = r.on?.(main); leave = u?.then ? () => u.then(f => f?.()) : u || r.off || null; if (!same && route.ran) main.focus({ preventScroll: true }); route.ran = 1;
  } catch (e) { console.error(e); main.innerHTML = err('Страница не собралась') }
}
/* Подсказки */
const tip = $('#tip'); let tt;
const tipOff = () => { clearTimeout(tt); tip.hidden = true };
function tipOn(a) {
  const e = it(a.dataset.tip); if (!e.n || !DB.by[e.i]) return;
  tip.innerHTML = `${pic(e.i, 56)}<div><b>${esc(e.n)}</b>${e.l ? `<small>${CR[e.l[0]]}, ступень ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][e.l[1]]}</small>` : `<small>${esc(e.c)}</small>`}<p>${esc(e.d)}</p></div>`; tip.hidden = false;
  const r = a.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = (r.top > h + 14 ? r.top - h - 8 : r.bottom + 8) + 'px';
}
document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const a = e.target.closest('[data-tip]'); clearTimeout(tt); if (a) tt = setTimeout(tipOn, 220, a); else tip.hidden = true });
document.addEventListener('focusin', e => { const a = e.target.closest('[data-tip]'); if (a && a.matches(':focus-visible')) tipOn(a); else tipOff() });
addEventListener('scroll', tipOff, { passive: true });
/* Поиск грузится при первом обращении */
const find = async t => { await ready; (await import(`./search.js?v=${V}`)).open(t) };
$('#go-find').onclick = () => find('');
addEventListener('keydown', e => {
  if (e.key === 'Escape') { menu(false); tipOff() }
  if ((e.key === '/' || (e.key === '.' && e.code === 'Slash')) && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || (e.key.toLowerCase() === 'k' || e.key.toLowerCase() === 'л') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); find('') }
});
addEventListener('hashchange', route); addEventListener('resize', () => { const a = $('#rail a[aria-current]'); if (a) bob(a.dataset.p) });
$('.skip').onclick = e => { e.preventDefault(); main.focus() };
const ready = boot(); route();
document.fonts?.ready.then(() => { const a = $('#rail a[aria-current]'); if (a) bob(a.dataset.p) });
