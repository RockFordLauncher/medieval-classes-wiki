/* Общие вещи: данные, карточки, память посетителя */
export const V = document.documentElement.dataset.v;
export const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const num = (x, d = 1) => (+(+x).toFixed(d)).toLocaleString('ru-RU');
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const cache = {};
export const load = n => cache[n] ||= fetch(`data/${n}.json?v=${V}`).then(r => { if (!r.ok) throw Error(n); return r.json() }).catch(e => { delete cache[n]; throw e });
export const DB = { by: {}, list: [], cnt: {} };
export async function boot() { const d = await load('index'); DB.list = d.e; DB.cnt = d.cnt; for (const e of d.e) DB.by[e.i] = e }
const VW = 'аеёиоуыэюя', SHY = new RegExp(`([${VW}])(?=[^${VW}\\s·-][${VW}])|([${VW}][^${VW}ьъ\\s·-])(?=[^${VW}ьъй\\s·-]+[${VW}])`, 'gi');
/* Свои мягкие переносы: словаря русского в браузере может не быть */
export const shy = t => t.replace(/[а-яё]{9,}/gi, w => w.slice(0, 2) + w.slice(2, -2).replace(SHY, '$&\u00AD') + w.slice(-2));
export const it = i => DB.by[i] || { i, n: i, d: '' };
export const plural = (n, a, b, c) => { const m = n % 100, k = n % 10; return m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c };
export const src = i => `img/${/[a-z]/.test(i) ? i : 'v-' + i.toLowerCase()}.webp`;
export const pic = (i, s = 48, eager) => it(i).g || /^(mob|boss|mg)_/.test(i) ? `<img src="${src(i)}" width="${s}" height="${s}" alt="" ${eager ? '' : 'loading="lazy"'} decoding="async">` : `<i class="nopic" style="--s:${s}px"></i>`;
/* Ссылка на вещь: картинка, имя, количество */
export const chip = (i, n, label, s = 40) => `<a class="chip" href="#/item/${i}" data-tip="${i}">${pic(i, s)}<span>${esc(label || it(i).n)}${n > 1 ? ` <b>×${num(n)}</b>` : ''}</span></a>`;
export const lnk = (i, t) => `<a href="#/item/${i}" data-tip="${i}">${esc(t || it(i).n)}</a>`;
export const time = s => s < 60 ? `${num(s, s < 10 ? 1 : 0)} с` : s < 3600 ? `${num(Math.floor(s / 60), 0)} мин${s % 60 >= 1 ? ` ${num(s % 60, 0)} с` : ''}` : `${num(Math.floor(s / 3600), 0)} ч${s % 3600 >= 60 ? ` ${num(s % 3600 / 60, 0)} мин` : ''}`;
/* Память посетителя */
const KEY = 'otves.v1';
export const mem = Object.assign({ fav: [], seen: [], cmp: [], done: {}, goal: {}, craft: '', lvl: 1, find: [] }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } })());
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)) } catch { } dispatchEvent(new Event('mem')) };
export const toggle = (k, i, max = 200) => { const a = mem[k], x = a.indexOf(i); x < 0 ? a.unshift(i) : a.splice(x, 1); a.length = Math.min(a.length, max); save(); return x < 0 };
export const see = i => { mem.seen = [i, ...mem.seen.filter(x => x !== i)].slice(0, 40); save() };
/* Отметка высоты, как на строительном разрезе */
export const mark = h => `<span class="mark"><svg viewBox="0 0 28 14" aria-hidden="true"><path d="M2 1h24L14 13z"/></svg>${h > 0 ? '+' : h < 0 ? '−' : ''}${Math.abs(h)}</span>`;
export const head = (t, sub, h, extra = '') => `<header class="top"><div class="top-t">${mark(h)}<h1>${t}</h1></div><div class="top-s"><p>${sub}</p>${extra}</div></header><div class="cut" aria-hidden="true"></div>`;
export const tabs = (list, on, label) => `<div class="tabs" role="tablist" aria-label="${label}">${list.map(([h, t]) => `<a role="tab" href="${h}" aria-selected="${h === on}">${t}</a>`).join('')}</div>`;
export const need = v => v ? `<a class="lv" href="#/craft/${v[0]}">${CR[v[0]] || ''} ${ROM[v[1]]}</a>` : '';
export const CR = { smith: 'Кузнец', farmer: 'Фермер', warrior: 'Воин', merchant: 'Купец', medic: 'Фельдшер', hunter: 'Охотник', lumberjack: 'Лесоруб', clockmaker: 'Часовщик', alchemist: 'Алхимик', engineer: 'Горный инженер', potter: 'Гончар', glassblower: 'Стеклодув', mason: 'Каменщик', angler: 'Рыболов', wizard: 'Волшебник', commoner: 'Простолюдин' };
/* Лист рецепта */
export function sheet(r, o = {}) {
  const st = it(r.st), slot = c => c ? `<a class="slot" href="#/item/${c[0]}" data-tip="${c[0]}" aria-label="${esc(c[1] || it(c[0]).n)}">${pic(c[0], 44)}${/×2$/.test(c[1] || '') ? '<b>2</b>' : ''}</a>` : '<i class="slot"></i>';
  const facts = [r.temp && `от ${num(r.temp, 0)} °C`, r.sec && time(r.sec), r.min && `выдержка ${num(r.min)} мин`].filter(Boolean);
  return `<article class="sheet${r.in.length > 4 ? ' many' : ''} ${r.grid ? 'has-grid' : ''}" data-r="${r.id}">
  <div class="sh-in">${r.grid ? `<div class="grid3" role="img" aria-label="Схема верстака 3 на 3">${Array.from({ length: 9 }, (_, k) => slot(r.grid[k])).join('')}</div>` : ''}<ul>${r.in.map(q => `<li>${chip(q[0], q[1], q[2], 32)}</li>`).join('') || '<li class="dim">Сырьё не нужно</li>'}</ul></div>
  <div class="sh-st"><a href="#/item/${r.st}" data-tip="${r.st}">${pic(r.st, 64)}<span>${esc(st.n)}</span></a>${r.own ? `<a class="lv" href="#/craft/${r.own}">${CR[r.own]} ${ROM[r.l] || ''}</a>` : ''}${r.spec ? `<small>${esc(r.spec)}</small>` : ''}${facts.length ? `<small>${facts.join(' · ')}</small>` : ''}</div>
  <div class="sh-out">${o.noOut ? `<a>${pic(r.out, 64)}</a>` : `<a href="#/item/${r.out}" data-tip="${r.out}">${pic(r.out, 72)}<b>${esc(it(r.out).n)}</b></a>`}<em>${r.n > 1 ? `×${r.n}` : '×1'}</em></div>
  ${r.do ? `<ol class="sh-do">${r.do.map(d => `<li>${glyph(d.k)}<b>${d.n}</b> ${esc(d.t)}</li>`).join('')}</ol>` : ''}${r.note ? `<p class="sh-note">${esc(r.note)}</p>` : ''}</article>`;
}
const GL = { heat: 'M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z', beat: 'M3 5h11v5H3zM14 6h3v3h-3zM7 10h3v11H7z', mix: 'M5 3h14v3l-5 6v9H10v-9L5 6z', carve: 'M3 3h5v5H3zM10 3h5v5h-5zM3 10h5v5H3zM17 10h4v4h-4zM10 17h5v4h-5z', gears: 'M10 2h4v3l3 1 2-2 3 3-2 2 1 3h3v4h-3l-1 3 2 2-3 3-2-2-3 1v3h-4v-3l-3-1-2 2-3-3 2-2-1-3H0v-4h3l1-3-2-2 3-3 2 2 3-1zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', age: 'M5 2h14v3l-5 7 5 7v3H5v-3l5-7-5-7z', draw: 'M12 2l6 10a6 6 0 1 1-12 0z', trace: 'M3 20L8 5l5 9 4-7 4 13h-3l-2-7-3 6-5-8-3 9z', pack: 'M3 4h8v7H3zM13 4h8v7h-8zM8 13h8v7H8z' };
export const glyph = k => `<svg class="gl" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${GL[k] || GL.pack}"/></svg>`;
export const err = t => `<div class="empty"><h2>${t}</h2><p><a href="#/">Вернуться к разрезу</a> или нажмите / и найдите нужное.</p></div>`;
export const raws = () => load('recipes').then(R => { const m = {}, u = {}; R.forEach(r => { (m[r.out] ||= []).push(r); r.in.forEach(q => (u[q[0]] ||= []).push(r)) }); return { R, m, u } });
let rc; export const recipes = () => rc ||= raws();
