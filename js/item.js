import { $, $$, src, load, it, pic, chip, lnk, esc, num, sheet, recipes, mem, toggle, see, CR, ROM, err, DB, cap, plural } from './lib.js';
import { view } from './view3d.js';
const FAM = { heat: 'горячий', wood: 'деревянный', stone: 'каменный', fine: 'точный', none: 'общий' };
export async function item({ id }) {
  const e = DB.by[id]; if (!e) return { html: err('Такой вещи в атласе нет'), t: 'Не найдено' };
  const [F, { m, u, R }, C] = await Promise.all([load('full'), recipes(), load('crafts')]), f = F[id] || {}, made = m[id] || [], used = u[id] || [], jobs = e.k === 'block' ? R.filter(r => r.st === id) : [];
  const said = (f.d || []).join(' ').toLowerCase(), lore = (f.lore || []).filter(x => !/^(Станок|Цех):|· \d+ ?%$/.test(x) && !said.includes(x.toLowerCase().replace(/\.$/, '')));
  const out = [...new Set(used.map(r => r.out))].filter(i => i !== id), proj = (f.proj || []).map(k => C.projects.find(p => p.id === k));
  const like = DB.list.filter(x => x.c === e.c && x.i !== id && x.k !== 'raw' && (x.n.split(/[ ·]/)[0] === e.n.split(/[ ·]/)[0] || (e.o && x.o === e.o))).slice(0, 8);
  const st = [f.attr?.attack_damage && ['Урон', num(f.attr.attack_damage + 1)], f.attr?.attack_speed && ['Ударов в секунду', num(4 + f.attr.attack_speed)], f.attr?.armor && ['Защита', num(f.attr.armor)], f.attr?.armor_toughness && ['Стойкость брони', num(f.attr.armor_toughness)], f.attr?.knockback_resistance && ['Устойчивость к отбрасыванию', num(f.attr.knockback_resistance * 100) + ' %'], f.dur && ['Прочность', num(f.dur, 0)], f.charges && ['Зарядов при качестве 50 %', f.charges], f.stack && e.k !== 'raw' && ['В стопке', f.stack], f.fam && FAM[f.fam] && ['Род станка', FAM[f.fam]]].filter(Boolean);
  const fav = mem.fav.includes(id), cmp = mem.cmp.includes(id);
  const kinds = {}; jobs.forEach(r => (kinds[r.l || 0] ||= []).push(r));
  see(id);
  return {
    t: e.n, s: e.k === 'raw' ? 'town' : e.k === 'block' ? 'stone' : e.c === 'Чары' ? 'sky' : e.c === 'Трофеи Карса' ? 'core' : 'stone',
    html: `<article class="item"><section class="stand" id="stand">${e.m ? '' : `<img class="v-flat" src="${src(id)}" alt="${esc(e.n)}">`}</section>
    <div class="about"><p class="crumb"><a href="#/${e.k === 'block' ? 'blocks' : 'items'}?c=${encodeURIComponent(e.c)}">${esc(e.c)}</a>${e.o ? ` · <a href="#/craft/${e.o}">${CR[e.o]}</a>` : ''}</p><h1>${esc(e.n)}</h1>
    <p class="lead">${(F[id]?.d || [e.d]).map(esc).join(' ')}</p>${lore.length && e.k !== 'raw' ? `<blockquote>${lore.map(esc).join('<br>')}<cite>надпись на предмете</cite></blockquote>` : ''}
    ${e.l ? `<p class="gate"><b>${ROM[e.l[1]]}</b><span>Чисто делает <a href="#/craft/${e.l[0]}">${CR[e.l[0]].toLowerCase()}</a> с ${ROM[e.l[1]]} ступени.${/clockmaker|wizard/.test(e.l[0]) ? ' Другим это ремесло не даётся.' : ''}</span></p>` : ''}
    ${st.length ? `<dl class="facts">${st.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}
    <div class="acts"><button data-a="fav" aria-pressed="${fav}">${fav ? 'На полке' : 'На полку'}</button><button data-a="cmp" aria-pressed="${cmp}">${cmp ? 'В сравнении' : 'Сравнить'}</button>${made.length ? `<a class="btn" href="#/calc/raw?i=${id}">Сколько сырья нужно</a>` : ''}<button data-a="url">Ссылка</button></div></div></article>
    ${f.how?.length || made.length ? `<section class="sec"><h2>Как получить</h2>${f.how?.length ? `<ol class="how">${f.how.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}<div class="sheets">${made.slice(0, 4).map(r => sheet(r, { noOut: 1 })).join('')}</div>${made.length > 4 ? `<details class="rest"><summary>Ещё ${made.length - 4} ${plural(made.length - 4, 'способ', 'способа', 'способов')}</summary><div class="sheets">${made.slice(4).map(r => sheet(r, { noOut: 1 })).join('')}</div></details>` : ''}</section>` : `<section class="sec"><h2>Как получить</h2><p class="plain">${e.k === 'raw' ? 'Добывают или делают как в обычной игре.' : 'Способ получения в данных плагина не описан.'}</p></section>`}
    ${f.use?.length ? `<section class="sec"><h2>Как применять</h2><ul class="how">${f.use.map(s => `<li>${esc(s)}</li>`).join('')}</ul>${f.kit ? `<p class="plain">Исправность возвращает ${lnk(f.kit)}.</p>` : ''}</section>` : ''}
    ${jobs.length ? `<section class="sec"><h2>Что здесь делают</h2>${Object.entries(kinds).map(([l, a]) => `<div class="jobs">${+l ? `<b class="rn">${ROM[l]}</b>` : ''}<div class="flow">${[...new Map(a.map(r => [r.out, r])).values()].map(r => chip(r.out, 0, 0, 48)).join('')}</div></div>`).join('')}</section>` : ''}
    ${out.length || proj.length ? `<section class="sec"><h2>Куда идёт</h2><div class="flow big">${out.slice(0, 24).map(i => chip(i, 0, 0, 56)).join('')}</div>${out.length > 24 ? `<details class="rest"><summary>Показать все ${out.length}</summary><div class="flow">${out.slice(24).map(i => chip(i)).join('')}</div></details>` : ''}${proj.length ? `<p class="plain">Нужна общим стройкам: ${proj.map(p => `<a href="#/town?p=${p.id}">${esc(p.n)}</a>`).join(', ')}.</p>` : ''}</section>` : ''}
    ${like.length ? `<section class="sec"><h2>Рядом на полке</h2><div class="flow">${like.map(x => chip(x.i)).join('')}</div></section>` : ''}<p class="code">Код предмета для поиска: <code>${id}</code></p>`,
    on(el) {
      let off; if (e.m) view($('#stand'), id, e.n).then(o => off = o);
      el.onclick = ev => { const b = ev.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'url') { navigator.clipboard?.writeText(location.href).then(() => b.textContent = 'Скопировано', () => b.textContent = 'Скопируйте из адресной строки'); return } const on = toggle(a, id, a === 'cmp' ? 4 : 200); b.setAttribute('aria-pressed', on); b.textContent = a === 'fav' ? on ? 'На полке' : 'На полку' : on ? 'В сравнении' : 'Сравнить' };
      return () => { off?.(); el.onclick = null };
    }
  };
}
