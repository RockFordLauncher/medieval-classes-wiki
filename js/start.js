import { $, $$, head, load, chip, mem, save, esc } from './lib.js';
export async function start({ el }) {
  const { start: L, commands: C } = await load('world'), n = () => L.filter(x => mem.done[x.id]).length;
  return {
    html: head('С чего начать', 'Десять шагов от голых рук до первой сделки. Отмечайте пройденное, атлас запомнит место.', 0, `<div class="prog" role="progressbar" aria-label="Пройдено" aria-valuemin="0" aria-valuemax="${L.length}"><i></i></div><p class="cnt" id="cnt"></p>`) +
      `<div class="path">${L.map((s, i) => `<section class="leg" id="s-${s.id}"><button data-s="${s.id}" aria-label="Шаг ${i + 1}. Отметить пройденным">${i + 1}</button><h2>${s.n}</h2><div class="leg-b${s.items.length ? '' : ' one'}"><div><p>${esc(s.t)}</p><ul class="how">${s.how.map(h => `<li>${esc(h)}</li>`).join('')}</ul>${(s.see || []).map(([h, t]) => `<p><a href="${h}">${t}</a></p>`).join('')}</div>${s.items.length ? `<div class="flow">${s.items.map(i => chip(i, 0, 0, 52)).join('')}</div>` : ''}</div></section>`).join('')}</div>
      <section class="sec"><h2>Команды на каждый день</h2><div class="scroll"><table><tbody>${C.map(([a, b]) => `<tr><td><code>${esc(a)}</code></td><td>${b}</td></tr>`).join('')}</tbody></table></div></section>`,
    on() {
      const up = () => { $('.prog i').style.width = n() / L.length * 100 + '%'; $('.prog').setAttribute('aria-valuenow', n()); $('#cnt').textContent = n() === L.length ? 'Все шаги пройдены. Дальше путь ведёт ваше ремесло.' : `Пройдено ${n()} из ${L.length}`; L.forEach(s => { const e = $('#s-' + s.id), k = !!mem.done[s.id]; e.classList.toggle('ok', k); e.firstChild.setAttribute('aria-pressed', k) }) };
      up(); el.onclick = e => { const b = e.target.closest('.leg>button'); if (!b) return; mem.done[b.dataset.s] = !mem.done[b.dataset.s]; save(); up() }; return () => el.onclick = null;
    }
  };
}
