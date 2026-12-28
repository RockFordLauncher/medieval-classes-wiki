/* Цеховая экономика: данные и страницы. Подключается между data.js и app.js. */
(() => {
  const T = window.VS_TRADES, D = window.VS_DATA;
  Object.assign(D.items, T.items);
  D.recipes.push(...T.recipes);
  const ids = Object.keys(T.items);
  D.images.push(...ids); D.renderedImages.push(...ids);
  const ROM = ["","I","II","III","IV","V","VI","VII"];
  const icon = c => ({smith:"smith_hammer",farmer:"prime_grain",warrior:"steel_sword",merchant:"trade_crate",medic:"surgery_kit",hunter:"antler",lumberjack:"timber_hard",clockmaker:"clock_movement",alchemist:"vitriol",engineer:"survey_rods",potter:"glazed_jar",glassblower:"vial_set",mason:"ashlar",angler:"fish_cold",wizard:"return_seal"})[c];
  const name = i => D.items[i]?.name || i;
  const has = new Set(D.images);
  const file = i => has.has(i) ? i : has.has("mc_"+i) ? "mc_"+i : i.startsWith("gui_") ? i : "";
  const pic = (i,s=28) => !file(i) ? "" : `<img src="img/${file(i)}.png" width="${s}" height="${s}" alt="" loading="lazy">`;
  const chip = (i,n,label) => D.items[i] ? `<button class="tr-chip" data-open-item="${i}">${pic(i)}<span>${label||name(i)}${n?` ×${n}`:""}</span></button>` : `<span class="tr-chip plain">${pic(i)}${label||i}${n?` ×${n}`:""}</span>`;
  const list = a => `<ol>${a.map(x=>`<li>${x}</li>`).join("")}</ol>`;
  const prof = c => `<button class="tr-prof" data-guide="class_${c}">${pic(icon(c),24)}${T.ru[c]}</button>`;

  /* Способ изготовления: сырьё, станок, действия */
  function craft(id) {
    const r = T.rec[id];
    return `<div class="tr-rec"><div class="tr-row"><button class="tr-chip" data-open-item="${r.st}">${pic(r.st,36)}<span><b>${name(r.st)}</b><small>${T.ru[r.owner]} · ступень ${ROM[r.l]}${r.spec?` · ${r.spec}`:""}</small></span></button></div>
      <div class="tr-row">${r.in.map(([i,n,l])=>chip(i,n,l)).join("")}<b class="tr-arrow">➜</b>${chip(r.out,r.n)}</div>
      <ol class="tr-steps">${r.do.map(([k,t])=>`<li><b>${k}.</b> ${t}</li>`).join("")}</ol></div>`;
  }
  function itemExtra(id) {
    const it = T.items[id]; if (!it?.craft?.length) return "";
    const block = id.startsWith("block_");
    return `<div class="modal-section"><h4>${block?"Что делает станок":"Как сделать"}</h4>${it.craft.map(craft).join("")}</div>`;
  }

  /* Руководство профессии от первой ступени до последней */
  function guide(c) {
    const g = T.guides[c]; if (!g) return "";
    const partners = (a,dir) => a.map(e=>`<div class="tr-link">${prof(e.c)}<div>${e.items.slice(0,8).map(i=>chip(i)).join("")}</div></div>`).join("");
    return `<div class="hero"><h1>${g.name}</h1><p>${g.why}</p></div>
      <div class="codex">
        <article class="card"><h3>Первые 30 минут</h3>${list(g.first)}</article>
        <article class="card"><h3>Работа в поле</h3>${list(g.field)}${g.raw.length?`<div class="tr-row">${g.raw.map(i=>chip(i)).join("")}</div>`:""}</article>
        <article class="card"><h3>Через 10 часов</h3><p>${g.ten}</p><h3>Через 50 часов</h3><p>${g.fifty}</p></article>
        <article class="card"><h3>Специализация с III ступени</h3>${g.specs.map(s=>`<p>${pic("gui_spec_"+s.a,24)} <b>${s.n}.</b> ${s.t}</p>`).join("")}<h3>Услуги</h3><ul>${g.services.map(s=>`<li>${s}</li>`).join("")}</ul></article>
      </div>
      <h2 class="sec-title">Испытания: что засчитывается</h2><div class="card"><ul><li><b>Разные изделия цеха.</b> Засчитывается вид вещи, а не число: десять одинаковых идут за одну.</li><li><b>Лучшее качество.</b> Нужна хотя бы одна вещь с таким качеством. Больше всего решает точность.</li><li><b>${g.feat}.</b> ${g.help.join(" ")}</li><li><b>Товары других цехов.</b> Делайте вещи, в рецепт которых входит товар другой профессии. Каждая новая профессия засчитывается один раз.</li><li><b>Отдано другим.</b> Выполненные чужие заказы и вклад в общие стройки. Вместо этого можно сделать больше изделий самому.</li></ul><p>Свой счёт по каждой цели: команда /craft, значок испытания.</p></div>
      <h2 class="sec-title">Путь по ступеням</h2>
      ${g.levels.map(l=>`<details class="card tr-level" ${l.l<3?"open":""}><summary><b>${ROM[l.l]}</b> ${l.tip}</summary>
        ${l.trial.length?`<p class="tr-trial">Испытание перед повышением: ${l.trial.join("; ")}.</p>`:""}
        <div class="tr-row">${l.stations.concat(l.bench).map(s=>chip(s)).join("")}</div><div class="tr-row">${l.new.map(n=>chip(n.id,0,name(n.id)+(n.spec?` · ${n.spec}`:""))).join("")||"<span>Новых рецептов нет, растёт качество.</span>"}</div></details>`).join("")}
      <h2 class="sec-title">Кто покупает</h2>${partners(g.sell)}
      <h2 class="sec-title">Что нужно от других</h2>${partners(g.buy)}
      <div class="codex"><article class="card"><h3>Если такого мастера нет</h3><p>${g.gone}</p></article><article class="card"><h3>После последней ступени</h3><p>${g.max}</p></article></div>`;
  }

  /* Карта взаимозависимостей */
  let pick = "", mode = "out", good = "";
  const P = Object.keys(T.ru);
  function map() {
    const R = 235, C = 300, at = c => { const a = P.indexOf(c)/P.length*Math.PI*2-Math.PI/2; return [C+R*Math.cos(a),C+R*Math.sin(a)]; };
    const shown = pick ? T.edges.filter(e=>mode==="out"?e.from===pick:e.to===pick) : T.edges;
    const near = new Set(shown.flatMap(e=>[e.from,e.to]));
    const line = e => { const [x,y]=at(e.from),[X,Y]=at(e.to),mx=(x+X)/2*.72+C*.28,my=(y+Y)/2*.72+C*.28,dx=X-mx,dy=Y-my,l=Math.hypot(dx,dy),ex=X-dx/l*33,ey=Y-dy/l*33;
      return `<path d="M${x},${y}Q${mx},${my} ${ex},${ey}" class="${pick?"on":""}" style="stroke-width:${pick?1.5+Math.min(4,e.items.length*.7):1}" marker-end="url(#arr)"><title>${T.ru[e.from]} → ${T.ru[e.to]}: ${e.items.map(name).join(", ")}</title></path>`; };
    return `<svg viewBox="0 0 600 600" class="tr-map" role="img" aria-label="Карта связей профессий"><defs><marker id="arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="${pick?4:6}" markerHeight="${pick?4:6}" orient="auto"><path d="M0,0L8,4L0,8z" fill="#e09a44"/></marker></defs>
      ${shown.map(line).join("")}
      ${P.map(c=>{const [x,y]=at(c);return `<g class="node ${c===pick?"sel":""} ${pick&&!near.has(c)?"dim":""}" data-node="${c}" tabindex="0" role="button" aria-label="${T.ru[c]}"><circle cx="${x}" cy="${y}" r="30"/><image href="img/${icon(c)}.png" x="${x-20}" y="${y-20}" width="40" height="40"/><text x="${x}" y="${y+45}">${T.ru[c]}</text></g>`}).join("")}</svg>`;
  }
  function side() {
    if (!pick) return `<p>Нажмите на профессию. Стрелка идёт от поставщика к покупателю, толщина показывает число товаров.</p><p>Всего связей: <b>${T.edges.length}</b>. Меньше трёх поставщиков или покупателей нет ни у кого.</p>`;
    const es = T.edges.filter(e=>mode==="out"?e.from===pick:e.to===pick);
    return `<h3>${T.ru[pick]}: ${mode==="out"?"кому поставляет":"у кого покупает"}</h3><div class="tr-row"><button class="plan-jump" data-mode="${mode==="out"?"in":"out"}">${mode==="out"?"Показать закупки":"Показать продажи"}</button><button class="plan-jump" data-node="">Все связи</button><button class="plan-jump" data-guide="class_${pick}">Руководство ↗</button></div>
      ${es.map(e=>`<div class="tr-link">${prof(mode==="out"?e.to:e.from)}<div>${e.items.map(i=>chip(i)).join("")}</div></div>`).join("")}`;
  }
  /* Производственная цепочка выбранного товара */
  const byOut = {}; for (const [id,r] of Object.entries(T.rec)) (byOut[r.out]??=[]).push(id);
  const best = g => (byOut[g]||[]).slice().sort((a,b)=>goods(b)-goods(a))[0];
  const goods = id => T.rec[id].in.filter(([i])=>T.items[i]).length;
  function tree(g, n, depth, seen) {
    const id = seen.has(g) ? null : best(g), r = id && T.rec[id];
    const who = r ? T.ru[r.owner]+" · "+name(r.st) : T.raw[g] ? T.ru[T.raw[g]]+" · добыча" : "обычное сырьё";
    return `<li><div class="tr-node">${chip(g,n)}<small>${who}</small></div>${r&&depth<5?`<ul>${r.in.map(([i,k,l])=>T.items[i]?tree(i,k,depth+1,new Set([...seen,g])):`<li><div class="tr-node">${chip(i,k,l)}</div></li>`).join("")}</ul>`:""}</li>`;
  }
  function economy() {
    const all = Object.values(T.items).filter(i=>!i.id.startsWith("block_")&&byOut[i.id]).sort((a,b)=>a.name.localeCompare(b.name,"ru"));
    good ||= "tower_clock";
    return `<div class="hero"><h1>Карта ремёсел</h1><p>${T.count.goods} товаров, ${T.count.stations} станков и ${T.count.recipes} способов изготовления связывают пятнадцать профессий.</p></div>
      <div class="tr-split"><div id="trMap">${map()}</div><div class="card" id="trSide">${side()}</div></div>
      <h2 class="sec-title">Цепочка изделия</h2><p>Выберите товар и посмотрите весь путь от сырья. Показан способ, в котором участвует больше всего цехов.</p>
      <select id="trGood" aria-label="Изделие">${all.map(i=>`<option value="${i.id}" ${i.id===good?"selected":""}>${i.name}</option>`).join("")}</select>
      <div class="card tr-treebox"><ul class="tr-tree" id="trTree">${tree(good,0,0,new Set())}</ul></div>`;
  }
  const HOW = [
    ["heat","Жар","Положите топливо, ПКМ с углём в руке. Пустой рукой открывайте и закрывайте заслонку. Держите бегунок в зелёной зоне. Если отойти дальше 16 блоков, печь подождёт."],
    ["beat","Удар","Полоса появляется над панелью быстрого доступа. Нажмите ПКМ по станку, когда бегунок в золотой зоне. После каждого удара зона переезжает."],
    ["mix","Состав","Нажмите ПКМ и кладите добавки из инвентаря. Каждая меняет крепость, вязкость и чистоту. Попадите ближе к цели за восемь добавок."],
    ["carve","Резьба","Числа показывают длину вырезов подряд в ряду и столбце. Срежьте нужные клетки. Лишний срез снижает качество."],
    ["gears","Передача","Поставьте четыре шестерни на две пары осей. Произведение их отношений должно совпасть с числом на схеме."],
    ["age","Выдержка","Изделие зреет само. Станок проверяет место: сухо, темно, прохладно, дым или ночь. При плохих условиях время стоит."],
    ["draw","Вытяжка","ПКМ по верху станка тянет сильно, по боку мягко. Мягких движений три. Закончите через Shift + ПКМ до 100 %, иначе материал порвётся."],
    ["trace","Узор","Знаки загораются по очереди. Запомните порядок и повторите его."],
    ["pack","Укладка","Выберите тюки, сумма которых равна нужному весу."]];
  function process() {
    const s = n => n>0?`<b class="tr-up">+${n}</b>`:n<0?`<b class="tr-down">${n}</b>`:"0";
    return `<div class="hero"><h1>Как работают станки</h1><p>Изделие делают руками. От точности зависит качество, а от качества заряды, длительность и цена.</p></div>
      <div class="card"><h3>Порядок работы</h3>${list(["Нажмите ПКМ пустой рукой по станку и выберите изделие. Сырьё списывается сразу.","Выполните шаги. Подсказка появляется над панелью быстрого доступа.","Заберите готовое через ПКМ. Один станок ведёт одну работу.","Если сломать станок, незаконченное сырьё пропадёт, а готовое изделие выпадет. До первого шага сырьё вернётся."])}</div>
      <h2 class="sec-title">Девять приёмов</h2><div class="codex">${HOW.map(([k,n,t])=>`<article class="card"><h3>${pic("gui_spec_"+k,32)} ${n}</h3><p>${t}</p></article>`).join("")}</div>
      <h2 class="sec-title">Качество</h2><div class="card"><ul><li>Больше всего значит исполнение. Сырьё даёт почти треть оценки.</li><li>При точности ниже 25 % выход вдвое меньше.</li><li>Знакомство с изделием добавляет до 12 %.</li><li>Изношенный станок держит предел 60 %. Чините его набором своего семейства.</li><li>Уставший мастер не поднимется выше 55 %. Поешьте или отдохните.</li></ul></div>
      <h2 class="sec-title">Ступени, чужое ремесло и наставник</h2><div class="card"><ul><li>Вещь ступени N открывается только на ступени N. Это касается станков, верстака и кузницы. Список каждой ступени есть на странице профессии и в окне /class.</li><li>Рецепты I ступени чужого ремесла открыты каждому. Работа грубая: до ${T.balance.crude} % качества, в полтора раза больше сырья и вдвое больше бодрости.</li><li>II и III ступень передаёт живой мастер этой профессии, если его ступень выше вашей. Он стоит рядом, открывает <b>/craft</b>, раздел «Наставничество», и выбирает вас. Вы нажимаете «Учиться» в чате.</li><li>Один урок даёт одну ступень. Следующий урок по любому ремеслу возможен через 8 часов. Выше III ступени чужих не учат.</li><li>Часовщика и волшебника заменить нельзя. Их ремеслу не учат, транслокатор чинит только часовщик.</li><li>В кузнице медь доступна сразу, бронза после урока III ступени, железо и сталь только кузнецу. Немного железа любой получит крицей в сыродутном горне. Муку мелют со II ступени фермера, масло давят с III.</li><li>Личные станки, например стол чароплёта или прилавок, ставит только их мастер.</li></ul></div>
      <h2 class="sec-title">Ремонт станков</h2><div class="tr-row">${["refractory_lining","joinery_kit","mortar_kit","calibration_kit","station_regulator","kiln_rune"].map(i=>chip(i)).join("")}</div>
      <h2 class="sec-title">Топливо</h2><div class="tr-row">${T.fuel.map(([i,l,v])=>chip(i,0,`${l} · ${Math.round(v/12)} с огня`)).join("")}</div>
      <h2 class="sec-title">Природа веществ</h2><p>Свойства одинаковы для всех. В игре они открываются после первого применения.</p><div class="card tr-scroll"><table><thead><tr><th>Добавка</th><th>Крепость</th><th>Вязкость</th><th>Чистота</th></tr></thead><tbody>${T.essences.map(([i,l,v])=>`<tr><td>${chip(i,0,l)}</td>${v.map(n=>`<td>${s(n)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function town() {
    const m = T.balance.market;
    return `<div class="hero"><h1>Рынок и общие стройки</h1><p>Заказы работают, даже когда мастер не в сети. Стройки меняют жизнь всего поселения.</p></div>
      <div class="codex"><article class="card"><h3>Доска заказов</h3>${list(["Поставьте доску и нажмите ПКМ. Выберите товар, количество, качество и цену.",`Монеты уходят в залог. Сбор ${Math.round(m.listing_fee*100)} %. Заказ живёт ${m.order_days} дней, одновременно можно держать ${m.max_orders}.`,"Любой игрок сдаёт товар. Плата приходит сразу, товар ждёт заказчика на доске.","Остаток залога возвращается после отмены или срока."])}<div class="tr-row">${chip("block_order_board")}</div></article>
      <article class="card"><h3>Городской спрос</h3>${list(["Каждый день город покупает свой набор товаров.","Цена падает с каждой проданной штукой и восстанавливается за часы.",`Общий выпуск монет ограничен: ${m.daily_mint} медяков в день на весь сервер.`,"Прейскурант показывает спрос в пути, клеймо повышает цену."])}<div class="tr-row">${chip("price_list")}${chip("guild_stamp")}</div></article>
      <article class="card"><h3>Дальний груз</h3>${list(["Купец собирает ящик с товаром.","ПКМ грузом называет адрес и направление.","Дойдите до места и нажмите ПКМ ещё раз. На дороге возможна засада."])}<div class="tr-row">${chip("sealed_cargo")}${chip("guard_token")}</div></article>
      <article class="card"><h3>Вечевой очаг</h3>${list(["Поставьте очаг в границах поселения.","Нажмите ПКМ и выберите стройку. Вклад вносит любой житель.","Готовая стройка работает неделю, затем просит содержание. Без него польза пропадает до пополнения."])}<div class="tr-row">${chip("block_town_hearth")}${chip("charter_scroll")}</div></article></div>
      <h2 class="sec-title">Стройки</h2>${Object.values(T.projects).map(p=>`<article class="card tr-level"><h3>${pic(p.icon,36)} ${p.n} · ярус ${p.tier}</h3><p>${p.t}</p><h4>Постройка</h4><div class="tr-row">${p.needs.map(([i,n])=>chip(i,n)).join("")}</div><h4>Содержание на неделю</h4><div class="tr-row">${p.upkeep.map(([i,n])=>chip(i,n)).join("")}</div></article>`).join("")}`;
  }
  function needs() {
    const by = f => Object.values(T.items).filter(f).map(i=>chip(i.id)).join("");
    return `<div class="hero"><h1>Бодрость, травмы и оснастка</h1><p>Эти нужды держат спрос на товары каждый день.</p></div><div class="codex">
      <article class="card"><h3>Бодрость</h3>${list([`Каждая работа тратит около ${T.balance.vigor.work_cost} бодрости из 100.`,`Сама она растёт на ${T.balance.vigor.regen_per_minute} в минуту. Сон, хлеб, паёк и отвар ускоряют отдых.`,`Ниже ${T.balance.vigor.tired_below} мастер устаёт, предел качества ${T.balance.vigor.tired_cap} %.`])}<div class="tr-row">${["hearth_bread","travel_ration","smoked_fillet","vigor_tonic","aged_cordial","feast_table"].map(i=>chip(i)).join("")}</div></article>
      <article class="card"><h3>Травмы</h3>${list(["Вывих от падения замедляет шаг. Нужен лубок.","Глубокая рана от сильного удара отнимает два сердца. Нужна стерильная повязка.","Ожог замедляет добычу. Нужен бальзам.","Ушиб головы без шлема портит работу. Нужен отвар.","Без лечения всё проходит за 20 минут игры."])}<div class="tr-row">${["setting_splint","sterile_dressing","burn_balm","vigor_tonic","surgery_kit","prophylactic","field_medkit"].map(i=>chip(i)).join("")}</div></article>
      <article class="card"><h3>Оснастка</h3>${list(["Возьмите оснастку в основную руку, вещь в левую. Нажмите ПКМ.","У вещи три места: основа, покрытие и печать. Одинаковые места не складываются.","Заряды тратятся в деле. Пустая оснастка исчезает, вещь остаётся."])}<div class="tr-row">${["tool_helve","harness_straps","sinew_string","riveted_plates","honing_kit","blade_venom","flywheel","oilskin_wraps","prospector_lens","ward_seal","return_seal"].map(i=>chip(i)).join("")}</div></article>
      <article class="card"><h3>Книга мастера</h3>${list(["Команда /craft открывает книгу. Туда же ведёт окно /class.","В книге видны бодрость, травмы, испытание следующей ступени и специализации.","Раздел «Все ремёсла» показывает станки и рецепты каждого цеха.","Опыт убывает при повторе одного изделия. Новое изделие, рекорд качества и помощь другим дают больше."])}</article></div>`;
  }
  const PAGES = {trades:economy,trade_process:process,trade_needs:needs,trade_town:town};
  function bind(open, go) {
    document.querySelectorAll("#contentRoot [data-node]").forEach(n=>{ const f=()=>{ pick=n.dataset.node; repaint(open,go); }; n.onclick=f; n.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){e.preventDefault();f();} }; });
    document.querySelectorAll("#contentRoot [data-mode]").forEach(n=>n.onclick=()=>{ mode=n.dataset.mode; repaint(open,go); });
    const s=document.getElementById("trGood");
    if (s) s.onchange=()=>{ good=s.value; document.getElementById("trTree").innerHTML=tree(good,0,0,new Set()); wire(open,go); };
  }
  function wire(open,go) {
    document.querySelectorAll("#contentRoot [data-open-item]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); open(b.dataset.openItem); });
    document.querySelectorAll("#contentRoot [data-guide]").forEach(b=>b.onclick=()=>go(b.dataset.guide));
  }
  function repaint(open,go) { document.getElementById("trMap").innerHTML=map(); document.getElementById("trSide").innerHTML=side(); wire(open,go); bind(open,go); }
  window.VS_TRADE_UI = {
    nav:[{id:"trades",icon:"trade_crate",label:"Карта ремёсел"},{id:"trade_process",icon:"block_grinding_wheel",label:"Станки и процессы"},{id:"trade_needs",icon:"surgery_kit",label:"Бодрость, травмы, оснастка"},{id:"trade_town",icon:"block_order_board",label:"Рынок и общие стройки"}],
    page:id=>PAGES[id]?.(), guide, itemExtra, bind };
})();
