import { $, head, recipes as get, sheet, it, esc, CR, ROM, plural } from './lib.js';
const norm = s => s.toLowerCase().replaceAll('ё', 'е');
export async function recipes({ q, set, el }) {
  const { R } = await get(), S = Object.fromEntries('st,own,l,q,has'.split(',').map(k => [k, q.get(k) || '']));
  const cnt = {}; R.forEach(r => cnt[r.st] = (cnt[r.st] || 0) + 1); const st = Object.keys(cnt).sort((a, b) => it(a).n.localeCompare(it(b).n, 'ru')), rank = { CRAFTING_TABLE: 1 }; let n = 20;
  const list = () => R.filter(r => (!S.st || r.st === S.st) && (!S.own || r.own === S.own) && (!S.l || (r.own && r.l && r.l <= +S.l)) && (!S.q || norm(it(r.out).n + ' ' + r.out).includes(norm(S.q))) && (!S.has || r.in.some(i => norm((i[2] || it(i[0]).n) + ' ' + i[0]).includes(norm(S.has)))));
  return {
    html: head('Рецепты', 'Слева сырьё, посередине станок, справа готовое. Каждую вещь можно нажать.', 4, '<p class="cnt" id="cnt" aria-live="polite"></p>') + `<form class="filt" onsubmit="return false"><label class="f-q">Что сделать<input type="search" name="q" value="${esc(S.q)}" placeholder="Например, хлеб"></label><label>Из чего<input type="search" name="has" value="${esc(S.has)}" placeholder="Например, медь"></label>
    <label>Где<select name="st"><option value="">Любое место</option>${st.map(s => `<option value="${s}" ${S.st === s ? 'selected' : ''}>${esc(it(s).n)} (${cnt[s]})</option>`).join('')}</select></label>
    <label>Ремесло<select name="own"><option value="">Любое</option>${Object.entries(CR).filter(([k]) => R.some(r => r.own === k)).map(([k, v]) => `<option value="${k}" ${S.own === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <label>Ступень<select name="l"><option value="">Любая</option>${[1, 2, 3, 4, 5].map(l => `<option value="${l}" ${S.l == l ? 'selected' : ''}>до ${ROM[l]}</option>`).join('')}</select></label></form><div class="sheets" id="list"></div><p id="more"></p>`,
    on() {
      const go = () => { const L = list().sort((a, b) => (rank[a.st] || 0) - (rank[b.st] || 0) || a.st.localeCompare(b.st) || (a.l || 0) - (b.l || 0)); $('#cnt').textContent = `${L.length} ${plural(L.length, 'рецепт', 'рецепта', 'рецептов')}`; $('#list').innerHTML = L.slice(0, n).map(r => sheet(r)).join('') || '<div class="empty"><h2>Такого рецепта нет</h2><p>Снимите одно из условий.</p></div>'; $('#more').innerHTML = L.length > n ? `<button class="btn">Показать ещё ${Math.min(20, L.length - n)}</button>` : '' };
      go(); $('.filt').oninput = e => { S[e.target.name] = e.target.value; set(e.target.name, e.target.value); n = 20; go() }; el.onclick = e => { if (e.target.closest('#more button')) { n += 20; go() } }; return () => el.onclick = null;
    }
  };
}
