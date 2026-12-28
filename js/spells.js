import { $, $$, head, load, pic, chip, num, ROM, mem, esc, calm } from './lib.js';
/* Ткацкий стан: нити идут сверху вниз, формы поперёк. На каждом пересечении своё заклинание */
export async function spells({ q, set, el, id }) {
  const M = await load('magic'), T = Object.fromEntries(M.threads.map(t => [t.id, t])), F = Object.fromEntries(M.forms.map(f => [f.id, f])), B = M.balance;
  let [f, t] = (id || q.get('s') || 'bolt_fire').split('_'), L = +q.get('l') || 1; if (!F[f] || !T[t]) [f, t] = ['bolt', 'fire'];
  const lvl = () => Math.max(F[f].level, T[t].level), W = 7, CX = 260, CY = 235, R0 = 170, pt = k => { const a = k / W * 6.283 - 1.571; return [CX + R0 * Math.cos(a), CY + R0 * Math.sin(a)] }, ord = M.threads.map(x => x.id);
  const card = () => {
    const [n, d] = M.weaves[t][f], l = Math.max(L, lvl()), x = F[f], dmg = x.damage * (1 + B.level_power * (l - 1));
    return `<div class="sp-pic">${pic(`mg_${f}_${t}`, 200, 1)}</div><div><p class="crumb">${x.n} · ${T[t].n}</p><h2>${n}</h2><p class="lead">${esc(d)}</p><dl class="facts"><div><dt>Ступень</dt><dd>${ROM[lvl()]}</dd></div><div><dt>Эфир</dt><dd>${x.cost}</dd></div>${x.star ? `<div><dt>Звёздная искра</dt><dd>${x.star}</dd></div>` : ''}<div><dt>Пауза</dt><dd>${num(x.pause)} с</dd></div><div><dt>Урон на ${ROM[l]}</dt><dd>${num(dmg)}</dd></div></dl><p class="plain">${esc(x.t)} ${esc(T[t].t)}</p></div>`;
  };
  const reac = () => { const L = M.reactions.filter(r => r.a === t || r.b === t); return `<h3>${T[t].n} по чужому следу</h3><ul class="rx">${L.map(r => { const o = r.a === t ? r.b : r.a; return `<li><i style="background:${T[o].color}"></i><div><b>${r.n}</b> <span>и ${T[o].n.toLowerCase()}, урон +${Math.round(r.k * 100)} %</span><br>${esc(r.t)}</div></li>` }).join('')}</ul>` };
  return {
    t: id ? M.weaves[t][f][0] : 0, html: head('Чары', 'Заклинание сплетают из нити и формы. Семь нитей и шесть форм дают 42 плетения.', 24) + `
    <div class="loom" role="grid" aria-label="Заклинания: формы по строкам, нити по столбцам"><div class="lm-r" role="row"><span role="columnheader"></span>${M.threads.map(x => `<span class="lm-t" role="columnheader" style="--t:${x.color}"><b>${x.n}</b><small>с ${ROM[x.level]}</small></span>`).join('')}</div>
    ${M.forms.map(y => `<div class="lm-r" role="row"><span class="lm-f" role="rowheader"><b>${y.n}</b><small>с ${ROM[y.level]} · ${y.cost} эфира</small></span>${M.threads.map(x => `<button role="gridcell" data-f="${y.id}" data-t="${x.id}" style="--t:${x.color}" aria-label="${M.weaves[x.id][y.id][0]}">${pic(`mg_${y.id}_${x.id}`, 64)}<span>${M.weaves[x.id][y.id][0]}</span></button>`).join('')}</div>`).join('')}</div>
    <section class="sp" id="sp" aria-live="polite"></section><label class="sp-l">Ступень волшебника <b id="ln"></b><input type="range" min="1" max="5" value="${L}" list="lvls"></label>
    <section class="sec rxs"><div><h2>Реакции</h2><p>Каждый удар оставляет след нити на ${B.mark_seconds} с. Ударьте по следу другой нитью, и урон вырастет. Нажмите нить, чтобы увидеть её пары.</p>
    <svg viewBox="0 0 520 470" class="hept" role="group" aria-label="Пары нитей">${M.reactions.map(r => { const a = pt(ord.indexOf(r.a)), b = pt(ord.indexOf(r.b)); return `<path data-a="${r.a}" data-b="${r.b}" d="M${a}L${b}" stroke-width="${2 + r.k * 7}"/>` }).join('')}${M.threads.map((x, k) => { const [a, b] = pt(k); return `<g data-t="${x.id}" role="button" tabindex="0" aria-label="${x.n}"><path d="M${a} ${b - 34}l30 17v34l-30 17-30-17v-34z" fill="${x.color}"/><text x="${a}" y="${b + 7}" text-anchor="middle">${x.n}</text></g>` }).join('')}</svg></div><div id="rx"></div></section>
    <section class="sec notes">${M.cards.map(c => `<article><h3>${esc(c.title)}</h3><ul class="how">${c.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ul>${c.items?.length ? `<div class="flow">${c.items.map(i => chip(i)).join('')}</div>` : ''}</article>`).join('')}</section>`,
    on() {
      const up = () => { $('#sp').innerHTML = card(); $('#sp').style.setProperty('--t', T[t].color); $('#ln').textContent = ROM[L]; $('#rx').innerHTML = reac(); $$('.loom button').forEach(b => { b.setAttribute('aria-selected', b.dataset.f === f && b.dataset.t === t); b.classList.toggle('line', b.dataset.f === f || b.dataset.t === t); b.classList.toggle('far', L < Math.max(F[b.dataset.f].level, T[b.dataset.t].level)) }); $$('.hept path[data-a]').forEach(p => { const k = p.dataset.a === t || p.dataset.b === t; p.classList.toggle('on', k); p.style.stroke = k ? T[p.dataset.a === t ? p.dataset.b : p.dataset.a].color : '' }); $$('.hept g').forEach(g => g.classList.toggle('on', g.dataset.t === t)) };
      if (id) L = Math.max(L, lvl()), $('.sp-l input').value = L; up(); if (id) requestAnimationFrame(() => $('#sp').scrollIntoView({ block: 'center' }));
      $('.sp-l input').oninput = e => { L = +e.target.value; set('l', L > 1 ? L : ''); up() };
      el.onclick = e => { const b = e.target.closest('[data-f]'), g = e.target.closest('.hept g'); if (b) { f = b.dataset.f; t = b.dataset.t; if (!id) set('s', `${f}_${t}`); up(); if (innerWidth < 820) $('#sp').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'nearest' }) } if (g) { t = g.dataset.t; up() } };
      el.onkeydown = e => { const g = e.target.closest?.('.hept g'), b = e.target.closest?.('.loom button'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t = g.dataset.t; up() } if (b) { const A = $$('.loom button'), k = A.indexOf(b), n = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key]; if (n && A[k + n]) { e.preventDefault(); A[k + n].focus() } } };
      return () => { el.onclick = el.onkeydown = null };
    }
  };
}
export const spell = spells;
