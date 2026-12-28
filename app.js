(() => {
  const DATA = window.VS_DATA || { items: {}, recipes: [], clayPatterns: [], renderedImages: [] };
  const HAS_IMG = new Set(DATA.renderedImages || []);
  const ITEMS = DATA.items || {};

  const NAV = [
    {id:"catalog",icon:"reed_basket",label:"Справочник предметов"},
    { id: "start", icon: "firestarter", label: "1. Старт с нуля" },
    { id: "tools", icon: "steel_pickaxe", label: "2. Кирки, топоры и обвалы" },
    { id: "firepit", icon: "block_firepit_lit", label: "3. Костёр, тигель и кастрюля" },
    { id: "clay", icon: "raw_crucible", label: "4. Камень и лепка из глины" },
    { id: "armor", icon: "smith_hammer", label: "Ковка и броня · 18 схем" },
    { id: "workshops", icon: "block_mill", label: "Мастерские и приёмы" },
    { id: "metal", icon: "copper_ingot", label: "5. Металлургия и отливка" },
    { id: "wine", icon: "aqua_vitae", label: "6. Виноделие и Аква Вита" },
    { id: "homestead", icon: "block_cheese_press", label: "7. Усадьба, еда и ткачество" },
    { id: "industry", icon: "block_bloomery", label: "8. Индустрия и стекло" },
    { id: "mech", icon: "temporal_gear", label: "9. Механика и автоматизация" },
    { id: "world", icon: "block_jonas_beacon", label: "10. Мир, мобы и гильдии" },
    { id: "recipes", icon: "block_chopping_block", label: "11. Каталог крафтов" },
    { id: "gallery", icon: "block_alchemy_distiller", label: "12. Галерея и команды" },
  ];

  const CLASS_NAV = [
    { id: "class_commoner", icon: "flatbread", label: "Простолюдин" },
    { id: "class_smith", icon: "smith_hammer", label: "Кузнец" },
    { id: "class_farmer", icon: "block_mill", label: "Фермер" },
    { id: "class_warrior", icon: "steel_sword", label: "Воин" },
    { id: "class_merchant", icon: "coin_gold", label: "Купец" },
    { id: "class_medic", icon: "poultice_horsetail", label: "Фельдшер" },
    { id: "class_hunter", icon: "fur_coat", label: "Охотник" },
    { id: "class_lumberjack", icon: "block_chopping_block", label: "Лесоруб" },
    { id: "class_clockmaker", icon: "temporal_gear", label: "Часовщик" },
    { id: "class_alchemist", icon: "block_alchemy_distiller", label: "Алхимик" },
  ];

  // Rich detailed modal articles for every step, card, station, and mechanic
  const DETAILS = {
    step_class: {
      img: "temporal_gear", title: "Выбор класса и развитие", sub: "Первый шаг в мире",
      text: "В начале игры подойди к Старейшине (или введи /class) и выбери свою профессию. Каждый класс открывает свои рабочие блоки, уникальные рецепты и усиления.",
      bullets: [
        "Кузнец — каменная наковальня, домна, горн, тигель, изложницы, ковка брони и инструментов.",
        "Фермер — плодородие почвы, компост, терра прета, бочка, улей, сырный и фруктовый прессы, виноделие.",
        "Лекарь — аптекарский стол, ступка, припарки, настойки, противоядие, шина, спиртовые повязки.",
        "Купец — торговый прилавок, доска контрактов, ящик оценщика, векселя, торговля за шестерни.",
        "Воин — стойка закалки (+20% урона), боевое масло, боевой рог, стяг, метательное копьё, щит."
      ],
      tip: "Все классы получают в 1,5 раза больше опыта за игровые действия. Уровень, опыт и задания доступны через /class или /mc open progress."
    },
    step_flint: {
      img: "flint_axe", title: "Кремнёвый топор и каменный век", sub: "Первые инструменты",
      text: "Дерево нельзя срубить голыми руками или деревянным топором — нужен как минимум кремнёвый топор.",
      bullets: [
        "Возьми кремень в руку и нажми Shift+ПКМ по любому камню — откроется сетка откалывания 5×5.",
        "Срежь лишние клетки по образцу, чтобы получить кремнёвый обух топора, лезвие ножа или наконечник копья.",
        "Соедини заготовку с палкой на верстаке — получишь Кремнёвый топор, Кремнёвый нож или Кремнёвое копьё.",
        "Откалывание работает без верстака с самой первой минуты игры."
      ],
      recipes: ["flint_axe", "flint_knife", "flint_spear"]
    },
    step_firewood: {
      img: "firewood", title: "Дрова, валка деревьев и поленницы", sub: "Топливо и уголь",
      text: "2 любых одинаковых бревна перерабатываются в 8 дров (1 бревно оставлено ванильным 4 доскам для верстака!), а на колоде для дров 1 бревно даёт сразу 6 дров. Дрова можно аккуратно складывать в поленницы до 32 штук.",
      bullets: [
        "При рубке топором дерево ломается дольше (зависит от качества топора и высоты ствола), но затем падает целиком.",
        "Защита от сноса домов: полная валка срабатывает только если у ствола есть минимум 4 блока листвы.",
        "ПКМ дровами по полу — ставит поленницу (до 32 шт., 4 яруса). ПКМ пустой рукой — забирает обратно (Shift — по 4 шт.).",
        "Shift+ПКМ огнивом или горящим факелом по поленнице из 16+ дров — выжигает древесный уголь!"
      ],
      recipes: ["firewood", "block_chopping_block"]
    },
    step_firestarter: {
      img: "firestarter", title: "Начальное огниво", sub: "Первый огонь",
      text: "Классическое приспособление для добычи огня трением: дощечка, лучок и сухой трут. Позволяет разжечь костёр, факел или ямный обжиг без железа и кремня.",
      bullets: [
        "Крафт: 2 палки + трава, нитка или пшеница (в любом порядке).",
        "ПКМ с потухшим факелом в инвентаре — зажигает 1 горящий факел.",
        "ПКМ по костру, ямному обжигу или большой поленнице (16+ дров) — разжигает огонь."
      ],
      recipes: ["firestarter"]
    },
    step_torch: {
      img: "lit_torch", title: "Факелы и живой свет в руке", sub: "Освещение",
      text: "Обычный ванильный факел скрафтить нельзя. Сначала крафтится Потухший факел, который нужно зажечь от костра или начальным огнивом.",
      bullets: [
        "Горящий факел держится по 1 шт. и даёт живой динамический свет (уровень 13) в основной или второй руке.",
        "Поставленный горящий факел светит около 20 минут, потом гаснет обратно в потухший (можно снова зажечь).",
        "Факел можно ставить с Shift и со второй руки — он всегда остаётся настоящей моделью.",
        "Для вечного света используй Масляную лампу (уровень света 14) или Восковую свечу."
      ],
      recipes: ["unlit_torch", "oil_lamp", "candle_wax"]
    },
    step_firepit: {
      img: "block_firepit_lit", title: "Костёр (три раздельных окна)", sub: "Плавка и готовка",
      text: "Сердце лагеря. Сверху на камни костра можно поставить либо Тигель для плавки руды, либо Глиняный горшок для варки похлёбки.",
      bullets: [
        "Окно костра: время горения, угольный жар, температура, слот посуды, слот жарки/обжига по времени и кнопка розжига/тушения.",
        "Топливо как в оригинале: дрова 24с (до 700°C), бревно 48с (700°C), др. уголь 40с (1300°C), кам. уголь 72с (1200°C), кокс 120с (1520°C).",
        "Жарка/обжиг (по времени, без мгновенной кнопки): мясо/тесто 8с (200°C), глина/кирпич 10с (450°C), камень/гладкий/стекло 12с (550–650°C), бревно → 2 др. угля 16с (350°C, Shift+ПКМ).",
        "Окно тигля в костре: до 180 ед. (4 слитка), руда, кусочки (45 = 1 слиток) и переплавка слитков, плавка 3 ед./сек (15с/слиток). Для меди/бронзы нужен уголь!",
        "Окно кастрюли в костре: 2–4 ингредиента, процент и таймер варки (при ≥180°C ~25 сек) → 4 порции рагу."
      ],
      recipes: ["block_firepit"]
    },
    tree_felling: {
      img: "copper_axe", title: "Медленная полная валка деревьев", sub: "Правила рубки",
      text: "В отличие от обычного Minecraft, срубание ствола требует реального времени, зато за один подход падает всё дерево целиком.",
      bullets: [
        "Голой рукой и деревянным топором дерево не ломается вообще.",
        "Кремнёвый топор — самый медленный (~3× дольше), медный (~2.3×), бронзовый (~1.8×), железный (~1.4×), стальной — самый быстрый.",
        "Высокие деревья (ели, дубы) рубятся дольше низких берёз.",
        "При падении выпадают все брёвна ствола (до 120 шт.), а прочность топора тратится щадяще (не больше 10 за дерево)."
      ],
      recipes: ["flint_axe"]
    },
    cave_ins: {
      img: "block_support_beam", title: "Реальные обвалы в шахтах", sub: "Опасность ниже Y = 0",
      text: "Глубоко под землёй (ниже высоты 0) порода нестабильна. Без крепления потолок может обрушиться прямо на голову.",
      bullets: [
        "При добыче камня или сланца ниже Y = 0 есть шанс настоящего обвала: 1–4 блока потолка превращаются в падающие глыбы.",
        "Игрок получает 2.5 HP урона от обвала, краткое замедление и тьму; вокруг летят пыль и грохот.",
        "Шахтная подпорка полностью предотвращает любые обвалы в радиусе 7 блоков вокруг себя."
      ],
      recipes: ["block_support_beam"]
    },
    tongs_crucible: {
      img: "copper_tongs", title: "Клещи для тигеля (3 вида) и ручной разлив", sub: "Деревянные (25) • Медные (90) • Железные (260)",
      text: "Большой блок тигеля убран — плавка идёт только в маленьком глиняном тигле на костре. Чтобы снять горячий тигель и вручную разлить металл по формам, нужны клещи. Для старта до железа сделай деревянные!",
      bullets: [
        "Деревянные клещи (палки + нитка) — прочность 25 использований.",
        "Медные клещи (медные слитки + палки) — прочность 90 использований.",
        "Железные клещи (железные слитки + палки) — прочность 260 использований.",
        "Если металл или тигель горячее 250–320°C, без клещей ты получишь ожог. Каждое снятие горячего тигеля и каждый разлив тратит 1 ед. прочности.",
        "Пустой тигель снимите пустой рукой через Shift + ПКМ. Чтобы отделить пустой сосуд от клещей, нажмите Shift + ПКМ в воздухе. Наполненный снимите клещами. Тигель остаётся в захвате и занимает один слот вместе с клещами. ПКМ по изложнице или любой из 9 литейных форм заливает расплав вручную."
      ],
      recipes: ["wooden_tongs", "copper_tongs", "smith_tongs"]
    }
  };

  const VANILLA_NAME = {
    OAK_LOG: "Любое бревно", SPRUCE_LOG: "Еловое бревно", BIRCH_LOG: "Берёзовое бревно",
    OAK_PLANKS: "Дуб. доски", SPRUCE_PLANKS: "Елов. доски", DARK_OAK_PLANKS: "Тёмн. доски",
    COBBLESTONE: "Булыжник", SMOOTH_STONE: "Гладк. камень", STONE: "Камень", BRICKS: "Кирпич",
    IRON_INGOT: "Железо", COPPER_INGOT: "Медь", GOLD_INGOT: "Золото", GOLD_NUGGET: "Кус. золота",
    EMERALD: "Изумруд", AMETHYST_SHARD: "Аметист", QUARTZ: "Кварц", REDSTONE: "Редстоун",
    PRISMARINE_CRYSTALS: "Призмарин", GLASS: "Стекло", GLASS_BOTTLE: "Бутылка", GLASS_PANE: "Стекл. панель",
    STICK: "Палка", STRING: "Нитка", SHORT_GRASS: "Трава", WHEAT: "Пшеница", HAY_BLOCK: "Сено",
    WHITE_WOOL: "Бел. шерсть", RED_WOOL: "Красн. шерсть", BLUE_WOOL: "Син. шерсть",
    LEATHER: "Кожа", LEATHER_CHESTPLATE: "Кож. куртка", LEATHER_HELMET: "Кож. шлем",
    LEATHER_BOOTS: "Кож. ботинки", PAPER: "Бумага", BOOK: "Книга", FEATHER: "Перо",
    BLUE_DYE: "Син. краска", YELLOW_DYE: "Жёлт. краска", BONE_MEAL: "Кост. мука",
    BRICK: "Кирпич", BRICKS: "Кирпичный блок", SMOOTH_STONE: "Гладкий камень", GLOWSTONE_DUST: "Светопыль",
    SAND: "Песок", CLAY_BALL: "Глина", FLINT: "Кремень", CHARCOAL: "Древ. уголь",
    COAL: "Уголь", GUNPOWDER: "Порох", SUGAR: "Сахар", EGG: "Яйцо",
    COOKED_BEEF: "Жар. говядина", SWEET_BERRIES: "Ягоды", HONEY_BOTTLE: "Мёд",
    HONEYCOMB: "Соты", WATER_BUCKET: "Вода", BUCKET: "Ведро", MILK_BUCKET: "Молоко",
    ICE: "Лёд", BARREL: "Бочка", CHEST: "Сундук", HOPPER: "Воронка", FURNACE: "Печь",
    CAULDRON: "Котёл", LADDER: "Лестница", COMPASS: "Компас", IRON_SWORD: "Жел. меч",
    OAK_BUTTON: "Кнопка", DIRT: "Земля", BOWL: "Миска", DANDELION: "Одуванчик",
    POPPY: "Мак", FERN: "Папоротник", COD: "Треска", SALMON: "Лосось",
    GLISTERING_MELON_SLICE: "Сверк. арбуз", GOLDEN_CARROT: "Зол. морковь",
  };

  const TRADE=window.VS_TRADE_UI;
  const books=DATA.guides;
  for(const [id,b] of Object.entries(books)){
    const nav={id,label:b.label,icon:b.icon};
    if(id.startsWith("class_")) CLASS_NAV.push(nav);
    else NAV.splice(2,0,nav);
  }
  NAV.splice(1,0,...TRADE.nav);
  const guideLink=(key,label=books[key]?.label||NAV.find(n=>n.id===key)?.label||"Инструкция")=>
    `<button class="plan-jump" data-guide="${key}">${label} ↗</button>`;
  function guidePage(key){
    const b=books[key];
    let html=hero(b.label,b.sub);
    html+='<div class="codex">'+b.cards.map(c=>`<article class="card"><h3>${c.title}</h3>
      <ol>${c.steps.map(s=>'<li>'+s+'</li>').join('')}</ol>${c.items.map(jump).join(" ")}</article>`).join("")+'</div>';
    if(b.table)html+='<h2 class="sec-title">Сроки без охлаждения</h2><div class="card">'+b.table.map(([name,time])=>`<div class="shelf"><span>${name}</span><b>${time}</b></div>`).join("")+'</div>';
    if(b.spells){
      html+='<h2 class="sec-title">Реакции нитей</h2><p>Ударьте одной нитью, затем другой, пока держится след. Порядок не важен.</p><div class="codex reacts">'+b.reactions.map(r=>`<article class="card react" style="--a:${r.ca};--b:${r.cb}"><small><i>${r.a}</i> + <i>${r.b}</i> · урон +${r.bonus} %</small><h3>${r.name}</h3><p>${r.text}</p></article>`).join("")+'</div>';
      html+='<h2 class="sec-title">Книга плетений · 42 заклинания</h2><p>В игре строка книги это форма, столбец нить. Урон указан на первой ступени до защиты, каждая следующая ступень добавляет 16 %.</p>';
      b.forms.forEach(f=>{
        const own=b.spells.filter(s=>s.form===f.n), x=own[0];
        html+=`<h3 class="sec-title">${f.n}</h3><p>${f.t} Эфир ${x.cost}${x.star?", звёздная искра "+x.star:""}. Пауза ${x.seconds} с. Урон ${x.damage}.</p><div class="codex">`;
        own.forEach(s=>{html+=`<article class="card spell weave" id="spell-${b.spells.indexOf(s)}" style="--a:${s.color}"><img src="img/${s.img}.png" alt=""><small>${s.thread} · ступень ${s.tier}</small><h3>${s.name}</h3><p>${s.text}</p></article>`});
        html+='</div>';
      });
    }
    return html;
  }
  function matchesGuides(words){
    if(!words[0])return "";
    const match=s=>words.every(w=>normal(s).includes(w));
    let hits=[];
    for(const [id,b] of Object.entries(books)){
      if(match(b.label+" "+b.sub+" "+b.cards.map(c=>c.title+" "+c.steps.join(" ")).join(" ")))hits.push(guideLink(id));
      b.spells?.forEach((s,i)=>{if(match(s.name+" "+s.text+" "+s.thread+" "+s.form))hits.push(`<button class="plan-jump" data-guide="${id}" data-spell="${i}">${s.name} · ${s.form}</button>`)});
    }
    return hits.length?'<h3>Руководства и чары</h3>'+hits.join(" "):"";
  }
  let activePage = [...NAV,...CLASS_NAV].some(n=>n.id===location.hash.slice(1)) ? location.hash.slice(1) : "start";
  let selectedClayIdx = 3; // bowl (nice curved layers!)
  let selectedClayLayer = 2;
  let clayYaw = 0.72;
  let clayAnimTimer = null;
  let recipeFilter = "all";

  function itemName(id) {
    return (ITEMS[id] && ITEMS[id].name) || id;
  }

  const images=new Set(DATA.images);
  const fallback=mat=>images.has("mc_"+mat)?"mc_"+mat:
    mat==="CRAFTING_TABLE"?"block_herbal_table":
    mat?.startsWith("GOLDEN_")?"forged_part_gold_"+mat.slice(7).toLowerCase():"mc_PAPER";
  function imgTag(id, matFallback = null) {
    if (id && images.has(id)) return `<img src="img/${id}.png" alt="${itemName(id)}" />`;
    const metaMat = id && ITEMS[id] ? ITEMS[id].mat : null;
    const mat = matFallback || metaMat;
    if (mat) return `<img src="img/${fallback(mat)}.png" alt="${VANILLA_NAME[mat] || mat}" />`;
    return `<img src="img/mc_SUGAR.png" alt="${itemName(id)}" />`;
  }

  function slotHtml(entry, isOut = false, amt = 1) {
    if (!entry) return `<div class="slot"></div>`;
    const cls = isOut ? "slot out" : "slot";
    const qty = amt > 1 ? `<span class="slot-qty">${amt}</span>` : "";
    if (entry.id && ITEMS[entry.id]) {
      const label = entry.label || itemName(entry.id);
      return `<div class="${cls}" title="${label}" data-open-item="${entry.id}">${imgTag(entry.id)}${qty}</div>`;
    }
    const metaMat = entry.id && ITEMS[entry.id] ? ITEMS[entry.id].mat : null;
    const mat = entry.mat || metaMat || (entry.id && VANILLA_NAME[entry.id] ? entry.id : null) || "SUGAR";
    const label = entry.label || (entry.id && ITEMS[entry.id] ? ITEMS[entry.id].name : null) || VANILLA_NAME[mat] || mat;
    return `<div class="${cls}" title="${label}"><img src="img/${fallback(mat)}.png" alt="${label}" />${qty}</div>`;
  }

  function renderRecipeCard(r) {
    const outLabel = itemName(r.out);
    const badge = r.type === "shaped" ? "3×3 верстак"
      : (r.type === "shapeless" ? "Без формы"
      : (r.type === "herbal" ? "Аптекарский стол" : "Костёр"));
    let left = "";
    if (r.type === "shaped") {
      left = `<div class="craft-3x3">${r.grid.map(c => slotHtml(c)).join("")}</div>`;
    } else if (r.type === "shapeless" || r.type === "herbal") {
      left = `<div class="craft-shapeless">${r.ings.map(c => slotHtml(c)).join("")}</div>`;
    } else {
      left = `<div class="craft-shapeless">${slotHtml(r.in)}</div>`;
    }
    return `
      <div class="recipe-card clickable" data-open-item="${r.out}">
        <div class="recipe-header">
          <span class="recipe-name">${outLabel}</span>
          <span class="recipe-type">${badge}</span>
        </div>
        <div class="recipe-body">
          ${left}
          <span class="arrow">➜</span>
          ${slotHtml({ id: r.out, label: outLabel }, true, r.amt || 1)}
        </div>
        ${r.effect ? `<div class="recipe-effect">${r.effect}</div>` : ""}
      </div>`;
  }

  function recipeByOut(outId) {
    const r = DATA.recipes.find(x => x.out === outId);
    return r ? renderRecipeCard(r) : "";
  }

  // Hero WITHOUT pill tags!
  function hero(title, sub) {
    return `
      <div class="hero">
        <h1>${title}</h1>
        <p>${sub}</p>
      </div>`;
  }

  function renderClayViewer() {
    const pats = DATA.clayPatterns || [];
    if (!pats.length) return `<div class="card">Нет загруженных схем.</div>`;
    const cur = pats[selectedClayIdx] || pats[0];
    if (selectedClayLayer >= cur.layers.length) selectedClayLayer = cur.layers.length - 1;
    return `
      <div class="clay-viewer">
        <div class="clay-list">
          ${pats.map((p, i) => `
            <button class="clay-btn ${i === selectedClayIdx ? "active" : ""}" data-clay-idx="${i}">
              ${imgTag(p.out)}
              <div>
                <div style="font-weight:600">${p.name}</div>
                <div style="font-size:0.72rem;color:var(--dim)">${p.layers.length} слоёв</div>
              </div>
            </button>`).join("")}
        </div>
        <div class="clay-stage">
          <div style="text-align:center">
            <h3 class="sub-title" style="margin:0">${cur.name}</h3>
            <div class="clay-caption">Показаны слои с <b>1</b> по <b>${selectedClayLayer + 1}</b> из <b>${cur.layers.length}</b>. Светлая глина сверху — текущий слой, тёмные снизу — уже готовые слои. Перетащи мышкой, чтобы повернуть.</div>
          </div>
          <div class="clay-tabs">
            ${cur.layers.map((_, li) => `<button class="layer-btn ${li === selectedClayLayer ? "active" : ""}" data-layer="${li}">Слой ${li + 1}</button>`).join("")}
            <button class="layer-btn" id="clayPlayBtn">▶ Собрать</button>
            <button class="layer-btn" id="clayRotL">⟲</button>
            <button class="layer-btn" id="clayRotR">⟳</button>
          </div>
          <div class="clay-canvas-wrap">
            <canvas id="clayCanvas" width="720" height="600"></canvas>
          </div>
          <div class="clay-caption">В игре: <b>Shift+ПКМ</b> глиной по полу → <b>ПКМ</b> добавляет кусочек глины, <b>ЛКМ</b> срезает лишний. Когда слой готов, автоматически открывается следующий.</div>
        </div>
      </div>`;
  }

  function drawClayIso() {
    const canvas = document.getElementById("clayCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const pats = DATA.clayPatterns || [];
    const cur = pats[selectedClayIdx] || pats[0];
    if (!cur) return;

    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const maxLayers = Math.max(cur.layers.length, 3);
    const tile = maxLayers > 6 ? 38 : 44;
    const vH = maxLayers > 6 ? 21 : 26;
    const cosY = Math.cos(clayYaw), sinY = Math.sin(clayYaw);
    const cx = W / 2, cy = H * 0.68 + (maxLayers * vH) * 0.28;

    function proj(x, y, z) {
      const rx = (x - 4) * cosY - (z - 4) * sinY;
      const rz = (x - 4) * sinY + (z - 4) * cosY;
      return [cx + rx * tile, cy + rz * tile * 0.50 - y * vH];
    }

    ctx.strokeStyle = "rgba(181,130,70,0.20)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 8; i++) {
      let a = proj(i, 0, 0), b = proj(i, 0, 8);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      a = proj(0, 0, i); b = proj(8, 0, i);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }

    const vox = [];
    for (let l = 0; l <= selectedClayLayer && l < cur.layers.length; l++) {
      const slice = cur.layers[l];
      for (let z = 0; z < 8; z++) {
        for (let x = 0; x < 8; x++) {
          if (slice[z][x] !== "#") continue;
          const depth = (x - 4) * sinY + (z - 4) * cosY;
          vox.push({ x, y: l, z, depth, top: l === selectedClayLayer });
        }
      }
    }
    vox.sort((a, b) => (a.depth - b.depth) || (a.y - b.y));

    function poly(pts, fill, stroke) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    for (const v of vox) {
      const { x, y, z, top } = v;
      const p000 = proj(x, y, z),       p100 = proj(x + 1, y, z);
      const p101 = proj(x + 1, y, z + 1), p001 = proj(x, y, z + 1);
      const p010 = proj(x, y + 1, z),   p110 = proj(x + 1, y + 1, z);
      const p111 = proj(x + 1, y + 1, z + 1), p011 = proj(x, y + 1, z + 1);

      const cTop   = top ? "#dfb996" : (y % 2 === 0 ? "#a98364" : "#967255");
      const cLeft  = top ? "#b8906e" : (y % 2 === 0 ? "#85644a" : "#75573f");
      const cRight = top ? "#8f6c4f" : (y % 2 === 0 ? "#664b36" : "#58402e");
      const stroke = top ? "rgba(255,232,205,0.42)" : "rgba(32,22,14,0.45)";

      const showPosZ = cosY > 0;
      const showPosX = sinY < 0;
      const zFace = showPosZ ? [p001, p101, p111, p011] : [p100, p000, p010, p110];
      const xFace = showPosX ? [p100, p101, p111, p110] : [p001, p000, p010, p011];
      poly(zFace, cLeft, stroke);
      poly(xFace, cRight, stroke);
      poly([p010, p110, p111, p011], cTop, stroke);
    }
  }

  function pageStart() {
    return `
      ${hero("От первых секунд до первого костра", "Нажми на любой шаг или предмет, чтобы открыть подробную инструкцию и рецепты.")}
      <h2 class="sec-title">Первые 6 шагов (делай по порядку)</h2>
      <div class="steps">
        <div class="step clickable" data-detail="step_class"><div class="step-num">1</div>${imgTag("temporal_gear")}<b>Выбери класс</b><span>Подойди к Старейшине или введи <code>/class</code>. Для ковки бери <b>Кузнеца</b>, для еды и вина — <b>Фермера</b>.</span><div class="click-hint">Открыть подробнее →</div></div>
        <div class="step clickable" data-detail="step_flint"><div class="step-num">2</div>${imgTag("flint_axe")}<b>Сделай кремнёвый топор</b><span>Дерево <b>нельзя ломать рукой</b>! Зажми <b>Shift+ПКМ</b> кремнем по камню, выбей обух и соедини с палкой.</span><div class="click-hint">Открыть подробнее →</div></div>
        <div class="step clickable" data-detail="step_firewood"><div class="step-num">3</div>${imgTag("firewood")}<b>Наруби дров</b><span>Любое бревно рубится дольше, но <b>дерево падает целиком</b>! 1 бревно → 4 доски, 2 бревна → 8 дров (колода: 1 → <b>6</b>).</span><div class="click-hint">Открыть подробнее →</div></div>
        <div class="step clickable" data-detail="step_firestarter"><div class="step-num">4</div>${imgTag("firestarter")}<b>Скрафти начальное огниво</b><span>Соедини 2 палки с травой, ниткой или пшеницей. Им разжигаешь костёр, ямный обжиг и факелы.</span><div class="click-hint">Открыть подробнее →</div></div>
        <div class="step clickable" data-detail="step_torch"><div class="step-num">5</div>${imgTag("lit_torch")}<b>Сделай и зажги 1 факел</b><span>Свежий факел <b>не горит</b>. Зажги огнивом или от костра — в руке он даёт живой свет.</span><div class="click-hint">Открыть подробнее →</div></div>
        <div class="step clickable" data-detail="step_firepit"><div class="step-num">6</div>${imgTag("block_firepit_lit")}<b>Поставь костёр</b><span>Скрафти костёр, докинь дрова и разожги огнивом. Сверху ставится тигель или кастрюля.</span><div class="click-hint">Открыть подробнее →</div></div>
      </div>

      <h2 class="sec-title">Стартовые крафты</h2>
      <div class="recipes-grid">
        ${recipeByOut("firestarter")}
        ${recipeByOut("unlit_torch")}
        ${recipeByOut("firewood")}
        ${recipeByOut("block_firepit")}
        ${recipeByOut("block_chopping_block")}
        ${recipeByOut("straw_bed")}
      </div>

      <h2 class="sec-title">Поленница дров и освещение</h2>
      <div class="grid-2">
        <div class="card clickable" data-detail="step_firewood">
          <div class="card-head">${imgTag("block_firewood_stack_4")}<div><div class="card-title">Складывание до 32 дров (4 яруса)</div><div class="card-sub">Хранение и выжиг угля</div></div></div>
          <ul>
            <li><b>ПКМ дровами по полу</b> — кладёт первое полено.</li>
            <li><b>ПКМ дровами по стопке</b> — добавляет +1 (с <b>Shift</b>: +4).</li>
            <li><b>ПКМ пустой рукой</b> — забирает обратно (с <b>Shift</b>: 4 шт.).</li>
            <li><b>Shift+ПКМ огнивом или факелом (16+ дров)</b> — пережог в древесный уголь.</li>
          </ul>
          <div class="click-hint">Открыть подробнее →</div>
        </div>
        <div class="card good clickable" data-detail="step_torch">
          <div class="card-head">${imgTag("oil_lamp")}<div><div class="card-title">Свет и рюкзаки</div><div class="card-sub">Перенос вещей и факелы</div></div></div>
          <ul>
            <li><b>Горящий факел</b> горит около 20 минут, потом гаснет в потухший (можно снова зажечь).</li>
            <li><b>Масляная лампа</b> светит вечно (уровень света 14).</li>
            <li><b>Корзина из лозы</b> (9 слотов) и <b>Кожаный рюкзак</b> (18 слотов) открываются ПКМ.</li>
            <li><b>Фляга с водой</b> освежает и тушит огонь на игроке.</li>
          </ul>
          <div class="click-hint">Открыть подробнее →</div>
        </div>
      </div>`;
  }

  function pageTools() {
    const tiers = [
      { n: "Тир 0", img: null, mat: "HAND", name: "Голая рука", desc: "Только земля, песок, гравий, глина и листва. <b>Брёвна, камень и руды заблокированы.</b>" },
      { n: "Тир 1", img: null, mat: "WOODEN_PICKAXE", name: "Деревянная кирка", desc: "Открывает только <b>камень</b> (камень, глубинный сланец, андезит, гранит, диорит, туф, базальт)." },
      { n: "Тир 2", img: "prospecting_pick", mat: "STONE_PICKAXE", name: "Каменная, золотая и гео-молот", desc: "Открывает <b>уголь</b> и <b>медь</b> (3–5 кусочков меди)." },
      { n: "Тир 3", img: "copper_pickaxe", mat: null, name: "Медная кирка", desc: "Открывает <b>олово</b> и сфалерит из медной руды (18%)." },
      { n: "Тир 4", img: "bronze_pickaxe", mat: null, name: "Бронзовая и латунная", desc: "Открывают железо, золото и лазурит. В золоте встречается аргентит (30%), в обычном железе пентландит (14%)." },
      { n: "Тир 5", img: null, mat: "IRON_PICKAXE", name: "Железная, с серебрением и мельхиоровая", desc: "Открывают алмазы, изумруды, кварц, редстоун и вольфрамит из глубинного железа (12%)." },
      { n: "Тир 6", img: "steel_pickaxe", mat: null, name: "Стальная кирка", desc: "Открывает <b>обсидиан</b>, плачущий обсидиан и <b>древние обломки</b>." },
      { n: "Тир 7", img: null, mat: "DIAMOND_PICKAXE", name: "Вольфрамовая, алмазная и незеритовая", desc: "Максимальный выход · 8–10 кусочков без Удачи." },
    ];
    return `
      ${hero("Кирки, рубка деревьев и обвалы", "Каждая новая кирка открывает более твёрдые руды, деревья падают целиком, а шахты ниже нуля обрушиваются без подпорок.")}
      <h2 class="sec-title">Лестница прогрессии кирок</h2>
      <div class="card"><h3>Отделка кирок и редкие включения</h3><ol><li>Добудьте три одинаковых включения в природных жилах. Шёлковое касание не подходит.</li><li>Кузнец держит включения в основной руке и готовую кирку во второй. Наведитесь на свободную наковальню плагина.</li><li>Нажмите Shift + ПКМ. Улучшенная кирка остаётся во второй руке. Откройте карточку для проверки уровня кузнеца и материала основы.</li></ol>${["brass_pickaxe","argent_pickaxe","nickel_pickaxe","wolfram_pickaxe","sphalerite","argentite","pentlandite","wolframite"].map(jump).join(" ")}</div>
      <p>Медь, олово, железо и золото дают от 3–5 кусочков на II ступени до 8–10 на VII, если кирка уже открывает эту руду. Каждая ступень добавляет один кусочек. Удача даёт от нуля до уровня зачарования, максимум три. Шёлковое касание сохраняет блок.</p>
      ${tiers.map(t => `
        <div class="tier-row clickable" ${t.img ? `data-open-item="${t.img}"` : ""}>
          <div class="tier-badge">${t.n}</div>
          ${imgTag(t.img, t.mat)}
          <div><b style="color:#f6d598">${t.name}</b><div style="color:var(--muted);font-size:0.88rem">${t.desc}</div></div>
        </div>`).join("")}

      <h2 class="sec-title">Рубка деревьев и шахтные обвалы</h2>
      <div class="grid-2">
        <div class="card clickable" data-detail="tree_felling">
          <div class="card-head">${imgTag("copper_axe")}<div><div class="card-title">Медленная полная валка</div><div class="card-sub">Рубка топором от кремнёвого</div></div></div>
          <ul>
            <li>Рукой и деревянным топором дерево <b>не ломается</b>.</li>
            <li><b>Кремнёвый топор</b> рубит медленнее всего (~3×), <b>стальной топор</b> — быстрее.</li>
            <li>Чем выше дерево — тем дольше замах, но после разрушения <b>падает весь ствол целиком</b> (до 120 брёвен).</li>
            <li>Защита домов: валка срабатывает только если сверху есть <b>4+ блока листвы</b>.</li>
          </ul>
          <div class="click-hint">Открыть подробнее →</div>
        </div>
        <div class="card warn clickable" data-detail="cave_ins">
          <div class="card-head">${imgTag("block_support_beam")}<div><div class="card-title">Реальные обвалы ниже Y = 0</div><div class="card-sub">Опасность в глубоких шахтах</div></div></div>
          <ul>
            <li>При добыче камня или сланца ниже <b>Y = 0</b> могут реально обрушиться <b>1–4 глыбы</b> с потолка.</li>
            <li>Урон <b>2.5 здоровья</b>, грохот, пыль, замедление и тьма.</li>
            <li><b>Защита:</b> ставь <b>Шахтную подпорку</b> (полная защита в радиусе <b>7 блоков</b>).</li>
          </ul>
          <div class="click-hint">Открыть подробнее →</div>
        </div>
      </div>
      <div class="recipes-grid" style="margin-top:14px">${recipeByOut("block_support_beam")}${recipeByOut("flint_axe")}</div>`;
  }

  function pageFirepit() {
    return `
      ${hero("Костёр, тигель, щипцы и кастрюля", "Три отдельных меню, объёмный тигель в клещах перед лицом и розлив рагу по мискам прямо на полу.")}
      <h2 class="sec-title">Три отдельных окна костра (всё по времени и на топливе)</h2>
      <div class="grid-3">
        <div class="card clickable" data-detail="step_firepit">
          <div class="card-head">${imgTag("block_firepit_lit")}<div><div class="card-title">1. Меню костра</div><div class="card-sub">Топливо и обжиг</div></div></div>
          <p>Время горения, температура (<b>дрова 24с / 700°C</b>, <b>др. уголь 40с / 1300°C</b>, <b>уголь 72с</b>, <b>кокс 120с / 1520°C</b>), слот посуды и <b>очередь жарки/обжига</b> (включая бревно → 2 др. угля).</p>
          <div class="click-hint">Подробнее →</div>
        </div>
        <div class="card clickable" data-detail="tongs_crucible">
          <div class="card-head">${imgTag("block_crucible_molten")}<div><div class="card-title">2. Тигель в костре</div><div class="card-sub">Плавка руды</div></div></div>
          <p>Загружаешь кусочки руды (<b>45 = 1 слиток</b>, макс. <b>180 ед.</b>). Скорость плавки: <b>3 ед./с (15с/слиток)</b>. Для меди и бронзы нужен уголь!</p>
          <div class="click-hint">Подробнее →</div>
        </div>
        <div class="card clickable" data-open-item="clay_pot_filled">
          <div class="card-head">${imgTag("clay_pot_filled")}<div><div class="card-title">3. Кастрюля в костре</div><div class="card-sub">Варка рагу</div></div></div>
          <p>Кладёшь 2–4 ингредиента (мясо, овощи, грибы, зерно), видишь процент и таймер готовки (~25 сек при ≥180°C) → <b>4 порции</b>!</p>
          <div class="click-hint">Подробнее →</div>
        </div>
      </div>

      <h2 class="sec-title">Путь расплава и путь еды</h2>
      <div class="flow">
        <div class="flow-node clickable" data-open-item="ore_nugget_copper">${imgTag("ore_nugget_copper")}<b>Кусочки руды</b><small>3–10 без Удачи · 45 = 1</small></div>
        <span class="arrow">➜</span>
        <div class="flow-node clickable" data-open-item="block_firepit">${imgTag("block_firepit_lit")}<b>Костёр + Тигель</b><small>Топливо: дрова / уголь</small></div>
        <span class="arrow">➜</span>
        <div class="flow-node clickable" data-detail="tongs_crucible">${imgTag("wooden_tongs")}<b>Клещи + тигель</b><small>Дер. / медн. / железн.</small></div>
        <span class="arrow">➜</span>
        <div class="flow-node clickable" data-open-item="mold_pickaxe">${imgTag("mold_pickaxe")}<b>Отливка в форму</b><small>Изложницы 2×2 / 9 форм</small></div>
      </div>
      <div class="flow">
        <div class="flow-node clickable" data-open-item="clay_pot">${imgTag("clay_pot")}<b>Глиняный горшок</b><small>Из лепки + обжиг</small></div>
        <span class="arrow">➜</span>
        <div class="flow-node clickable" data-open-item="clay_pot_filled">${imgTag("clay_pot_filled")}<b>Варка на костре</b><small>2–4 ингред. → 4/4</small></div>
        <span class="arrow">➜</span>
        <div class="flow-node clickable" data-open-item="clay_bowl">${imgTag("clay_bowl")}<b>Ставишь на пол</b><small>ПКМ миской = налить</small></div>
        <span class="arrow">➜</span>
        <div class="flow-node clickable" data-open-item="filled_clay_bowl">${imgTag("filled_clay_bowl")}<b>Миска с рагу</b><small>Сытность + реген</small></div>
      </div>
      ${showcaseGrid("Предметы костра и готовки", [
        "firestarter","unlit_torch","lit_torch","oil_lamp","firewood",
        "block_firepit_lit","block_crucible","block_crucible_molten","clay_pot_filled","clay_bowl","filled_clay_bowl"
      ])}`;
  }

  function showcaseGrid(title, ids) {
    return `<h2 class="sec-title">${title}</h2>
      <div class="showcase-grid">
        ${ids.filter(id => ITEMS[id]).map(id => `
          <div class="showcase-item" data-open-item="${id}">
            ${imgTag(id)}
            <span>${itemName(id)}</span>
          </div>`).join("")}
      </div>`;
  }

  function pageClay() {
    return `
      ${hero("Каменный век и объёмная лепка из глины", "Семь схем ручной лепки. Выберите слой или запустите анимацию. Формы инструментов получают оттиском на глиняном квадрате.")}
      <h2 class="sec-title">Интерактивный чертёж всех форм</h2>
      <div id="clayMount">${renderClayViewer()}</div>
      <h2 class="sec-title">Обжиг и откалывание кремня</h2>
      <div class="grid-2">
        <div class="card clickable" data-open-item="block_pit_kiln">
          <div class="card-head">${imgTag("block_pit_kiln")}<div><div class="card-title">Ямный обжиг (45 сек)</div><div class="card-sub">Для всей керамики</div></div></div>
          <ol style="color:var(--muted);font-size:0.9rem;padding-left:18px;margin:4px 0">
            <li>Поставь <b>Ямный обжиг</b>.</li>
            <li><b>ПКМ</b> любой сырой формой.</li>
            <li><b>ПКМ</b> дровами или углём.</li>
            <li>Подожги <b>огнивом или факелом</b> → через 45 сек забери готовую.</li>
          </ol>
        </div>
        <div class="card clickable" data-detail="step_flint">
          <div class="card-head">${imgTag("flint_knife")}<div><div class="card-title">Откалывание кремня (5×5)</div><div class="card-sub">Shift+ПКМ кремнем по камню</div></div></div>
          <p>Срежь лишние клетки по образцу → получишь заготовку ножа, топора или копья. Соедини с палкой на верстаке.</p>
          <div class="click-hint">Открыть подробнее →</div>
        </div>
      </div>`;
  }

  const armorPlans = [["jerkin", "Кожаный камзол", "l.ll.llll", "14 кожи (по 2 в каждом слоте)"], ["jerkin", "Кожаные штаны", "LlLL.LL.L", "8 кожи (2 в центре пояса + 6 по 1)"], ["lamellar", "Ламеллярный шлем", "MMMMLM...", "5 ламелей + 1 кожа"], ["lamellar", "Ламеллярный панцирь", "MMMMLMMMM", "8 ламелей + 1 кожа"], ["lamellar", "Ламеллярные поножи", "MLMM.MM.M", "6 ламелей + 1 кожа"], ["lamellar", "Ламеллярные сапоги", "MLMM.M...", "4 ламели + 1 кожа"], ["chainmail", "Кольчужный шлем", ".C.CCCC.C", "6 колец (без камзола)"], ["chainmail", "Кольчужная рубаха", "CCCCJCCCC", "8 колец + кожаный камзол"], ["chainmail", "Кольчужные поножи", "CTCC.CC.C", "6 колец + кожаные штаны"], ["chainmail", "Кольчужные сапоги", "CLCC.C...", "4 кольца + 1 кожа"], ["plate", "Пластинный шлем", "PPPL.L...", "3 пластины + 2 кожи"], ["plate", "Пластинная кираса", "PPPPJPPPP", "8 пластин + кожаный камзол"], ["plate", "Пластинные поножи", "PPPPTP...", "5 пластин + кожаные штаны"], ["plate", "Пластинные сапоги", "PLPP.P...", "4 пластины + 1 кожа"], ["full_plate", "Латный шлем", ".H.PPPL.L", "кольчужный шлем + 3 пластины + 2 кожи"], ["full_plate", "Латная кираса", "PPPPBPPPP", "кольчужная рубаха + 8 пластин"], ["full_plate", "Латные поножи", "PPPPGP.P.", "кольчужные поножи + 6 пластин"], ["full_plate", "Латные сапоги", "POPP.P...", "кольчужные сапоги + 4 пластины"]];
  function pageArmor() {
    const cells={".":"",L:"Кожа",l:"Кожа ×2",P:"Пластина",C:"Кольца",M:"Ламель",J:"Камзол",T:"Штаны",H:"Шлем ⛓",B:"Рубаха ⛓",G:"Поножи ⛓",O:"Сапоги ⛓"};
    const types={jerkin:"Кожаная основа",lamellar:"Ламеллярная броня",chainmail:"Кольчуга",plate:"Пластинная броня",full_plate:"Латная броня"};
    const sums={jerkin:"Камзол и штаны потребуют 22 кожи. В отмеченных ячейках положите по две штуки.",lamellar:"На комплект нужны 23 ламели и 4 кожи. Ламели куются из нагретых слитков.",chainmail:"На комплект нужны 24 комплекта колец, камзол, штаны и ещё одна кожа. Для колец сначала выкуйте пластину и нагрейте её повторно.",plate:"На комплект нужны 20 пластин, камзол, штаны и 3 кожи. Кольчуга для этой ветки не требуется.",full_plate:"На комплект нужны все четыре части кольчуги, 21 пластина и 2 кожи. Значок ⛓ означает готовую кольчужную вещь того же металла."};
    return `${hero("От слитка до доспехов","Кузнец · со ступени 3 по умолчанию · ковка в мире · сборка на верстаке 3×3")}
      <div class="card"><b>Первый шлем</b><p>Для пластинного шлема подготовьте три слитка одного металла и две кожи. Выкуйте три пластины. Положите их в верхний ряд верстака, а кожу по краям среднего ряда. Центр и нижний ряд оставьте пустыми.</p>
      <p>Перейти к схемам</p>${Object.entries(types).map(([k,v])=>`<button class="plan-jump" data-section="set-${k}">${v}</button>`).join("")}</div>
      <h2 class="sec-title">Как выковать пластину</h2>
      <div class="grid-2"><div class="card"><b>1. Подготовьте мастерскую</b><p>Семь булыжников разложите буквой I, полные верхний и нижний ряды и один в центре. Получится каменная наковальня. Для молота положите медные слитки в верхнюю среднюю, верхнюю правую и среднюю правую ячейки, палки в центр и нижнюю левую.</p>
      <p>Соберите 45 единиц одного металла, расплавьте в тигле, снимите клещами и залейте изложницу. Отвердевший слиток нагрейте в горне. Обычная печь отключена.</p></div>
      <div class="card"><b>2. Выберите схему</b><p>ПКМ горячим слитком по наковальне плагина. На обычной металлической наковальне требуется ступень 4 и Shift + ПКМ. Возьмите кузнечный молот, наведитесь на заготовку и нажмите F без Shift. Первой откроется пластина, затем ламели и отдельные детали лат. ПКМ молотом листает весь доступный список.</p><p>Для колец положите на наковальню нагретую пластину. У неё только одна схема.</p></div>
      <div class="card"><b>3. Заполните контур</b><p>Зелёное стекло показывает пустые целевые клетки. Жёлтые столбики дают запас металла. Красные находятся вне контура. ЛКМ бьёт по ячейке. Shift + ПКМ молотом меняет приём.</p><p>Расковка расплющивает столбик. Сдвиг толкает металл от вас, стяжка тянет к вам, гибка двигает ряд. Подойдите с другой стороны, чтобы сменить направление. Срез удаляет металл без возврата.</p></div>
      <div class="card"><b>4. Зачистите края</b><p>После заполнения зелёных клеток ЛКМ по красному или жёлтому убирает излишки на участке 3×3. Внутри силуэта сохраняется нижний слой. Схема завершается автоматически. Если металл остыл, снимите заготовку пустой рукой через Shift + ПКМ, прогрейте в горне и верните на место.</p><p>Заготовка остывает на 0,45 °C в секунду и на 0,75 °C за успешный удар при стандартных настройках.</p></div></div>
      <details class="card"><summary>Как сделать много пластин по оттиску</summary><p>Начните с одной выкованной пластины. Нажмите Shift + ПКМ обычной глиной по полу и выберите квадрат под оттиск. На два слоя уйдёт 11 комков. ПКМ глиной добавляет материал, ЛКМ снимает. Shift + ПКМ глиной меняет кисть. Быстрее заполнить квадрат пластом 3×3.</p><p>Нажмите ПКМ пластиной по квадрату, ЛКМ заберите сырую форму и обожгите её. Установите форму и нажмите ПКМ клещами с расплавом. На пластину уходит 45 единиц. Дайте отливке остыть перед извлечением.</p></details>
      <img src="img/armor-guide.png" alt="Шлемы, защита корпуса, поножи, сапоги, квадрат и форма под оттиск" style="width:100%;max-width:850px">
      <p>Пустые клетки оставляйте свободными. Все металлические компоненты одного изделия должны быть одного металла. Используйте обычную кожу без меток и детали плагина.</p>
      ${Object.entries(types).map(([k,v])=>`<h2 class="sec-title" id="set-${k}">${v}</h2><p>${sums[k]}</p><div class="grid-2">${armorPlans.filter(row=>row[0]===k).map(([,name,grid,hint])=>`<article class="card"><b>${name}</b><div class="armor-grid">${[...grid].map(c=>`<span>${cells[c]}</span>`).join("")}</div><small>${hint}</small></article>`).join("")}</div>`).join("")}
      <h2 class="sec-title">Второй способ собрать латы</h2><div class="card">Выкуйте из слитков отдельные детали через F. Сложите только указанные детали одного металла в свободном порядке на верстаке.<ul><li>Шлем — купол и забрало.</li><li>Кираса — нагрудник, наспинник и наплечники.</li><li>Поножи — набедренники и щитки голени.</li><li>Сапоги — голенища и подошвы.</li></ul></div>
      <h2 class="sec-title">Если что-то не получается</h2><div class="card"><p><b>Вижу только инструменты.</b> Проверьте ступень кузнеца. При накопленном опыте первое нажатие может подтвердить повышение. Нажмите ещё раз.</p><p><b>Доступны только кольца.</b> Вы начали с пластины. Для других деталей нужен новый слиток.</p><p><b>Верстак пуст.</b> Уберите посторонние предметы. Сверьте количество кожи в каждом слоте, металл и тип основы. Для лат нужна кольчуга плагина. Железная броня из обычного рецепта не подходит.</p></div>`;
  }

  function pageWorkshops() {
    const list=[
      ["Кузнец","Закалочный стол","Кремень","Положите медный слиток во вторую руку и возьмите повреждённый инструмент. Наведитесь на стол или наковальню. Повторите Shift + F на зелёном сигнале для ремонта. Для схем брони нажимайте F без Shift."],
      ["Купец","Конторка","Бумага","У взрослого жителя нажмите Shift + F с обычной бумагой. За 5 минут доставьте указанное количество товара другому жителю дальше 48 блоков. Повторите приём с бумагой. Награда составляет от 4 до 8 медных монет."],
      ["Воин","Учебная стойка","Кожа","Меч в основной руке, щит во второй. Повернитесь к чудовищу и активируйте стойку за мгновение до удара. Парирование даёт короткое усиление для контратаки. Повыситься можно и у обычного точила."],
      ["Фермер","Рассадный стол","Семена пшеницы","Наведите мотыгу на всходы с костной мукой во второй руке. На площади 5×5 смешивайте пшеницу, морковь, свёклу и картофель. При двух культурах посевы вырастут на две стадии."],
      ["Фельдшер","Перевязочный стол","Белая шерсть","Возьмите повязку. Лечение выберет самого тяжёлого раненого в семи блоках, включая вас. Держитесь рядом, не теряйте пациента из виду. При 35% здоровья или ниже действует дополнительная защита."]
    ];
    return `${hero("Мастерские и приёмы","В режиме выживания используйте Shift + F с подходящим предметом. F — стандартная клавиша смены рук.")}
    <div class="card">На верстаке положите указанный материал в центр верхнего ряда, три дубовые доски в средний ряд и по палке в нижние углы. ПКМ по своему столу подтверждает заработанную ступень. В остальное время он даёт две минуты на применение приёма с сокращённой на треть перезарядкой. Повторная подготовка доступна через три минуты.</div>
    <div class="grid-2">${list.map(([pc,bench,mat,desc])=>`<article class="card"><b>${pc} · ${bench}</b><p>Верхний ингредиент — ${mat.toLowerCase()}.</p><p>${desc}</p></article>`).join("")}</div>
    <h2 class="sec-title">Остальные профессии</h2><div class="card"><ul><li>Охотник — Shift + ПКМ с луком для поиска, повышение у мишени.</li><li>Лесоруб — ПКМ топором по бревну для смолы, повышение у верстака.</li><li>Часовщик — Shift + ПКМ ржавой шестернёй для разряда или темпоральной для стазиса. Повышение у жерновов.</li><li>Алхимик — Shift + ПКМ настойкой возле раненых. Повышение у фруктового пресса.</li></ul></div>`;
  }

  function pageMetal() {
    return `
      ${hero("Металлургия, вся отливка и ковка", "Тигель вмещает 180 ед. (= 4 слитка, плавится ТОЛЬКО руда и кусочки!). Если металла не хватает — и изложницы, и литейные формы заливаются частично и показывают, сколько ед. нужно долить!")}
      <h2 class="sec-title">Станции металлургии (где греть слитки и плавить металл)</h2>
      <p style="color:var(--muted);font-size:0.9rem;margin-top:0"><b>Горн</b> греет до 3 слитков и заготовок для ковки на угле / древесном угле (без переплавки в жидкость). Ставь <b>Меха</b> впритык к горну или домне — нагрев и плавка ускорятся, а для бронзы и стали дутьё обязательно!</p>
      <div class="recipes-grid">
        ${recipeByOut("block_forge_hearth")}
        ${recipeByOut("block_blast_furnace")}
        ${recipeByOut("block_bellows")}
        ${recipeByOut("block_bloomery")}
        ${recipeByOut("block_cementation_furnace")}
        ${recipeByOut("block_coal_coke_oven")}
        ${recipeByOut("block_glass_furnace")}
      </div>
      <h2 class="sec-title">3 вида клещей для тигеля (разная прочность)</h2>
      <p style="color:var(--muted);font-size:0.9rem;margin-top:0">Чтобы не ждать железа, первые заливки делай <b>деревянными клещами</b>, затем переходи на <b>медные</b> и <b>железные</b>. Каждый разлив или снятие горячего тигеля (≥250°C) тратит 1 ед. прочности.</p>
      <div class="recipes-grid">
        ${recipeByOut("wooden_tongs")}
        ${recipeByOut("copper_tongs")}
        ${recipeByOut("smith_tongs")}
      </div>
      <h2 class="sec-title">Шкала цветового накала металла</h2>
      <div class="heat-bar">
        <div class="heat-seg" style="background:#2b2726">Остывший<br>&lt;350°C</div>
        <div class="heat-seg" style="background:#6d1616">Вишнёвый<br>350–550°C</div>
        <div class="heat-seg" style="background:#b02418">Красный<br>550–750°C</div>
        <div class="heat-seg" style="background:#e06e1f">Оранжевый<br>750–950°C</div>
        <div class="heat-seg" style="background:#e8bf2f;color:#1b140d;text-shadow:none">Жёлтый<br>950–1150°C</div>
        <div class="heat-seg" style="background:#f5f2e6;color:#1b140d;text-shadow:none">Белый<br>1150°C+</div>
      </div>
      <h2 class="sec-title">Все 9 литейных форм</h2>
      <div class="grid-3">
        ${[
          ["mold_pickaxe","Кирка","1 слиток (45 ед.)","Навершие кирки + палка"],
          ["mold_axe","Топор","1 слиток (45 ед.)","Обух топора + палка"],
          ["mold_shovel","Лопата","1 слиток (45 ед.)","Полотно лопаты + палка"],
          ["mold_hoe","Мотыга","1 слиток (45 ед.)","Лезвие мотыги + палка"],
          ["mold_sword","Фалькс (меч)","1 слиток (45 ед.)","Клинок фалькса + палка"],
          ["mold_hammer","Кузнечный молот","1 слиток (45 ед.)","Готовый кузнечный молот"],
          ["mold_prospick","Гео-молот","1 слиток (45 ед.)","Готовый геологический молот"],
          ["mold_plate","Пластина брони","1 слиток (45 ед.)","Заготовка для лат"],
          ["mold_anvil","Наковальня","9 слитков (405 ед.)","Выдаёт медную / бронзовую / железную / стальную наковальню!"],
        ].map(([id, n, cost, out]) => `
          <div class="card clickable" data-open-item="${id}">
            <div class="card-head">${imgTag(id)}<div><div class="card-title">${n}</div><div class="card-sub">${cost}</div></div></div>
            <p>${out}</p>
            <div class="click-hint">Открыть подробнее →</div>
          </div>`).join("")}
      </div>
      ${showcaseGrid("Инструменты, оружие и ковка", [
        "flint_knife","copper_axe","copper_pickaxe","copper_sword",
        "bronze_shovel","bronze_sword","bronze_pickaxe","bronze_axe",
        "steel_pickaxe","steel_sword","steel_axe","smith_hammer","wooden_tongs","copper_tongs","smith_tongs","prospecting_pick"
      ])}
      ${showcaseGrid("Слитки, руда и кусочки", [
        "copper_ingot","tin_ingot","bronze_ingot","steel_ingot","raw_tin",
        "ore_nugget_copper","ore_nugget_tin","ore_nugget_iron","ore_nugget_gold",
        "block_crucible_molten","block_ingot_mold_filled","block_stone_anvil",
        "block_copper_anvil","block_bronze_anvil","block_iron_anvil","block_steel_anvil"
      ])}`;
  }

  function pageWine() {
    const row = (inSlot, stationId, stationLabel, outId, outAmt, meta) => `
      <div class="wine-row">
        ${slotHtml(inSlot)}
        <span class="arrow">➜</span>
        <div class="wine-station clickable" data-open-item="${stationId}">${imgTag(stationId)}<span>${stationLabel}</span></div>
        <span class="arrow">➜</span>
        ${slotHtml({ id: outId, label: itemName(outId) }, true, outAmt)}
        <div class="w-meta">${meta}</div>
      </div>`;
    return `
      ${hero("Виноделие, дистилляция и Аква Вита", "Точные рецепты каждого напитка: что класть, в какую станцию, сколько ждать и зачем нужна двойная перегонка.")}

      <h2 class="sec-title">Шаг 1 — Отжим сока (Фруктовый пресс)</h2>
      <p style="color:var(--muted);font-size:0.9rem;margin-top:0">Возьми сырьё в руку и нажми <b>ПКМ</b> по поставленному <b>Фруктовому прессу</b>. Свежий сок быстро портится, поэтому его сразу отправляют в бочку.</p>
      ${row({ mat: "APPLE", label: "Яблоко" }, "block_fruit_press", "Фруктовый пресс", "apple_juice", 2, "Мгновенно · 1 → 2 сока")}
      ${row({ mat: "SWEET_BERRIES", label: "Ягоды" }, "block_fruit_press", "Фруктовый пресс", "cranberry_juice", 2, "Мгновенно · 1 → 2 сока")}
      ${row({ mat: "HONEY_BOTTLE", label: "Мёд" }, "block_fruit_press", "Фруктовый пресс", "honey_wort", 2, "Мгновенно · 1 → 2 сусла")}

      <h2 class="sec-title">Шаг 2 — Брожение (Винная бочка, пропорция 1:1)</h2>
      <p style="color:var(--muted);font-size:0.9rem;margin-top:0">Нажми <b>ПКМ</b> соком, суслом или мукой по <b>Винной бочке</b>. Она запечатается — когда время выйдет, нажми ПКМ снова, чтобы забрать готовый напиток.</p>
      ${row({ id: "apple_juice", label: "Яблочный сок" }, "block_ferment_barrel", "Винная бочка", "apple_cider", 1, "45 сек · опьянение +15%")}
      ${row({ id: "cranberry_juice", label: "Ягодный сок" }, "block_ferment_barrel", "Винная бочка", "blueberry_wine", 1, "45 сек · опьянение +15%")}
      ${row({ id: "honey_wort", label: "Медовое сусло" }, "block_ferment_barrel", "Винная бочка", "honey_mead", 1, "60 сек · опьянение +15%")}
      ${row({ id: "flour", label: "Пшеничная мука" }, "block_ferment_barrel", "Винная бочка", "ale_mug", 1, "60 сек · опьянение +15%")}

      <h2 class="sec-title">Шаг 3 — Первая перегонка (Перегонный куб, 2 → 1)</h2>
      <p style="color:var(--muted);font-size:0.9rem;margin-top:0">Возьми <b>минимум 2 одинаковых напитка</b> в руку и нажми <b>ПКМ</b> по <b>Перегонному кубу</b>. Крепкие напитки <b>никогда не портятся</b>.</p>
      ${row({ id: "apple_cider", label: "Яблочный сидр" }, "block_alchemy_distiller", "Перегонный куб (×2)", "apple_brandy", 1, "2 сидра → 1 бренди · +35%")}
      ${row({ id: "blueberry_wine", label: "Ягодное вино" }, "block_alchemy_distiller", "Перегонный куб (×2)", "fruit_brandy", 1, "2 вина → 1 бренди · +35%")}
      ${row({ id: "honey_mead", label: "Медовуха" }, "block_alchemy_distiller", "Перегонный куб (×2)", "honey_brandy", 1, "2 медовухи → 1 бренди · +35%")}
      ${row({ id: "ale_mug", label: "Кружка эля" }, "block_alchemy_distiller", "Перегонный куб (×2)", "grain_spirit", 1, "2 эля → 1 спирт · +40%")}

      <h2 class="sec-title">Шаг 4 — Двойная перегонка в Аква Виту (2 → 1)</h2>
      <p style="color:var(--muted);font-size:0.9rem;margin-top:0">Залей <b>2 бутылки любого бренди или хлебного спирта</b> в <b>Перегонный куб</b>. Получишь чистый спирт — <b>Аква Виту</b>.</p>
      ${row({ id: "apple_brandy", label: "Любой бренди / спирт" }, "block_alchemy_distiller", "Перегонный куб (×2)", "aqua_vitae", 1, "2 бренди → 1 Аква Вита · +55%")}

      <h2 class="sec-title">Шаг 5 — Спиртовая повязка (лучшее лечение)</h2>
      <div class="recipes-grid">
        ${recipeByOut("alcohol_bandage")}
        ${recipeByOut("block_ferment_barrel")}
        ${recipeByOut("block_fruit_press")}
        ${recipeByOut("block_alchemy_distiller")}
      </div>

      <div class="intox-box">
        <h3 class="sub-title" style="margin-top:0">Симулятор опьянения</h3>
        <input id="intoxSlider" type="range" min="0" max="100" value="25" />
        <div id="intoxStatus" style="margin-top:8px;font-size:0.92rem"></div>
      </div>`;
  }

  function pageHomestead() {
    const cards = [
      ["block_cheese_press","Сырный пресс","Молоко → творог ×2 → сырное колесо → выдержанный сыр."],
      ["block_loom_frame","Ткацкий станок","Пшеница или волокно → льняная нить ×2 → льняная ткань."],
      ["block_display_case","Витрина","ПКМ любым предметом — ставит его красиво на пьедестал."],
      ["block_cellar_icebox","Ледник-погреб","Заправь льдом — сохранность продуктов ×12 на час."],
      ["block_locked_chest","Сундук на замке","Неломаемый и взрывоустойчивый личный сундук! Друзья: /mc lock add <ник>."],
      ["block_well_pulley","Колодец с воротом","ПКМ ведром — ведро воды. Без ведра — глина."],
      ["meat_pie","Выпечка и свечи","Тесто → лепёшка, мясной и ягодный пирог, солонина, копчёная рыба, свеча."],
    ];
    return `
      ${hero("Усадьба, сыры, ткачество и уют", "Нажми на любую станцию, чтобы открыть её рецепт и подробное описание.")}
      <div class="grid-3">${cards.map(([id, t, d]) => `
        <div class="card clickable" data-open-item="${id}">
          <div class="card-head">${imgTag(id)}<div><div class="card-title">${t}</div></div></div>
          <p>${d}</p><div class="click-hint">Открыть рецепт и инфо →</div>
        </div>`).join("")}</div>
      ${showcaseGrid("Виды мяса и животный жир (дикие волки!)", [
        "red_meat_raw","red_meat_cooked","bushmeat_raw","bushmeat_cooked",
        "mutton_raw","mutton_cooked","poultry_raw","poultry_cooked",
        "rabbit_meat_raw","rabbit_meat_cooked","animal_fat"
      ])}
      <p style="color:var(--muted);font-size:0.9rem;margin-top:8px"><b>Все волки всегда агрессивны</b> (не приручаются, охотятся стаей). С коров/свиней/коз/лошадей падает <b>красное мясо</b>, с волков/медведей/лис — <b>дикое</b>, с овец — <b>баранина</b>, с кур — <b>птица</b>, с кроликов — <b>крольчатина</b> + <b>животный жир</b> (подходит для свечей!). Сырое мясо рискованно — жарь на костре или в печи.</p>`;
  }

  function pageIndustry() {
    const cards = [
      ["block_bloomery","Сыродутный горн","Железная руда или кусочки + уголь → крица железа ×2 → проковать молотом."],
      ["block_cementation_furnace","Печь цементации","Железо или крица + уголь → цементированная сталь ×2 → стальной слиток."],
      ["block_coal_coke_oven","Коксовая печь","Уголь → каменноугольный кокс ×2 (топливо ×1.6)."],
      ["block_glass_furnace","Стекловарня","Песок или кварц → капля стекла ×2 → чистая линза."],
      ["block_resin_collector","Смолосборник","Каждые 45 сек даёт смолу ×2 для смоления и жидкого огня."],
      ["blasting_bomb","Бомба, труба, колокол","Шахтная бомба вскрывает породу, труба считает руду, колокол ободряет союзников."],
    ];
    return `
      ${hero("Индустрия, сталь и стекло", "Нажми на любую постройку или предмет, чтобы увидеть крафт и назначение.")}
      <div class="grid-3">${cards.map(([id, t, d]) => `
        <div class="card clickable" data-open-item="${id}">
          <div class="card-head">${imgTag(id)}<div><div class="card-title">${t}</div></div></div>
          <p>${d}</p><div class="click-hint">Открыть рецепт и инфо →</div>
        </div>`).join("")}</div>
      ${showcaseGrid("Станции и предметы индустрии", [
        "block_bloomery","block_cementation_furnace","block_coal_coke_oven","block_glass_furnace",
        "block_quern_hopper","block_resin_collector","blasting_bomb","spyglass_brass","bell_bronze"
      ])}`;
  }

  function pageMech() {
    return `
      ${hero("Механика и автоматизация", "Настоящая передача вращения от водяного или ветряного колеса до жерновов и механического молота.")}
      <div class="flow">
        <div class="flow-node clickable" data-open-item="block_water_wheel">${imgTag("temporal_gear")}<b>Водяное / ветряное колесо</b><small>Вода рядом или высота от 64<br>+ до 5 парусов</small></div>
        <span class="arrow">➜</span>
        <div class="flow-node clickable" data-open-item="block_wooden_axle"><b>Валы и редуктор</b><small>Передача до 12 блоков</small></div>
        <span class="arrow">➜</span>
        <div class="flow-node clickable" data-open-item="block_clutch"><b>Сцепление</b><small>ПКМ — вкл/выкл линию</small></div>
        <span class="arrow">➜</span>
        <div class="flow-node clickable" data-open-item="block_quern"><b>Жернова и молот</b><small>Авто-помол и ковка</small></div>
      </div>
      <div class="recipes-grid">${recipeByOut("block_quern_hopper")}${recipeByOut("block_weather_station")}</div>`;
  }

  function pageWorld() {
    const cards = [
      ["block_jonas_beacon","Маяк Джонаса","Заряжается темпоральной шестернёй или конденсатором — безопасная зона (R=24)."],
      ["block_rift_sensor","Датчик разломов","Показывает активность темпорального шторма и стабильность пространства."],
      ["block_guild_banner","Стяг гильдии","Создаёт союзную ауру регенерации (R=16)."],
      ["block_camp_tent","Походный тент","Ставит походную точку возрождения и восстанавливает здоровье."],
      ["block_fish_trap","Рыболовная верша","Ловит треску, лосося и с шансом 15% — ржавую шестерню."],
      ["block_scarecrow","Пугало","Отпугивает монстров от грядок в радиусе 14 блоков."],
    ];
    return `
      ${hero("Темпоральный мир, экология и гильдии", "Нажми на любой блок для полного описания и рецепта.")}
      <div class="grid-3">${cards.map(([id, t, d]) => `
        <div class="card clickable" data-open-item="${id}">
          <div class="card-head">${imgTag(id)}<div><div class="card-title">${t}</div></div></div>
          <p>${d}</p><div class="click-hint">Открыть рецепт и инфо →</div>
        </div>`).join("")}</div>
      <h2 class="sec-title">15 профессий и простолюдин (<code>/class</code>)</h2>
      <div class="grid-3">
        ${[
          ["flatbread","Простолюдин","Базовые занятия без повышения профессии."],
          ...Object.entries(books).filter(([k])=>k.startsWith("class_")).map(([k,g])=>[g.icon,g.label,g.sub]),
          ["smith_hammer", "Кузнец", "Отливка, 4 металлические наковальни, ковка строго в мире молотом (без ковки в меню), домна (по времени), горн."],
          ["steel_sword", "Воин", "4 боевые стойки, удар щитом, рывок-пролом, рипост ×2.1, серия побед, дуэли (/mc duel)."],
          ["throwing_spear", "Охотник (новый)", "+20% урон с лука, Следопыт (подсветка 32 бл.), метка добычи (+30%), +жир и кожа."],
          ["firewood", "Лесоруб (новый)", "+25% скорость валки, сбор свежей смолы с деревьев, бонус дров и угля."],
          ["temporal_gear", "Часовщик (новый)", "Разряд Джонаса, темпоральный стазис, транслокатор за 1 шестерню, +25% дроп шестерен."],
          ["aqua_vitae", "Алхимик (новый)", "Брожение ×2 быстрее, шанс +1 бутылки при перегонке, вспышка исцеления рядом."],
          ["cheese_wheel", "Фермер", "Почва N/P/K, Терра Прета, ульи, сыры, прессы, скот, аура урожая."],
          ["alcohol_bandage", "Фельдшер", "Операции, припарки, противоядие, лечение болезней и ран."],
          ["coin_gold", "Купец", "Монеты (10:1), торговые лавки, контракты, векселя, скидки у NPC."],
        ].map(([id, n, d]) => `
          <div class="card">
            <div class="card-head">${imgTag(id)}<div><div class="card-title">${n}</div></div></div>
            <p>${d}</p>
          </div>`).join("")}
      </div>
      <h2 class="sec-title">Воин: стойки, приёмы и дуэли</h2>
      <div class="grid-2">
        <div class="card">
          <div class="card-title">4 боевые стойки (<code>Shift+ПКМ</code> мечом / <code>/mc stance</code>)</div>
          <ul>
            <li><b>Защита</b> — −25% входящего урона, −10% атаки</li>
            <li><b>Ярость</b> — +25% атаки, +15% входящего, шанс оглушения</li>
            <li><b>Парирование</b> — окно рипоста 0.45с (×2.1 ответный удар)</li>
            <li><b>Прорыв</b> — +20% сквозного урона против брони и боссов</li>
          </ul>
        </div>
        <div class="card">
          <div class="card-title">Приёмы, стойка закалки и дуэли</div>
          <ul>
            <li><b>Удар щитом</b> (<code>Shift+ЛКМ</code> со щитом) — отбрасывание и оглушение</li>
            <li><b>Рывок-пролом</b> (<code>Shift+ПКМ</code> топором) — рывок + кровотечение</li>
            <li><b>Стойка закалки:</b> заточка, ремонт (+35% слитком), пропитка брони воском/маслом</li>
            <li><b>Дуэль:</b> <code>/mc duel &lt;игрок&gt;</code> (до 1 HP, вещи сохраняются)</li>
          </ul>
        </div>
      </div>
      <h2 class="sec-title">Сложность мира, 10 строений с NPC и Terralith</h2>
      <div class="grid-2">
        <div class="card">
          <div class="card-title">Опасность мира (<code>/mc danger</code>)</div>
          <ul>
            <li><b>Ночь:</b> ×1.25 HP / ×1.20 урон • <b>Пещеры Y&lt;0:</b> ×1.55 / ×1.45</li>
            <li><b>Темпоральный шторм:</b> ×2.0 HP / ×1.65 урон</li>
            <li>Кровотечение (лечится повязкой), переломы от падений (шина)</li>
          </ul>
        </div>
        <div class="card">
          <div class="card-title">10 строений и полная совместимость с Terralith</div>
          <ul>
            <li>4 вида торговцев (стройматериалы, выживание, фермер, редкости)</li>
            <li>Древние руины, камера транслокатора, Архив резонанса</li>
            <li>Заброшенная кузница, хижина травника, Башня Джонаса</li>
            <li>Полная поддержка высот <b>Terralith −64..320</b>, климата и пород камня</li>
          </ul>
        </div>
      </div>
      <h2 class="sec-title">Монетная система и торговля с NPC (<code>/mc wallet</code>)</h2>
      <div class="grid-3">
        <div class="card clickable" data-open-item="coin_copper">
          <div class="card-head">${imgTag("coin_copper")}<div><div class="card-title">Медная монета</div><div class="card-sub">1 ед. • стак 64</div></div></div>
          <p>Базовая валюта. Падает с мобов (1–3), дрифтеров и саранчи (4–9), получается за продажу сырья NPC.</p>
        </div>
        <div class="card clickable" data-open-item="coin_silver">
          <div class="card-head">${imgTag("coin_silver")}<div><div class="card-title">Серебряная монета</div><div class="card-sub">10 медных монет</div></div></div>
          <p>Оплата инструментов, клещей, семян, Терра Прета, лекарств и напитков. Авто-размен и сдача работают в любом магазине NPC!</p>
        </div>
        <div class="card clickable" data-open-item="coin_gold">
          <div class="card-head">${imgTag("coin_gold")}<div><div class="card-title">Золотая монета</div><div class="card-sub">10 сер. = 100 медн.</div></div></div>
          <p>Высшая валюта. Падает с босса <b>Проклятый воин</b> в Башне Джонаса. Нужна для редких реликвий и оберегов.</p>
        </div>
      </div>
      <h2 class="sec-title">Бестиарий (7 мобов Vintage Story)</h2>
      <p style="color:var(--muted);font-size:0.9rem;margin-top:0">Естественный спавн мирных животных с едой (овцы, коровы, свиньи, куры, кролики) снижен до <b>45%</b> (разведение работает обычно). Все 7 врагов имеют собственные модели и уникальные способности!</p>
      <div class="grid-3">
        ${[
          ["mob_drifter", "Дрифтер", "24 HP • Руины / ночь", "Ржавый сгорбленный гуманоид. Дроп: ржавые шестерни, 2–4 м."],
          ["mob_deep_drifter", "Дрифтер глубин", "38 HP • Пещеры Y<0", "Кровотечение при ударе. Дроп: ядро дрифтера, темп. шестерня, 4–8 м."],
          ["mob_locust", "Коррумпированная саранча", "14 HP • Рой в шахтах", "Быстрый механический паук. Дроп: ржавая шестерня, 2–4 м."],
          ["mob_shiver", "Дрожатель", "34 HP • Ночь / шторм", "Быстрый охотник, накладывает тьму. Дроп: янтарь, темп. шестерня, 5–9 м."],
          ["mob_bowtorn", "Костяной стрелок", "26 HP • Дальний бой", "Стреляет с дистанции. Дроп: кости, ржавая шестерня, 3–6 м."],
          ["mob_rust_bell", "Ржавый колокол", "48 HP • Редко под землёй", "Звонит и призывает саранчу! Дроп: бронзовый колокол, 2–4 с."],
          ["mob_cursed_knight", "Проклятый воин", "90 HP • Босс Башни", "Ударная волна и щит. Дроп: 1 золотая монета, сталь, реликвия."],
        ].map(([id, n, sub, d]) => `
          <div class="card clickable" data-open-mob="${id}">
            <div class="card-head">${imgTag(id)}<div><div class="card-title">${n}</div><div class="card-sub">${sub}</div></div></div>
            <p>${d}</p><div class="click-hint">Открыть карточку моба →</div>
          </div>`).join("")}
      </div>`;
  }

  function pageRecipes() {
    const q = (document.getElementById("globalSearch")?.value || "").trim().toLowerCase();
    const list = DATA.recipes.filter(r => {
      if (recipeFilter !== "all" && r.type !== recipeFilter) return false;
      if (!q) return true;
      return r.out.toLowerCase().includes(q) || itemName(r.out).toLowerCase().includes(q);
    });
    return `
      ${hero("Все крафты и обжиг", "Точные сетки 3×3 прямо из кода плагина. Ванильная печь/плавильня/коптильня/бочка/зельеварка и др. отключены — мясо, тесто, булыжник→камень→гладкий камень, песок→стекло и глина→кирпич обжигаются прямо на горящем костре (ПКМ)! Также 2 булыжника + кремень = 2 гладких камня.")}
      <div class="filter-bar">
        ${[["all","Все"],["shaped","3×3 верстак"],["shapeless","Без формы"],["herbal","Аптекарский стол"],["fire","Костёр"]].map(([k,l]) =>
          `<button class="filter-btn ${recipeFilter===k?"active":""}" data-rf="${k}">${l}</button>`).join("")}
      </div>
      <div style="font-size:0.84rem;color:var(--dim);margin-bottom:10px">Показано: <b>${list.length}</b> из ${DATA.recipes.length}</div>
      <div class="recipes-grid">${list.map(renderRecipeCard).join("")}</div>`;
  }

  function pageGallery() {
    return `
      ${hero("Галерея моделей и команды", "Нажми на любой предмет или моба, чтобы посмотреть подробности.")}
      ${showcaseGrid("Мобы Vintage Story (7 моделей)", [
        "mob_drifter","mob_deep_drifter","mob_locust","mob_shiver",
        "mob_bowtorn","mob_rust_bell","mob_cursed_knight"
      ])}
      ${showcaseGrid("Монеты (курс 10:1)", [
        "coin_copper","coin_silver","coin_gold"
      ])}
      ${showcaseGrid("Инструменты и металлургия", [
        "flint_knife","copper_axe","copper_pickaxe","bronze_sword","bronze_shovel",
        "steel_pickaxe","steel_sword","smith_hammer","wooden_tongs","copper_tongs","smith_tongs","prospecting_pick",
        "copper_ingot","tin_ingot","bronze_ingot","steel_ingot","raw_tin"
      ])}
      ${showcaseGrid("Костёр, факелы и посуда", [
        "firestarter","unlit_torch","lit_torch","oil_lamp","firewood",
        "block_firepit_lit","block_crucible","block_crucible_molten","clay_pot_filled","clay_bowl","filled_clay_bowl"
      ])}
      ${showcaseGrid("Виноделие и напитки", [
        "block_fruit_press","block_ferment_barrel","block_alchemy_distiller",
        "apple_cider","blueberry_wine","honey_mead","ale_mug","aqua_vitae","alcohol_bandage"
      ])}
      ${showcaseGrid("Индустрия и темпоральный мир", [
        "block_bloomery","block_cementation_furnace","block_coal_coke_oven","block_glass_furnace",
        "block_jonas_beacon","block_rift_sensor","block_guild_banner","temporal_gear","rusty_gear"
      ])}
      <h2 class="sec-title">Команды сервера</h2>
      <div class="grid-2">
        <div class="card">
          <div class="card-title" style="margin-bottom:6px">Для игроков</div>
          <ul>
            <li><code>/mc h</code> — открыть игровой справочник</li>
            <li><code>/class</code> — выбор класса и прогресс</li>
            <li><code>/mc danger</code> — уровень опасности, климат и температура</li>
            <li><code>/mc wallet</code> — баланс монет (з. / с. / м.)</li>
            <li><code>/mc lock info|add|remove [ник]</code> — управление замком сундука</li>
            <li><code>/mc stance</code> — сменить боевую стойку воина</li>
            <li><code>/mc duel &lt;игрок&gt;</code> — безопасная дуэль до 1 HP</li>
            <li><code>/stall</code>, <code>/quest</code>, <code>/bill</code> — торговля и векселя</li>
          </ul>
        </div>
        <div class="card">
          <div class="card-title" style="margin-bottom:6px">Для администраторов</div>
          <ul>
            <li><code>/mc give &lt;ник&gt; &lt;предмет&gt; [кол-во]</code> — выдать предмет</li>
            <li><code>/mc mob &lt;тип&gt;</code> — призвать любого из 7 мобов</li>
            <li><code>/mc struct &lt;тип&gt;</code> — создать любое из 10 строений с NPC</li>
            <li><code>/mc kit &lt;ник&gt; &lt;набор&gt;</code> — выдать комплект</li>
            <li><code>/mc storm start|stop</code> — темпоральный шторм</li>
            <li><code>/mc reload</code> — перезагрузить настройки</li>
          </ul>
        </div>
      </div>`;
  }

  // ---- Modal opener ----
  function openDetailModal(key) {
    const info = DETAILS[key];
    if (!info) return;
    const recHtml = (info.recipes || []).map(recipeByOut).filter(Boolean).join("");
    document.getElementById("modalBody").innerHTML = `
      <div class="modal-head">
        ${imgTag(info.img)}
        <div><h2>${info.title}</h2><div class="modal-sub">${info.sub || ""}</div></div>
      </div>
      <p style="color:var(--text);font-size:0.96rem;margin:0">${info.text}</p>
      ${info.bullets ? `<div class="modal-section"><h4>Подробная инструкция</h4><ul>${info.bullets.map(b => `<li>${b}</li>`).join("")}</ul></div>` : ""}
      ${info.tip ? `<div class="modal-section"><p style="color:#f6d598"><b>Совет:</b> ${info.tip}</p></div>` : ""}
      ${recHtml ? `<div class="modal-section"><h4>Крафты</h4><div class="recipes-grid" style="grid-template-columns:1fr">${recHtml}</div></div>` : ""}
    `;
    showModal();
  }

  const MOBS = {
    mob_drifter: {
      cmd: "drifter", name: "Дрифтер", hp: "24 HP", where: "Ночь на поверхности, древние руины",
      look: "Сгорбленное существо, замотанное в бледные льняные волокна (погребальный саван), с пустой чёрной впадиной вместо лица, асимметричными длинными руками и ржавыми когтями.",
      abilities: ["Ближний бой (4.5 урона)", "В тёмных руинах охраняет тайники с реликвиями"],
      drops: [["rusty_gear", "Ржавая шестерня (65%)"], ["coin_copper", "2–4 медные монеты (90%)"]]
    },
    mob_deep_drifter: {
      cmd: "deep_drifter", name: "Дрифтер глубин", hp: "38 HP", where: "Пещеры ниже Y=0, засады в темноте, штормы",
      look: "Потемневший обугленный вариант дрифтера с металлическими рёбрами, торчащими ржавыми корнями, шипами и тусклой бирюзовой трещиной в груди и пустом лице.",
      abilities: ["Урон 7.0 + шанс 35% вызвать кровотечение (повязка / спиртовая повязка)", "Часто появляется в пещерных засадах без света"],
      drops: [["rusty_gear", "1–2 ржавые шестерни (85%)"], ["drifter_core", "Ядро дрифтера (30%)"], ["temporal_gear", "Темпоральная шестерня (14%)"], ["coin_copper", "4–8 медных монет (100%)"]]
    },
    mob_locust: {
      cmd: "locust", name: "Коррумпированная саранча", hp: "14 HP", where: "Шахты, камеры транслокаторов, призыв колокола",
      look: "Бронзово-медный механический паук с 6 тонкими суставчатыми ногами, сегментированным панцирем и светящейся бирюзовой линзой.",
      abilities: ["Очень быстрый роевой противник", "Призывается парами, когда рядом звонит Ржавый колокол"],
      drops: [["rusty_gear", "Ржавая шестерня (45%)"], ["coin_copper", "2–4 медные монеты (85%)"]]
    },
    mob_shiver: {
      cmd: "shiver", name: "Дрожатель", hp: "34 HP", where: "Ночь, глубокие пещеры, темпоральные штормы",
      look: "Низкий ползающий ужас с изогнутым позвоночником, рёбрами в пыльном льне, спинными шипами, пустой глазницей и длинными растопыренными конечностями.",
      abilities: ["Высокая скорость погони", "При ударе накладывает тьму на 3 секунды"],
      drops: [["rusty_gear", "1–2 ржавые шестерни (80%)"], ["amber_chunk", "Кусок янтаря (28%)"], ["temporal_gear", "Темпоральная шестерня (12%)"], ["coin_copper", "5–9 медных монет (100%)"]]
    },
    mob_bowtorn: {
      cmd: "bowtorn", name: "Костяной стрелок", hp: "26 HP", where: "Ночной лес, открытые пещеры, штормы",
      look: "Высокий тощий силуэт с изогнутой спиной, рёбрами под льном, опущенной головой с чёрной впадиной и массивным бронзовым самострелом на руке.",
      abilities: ["Стреляет с дистанции", "Опасен в сочетании с быстрыми саранчой и дрожателем"],
      drops: [["rusty_gear", "Ржавая шестерня (60%)"], ["coin_copper", "3–6 медных монет (95%)"]]
    },
    mob_rust_bell: {
      cmd: "rust_bell", name: "Ржавый колокол", hp: "48 HP", where: "Редко под землёй, камеры транслокаторов",
      look: "Состаренный бронзово-железный колокол на опоре-позвоночнике с растопыренными механическими лапами и светящимся бирюзовым языком внутри.",
      abilities: ["При приближении игрока громко звонит (каждые 24 сек)", "Призывает 2 Коррумпированные саранчи на подмогу!"],
      drops: [["bell_bronze", "Бронзовый колокол (60%)"], ["temporal_gear", "Темпоральная шестерня (45%)"], ["coin_silver", "2–4 серебряные монеты (100%)"]]
    },
    mob_cursed_knight: {
      cmd: "cursed_knight", name: "Проклятый воин", hp: "90 HP", where: "Мини-босс Башни Джонаса",
      look: "Тяжёлый страж в тёмно-стальной кирасе с рогатым шлемом, багровым визором, бронзовыми наплечниками, рваным плащом, фальксом и башенным щитом.",
      abilities: ["Высокий урон (10.5) и мощный запас здоровья", "Ударная волна с отбрасыванием каждые 7 секунд"],
      drops: [["coin_gold", "1 золотая монета (100%)"], ["steel_ingot", "Стальной слиток (65%)"], ["ancient_relic", "Древняя реликвия (55%)"], ["temporal_gear", "Темпоральная шестерня (35%)"]]
    }
  };

  function openMobModal(mobId) {
    const mob = MOBS[mobId];
    if (!mob) return;
    const dropRows = mob.drops.map(([id, label]) => `
      <div class="wine-row clickable" data-open-item="${id}" style="padding:7px 10px">
        ${slotHtml({ id, label: itemName(id) }, false, 1)}
        <span style="color:var(--text);font-size:0.9rem">${label}</span>
      </div>`).join("");
    document.getElementById("modalBody").innerHTML = `
      <div class="modal-head">
        <img src="img/${mobId}.png" alt="${mob.name}" style="width:128px;height:128px;image-rendering:pixelated;border-radius:8px;background:#1a140e;border:1px solid var(--border);padding:4px" />
        <div><h2>${mob.name}</h2><div class="modal-sub">Моб бестиария • ${mob.hp} • ${mob.where}</div></div>
      </div>
      <div class="modal-section"><h4>Внешний вид</h4><p>${mob.look}</p></div>
      <div class="modal-section"><h4>Способности</h4><ul>${mob.abilities.map(a => `<li>${a}</li>`).join("")}</ul></div>
      <div class="modal-section"><h4>Дроп при победе</h4>${dropRows}</div>
      <div class="modal-section"><h4>Призыв (админ)</h4><p><code>/mc mob ${mob.cmd}</code></p></div>
    `;
    showModal();
  }

  const catalogue = Object.values(ITEMS).filter(x=>x.how).sort((a,b)=>a.name.localeCompare(b.name,"ru"));
  const normal = s=>s.toLowerCase().replaceAll("ё","е").replaceAll("_"," ");
  let group = "";
  function pageCatalog(){
    const words=normal(document.getElementById("globalSearch").value).trim().split(/\s+/);
    const results=catalogue.filter(v=>!group||v.kind===group).map(v=>{
      const name=normal(v.name+" "+v.id), body=normal(v.desc+" "+v.how+" "+v.use);
      return {v,score:words.reduce((n,w)=>n+(name.includes(w)?0:body.includes(w)?1:1000),0)};
    }).filter(x=>x.score<1000).sort((a,b)=>a.score-b.score);
    return hero("Справочник предметов","Выберите предмет, чтобы увидеть способ получения, расход материалов и применение.")+
      matchesGuides(words)+'<div class="filter-bar">'+["",...new Set(catalogue.map(x=>x.kind))].map(k=>
      `<button class="filter-btn ${k===group?"active":""}" data-kind="${k}">${k||"Все"}</button>`).join("")+
      `</div><p>Найдено ${results.length} из ${catalogue.length}</p><div class="item-list">`+
      results.map(({v})=>`<button class="entry" data-open-item="${v.id}">${imgTag(v.id)}<span><small>${v.kind}</small><strong>${v.name}</strong></span></button>`).join("")+
      '</div>'+(results.length?"":"<p>Снимите фильтр или введите часть названия предмета.</p>");
  }

  const jump = k=>`<button class="plan-jump" data-open-item="${k}">${itemName(k)}</button>`;
  function ingredients(r){
    const counts=new Map();
    for(const c of (r.grid||r.ings||[r.in]).filter(Boolean)){
      const key=c.id||c.mat;
      const prev=counts.get(key);
      counts.set(key,{...c,n:prev?prev.n+1:1});
    }
    return [...counts.values()].map(c=>`<li>${c.n} × ${c.id&&ITEMS[c.id]?jump(c.id):c.label}</li>`).join("");
  }
  let trail=[];
  function openItemModal(itemId,back=false) {
    if (MOBS[itemId]) { openMobModal(itemId); return; }
    const v=ITEMS[itemId];
    if (!v) return;
    if(!back && trail.at(-1)!==itemId) trail.push(itemId);
    const recipes=DATA.recipes.filter(r=>r.out===itemId);
    const used=[...new Set([...DATA.recipes.filter(r=>(r.grid||r.ings||[r.in]).some(c=>c?.id===itemId)).map(r=>r.out),
       ...catalogue.filter(x=>x.links?.includes(itemId)).map(x=>x.id)])];
    const clay=DATA.clayPatterns.find(p=>p.out===itemId);
    const symbols={".":"",L:"Кожа",l:"Кожа ×2",P:"Пластина",C:"Кольца",M:"Ламель",J:"Камзол",T:"Штаны",H:"Кольч. шлем",B:"Кольч. рубаха",G:"Кольч. поножи",O:"Кольч. сапоги"};
    const root=document.getElementById("modalBody");
    root.innerHTML=`
      ${trail.length>1?'<button class="plan-jump" id="itemBack">← '+itemName(trail.at(-2))+'</button>':""}
      <div class="modal-head">${imgTag(itemId)}<div><h2>${v.name}</h2><div class="modal-sub">${v.kind} · ${itemId}</div></div></div>
      <div class="modal-section"><h4>Назначение</h4><p>${v.use.startsWith(v.desc)?v.desc.split(". ")[0].replace(/\.$/,"")+".":v.desc}</p></div>
      <div class="modal-section"><h4>Как получить</h4><ol>${v.steps.map(x=>"<li>"+x+"</li>").join("")}</ol>
      ${v.plan?`<div class="armor-grid">${[...v.plan].map(c=>"<span>"+symbols[c]+"</span>").join("")}</div>`:""}
      ${(v.links||[]).map(jump).join(" ")}
      ${recipes.map((r,i)=>`<div class="method"><b>${recipes.length>1?"Способ "+(i+1)+" · ":""}Выход ×${r.amt||1}</b><ul>${ingredients(r)}</ul>${renderRecipeCard(r)}</div>`).join("")}
      </div>
      ${TRADE.itemExtra(itemId)}
      ${clay?`<div class="modal-section"><h4>Лепка снизу вверх</h4><div class="layer-list">${clay.layers.map((rows,i)=>`<div>Слой ${i+1}<div class="layer-grid">${[...rows.join("")].map(c=>c==="#"?"<b></b>":"<i></i>").join("")}</div></div>`).join("")}</div></div>`:""}
      <div class="modal-section"><h4>Как использовать</h4><p>${v.use}</p>${v.guide?guideLink(v.guide):""}</div>
      ${used.length?'<div class="modal-section"><h4>Связанные предметы и рецепты</h4>'+used.map(jump).join(" ")+'</div>':""}`;
    showModal();
    root.parentElement.scrollTop=0;
    if(trail.length>1)document.getElementById("itemBack").onclick=()=>{trail.pop();openItemModal(trail.at(-1),true)};
  }
  function showModal() {
    const m = document.getElementById("detailModal");
    m.classList.remove("hidden");
    m.setAttribute("aria-hidden", "false");
    bindModalLinks();
    document.querySelectorAll("#modalBody [data-guide]").forEach(b=>b.onclick=()=>{closeModal();document.querySelector('.nav-btn[data-page="'+b.dataset.guide+'"]').click()});
  }

  function closeModal() {
    trail=[];
    const m = document.getElementById("detailModal");
    m.classList.add("hidden");
    m.setAttribute("aria-hidden", "true");
  }

  function bindModalLinks() {
    document.querySelectorAll("#modalBody [data-open-item]").forEach(el => {
      el.onclick = (e) => { e.stopPropagation(); openItemModal(el.dataset.openItem); };
    });
  }

  function kpiRow(pairs) {
    return `<div class="class-kpi-grid">${pairs.map(([l, v]) => `
      <div class="class-kpi"><div class="class-kpi-label">${l}</div><div class="class-kpi-val">${v}</div></div>`).join("")}</div>`;
  }

  function classRecipes(ids) {
    const html = ids.map(id => recipeByOut(id)).filter(Boolean).join("");
    return html ? `<div class="recipes-grid">${html}</div>` : "";
  }

  function pageClassCommoner() {
    return `
      ${hero("Простолюдин", "Стартовое сословие каждого нового игрока. Подойди к Старейшине (или введи /class), чтобы выбрать одну из 9 профессий.")}
      ${kpiRow([["Роль", "Старт и базовое выживание"], ["Доступные ремёсла", "Дерево, камень, костёр, глина"], ["Смена класса", "Старейшина или /class"]])}
      <h2 class="sec-title">Что доступно сразу</h2>
      <div class="grid-2">
        <div class="card"><div class="card-title">Разрешённые механики</div><ul>
          <li>Откалывание кремня (5×5): нож, топор и копьё</li>
          <li>Полная валка деревьев (топором от кремнёвого)</li>
          <li>Дрова (<code>2 бревна → 8 дров</code>), поленницы (до 32 шт.)</li>
          <li>Костёр, огниво, факелы (поджиг от огнива/костра)</li>
          <li>Лепка из глины (8×8), обжиг посуды и готовка в кастрюле</li>
          <li>Торговля с NPC монетами (<code>/mc wallet</code>) и сундук на замке</li>
        </ul></div>
        <div class="card"><div class="card-title">Ограничения без профессии</div><ul>
          <li>Нельзя ковать металл на наковальне и плавить в домне</li>
          <li>Недоступны боевые стойки, рывок топором и удар щитом (только Воин)</li>
          <li>Нет классовых бонусов сбора, урона, перегонки и медицины</li>
          <li>Подтверждение ступени не требуется — выбери профессию у Старейшины</li>
        </ul></div>
      </div>
      ${classRecipes(["firestarter", "unlit_torch", "block_firepit", "block_locked_chest"])}`;
  }

  function pageClassSmith() {
    return `
      ${hero("Кузнец", "Полный цикл металлургии Vintage Story: руда и кусочки (45 = 1 слиток), тигель на костре, клещи 3 видов, изложницы 2×2, оттиск литейных форм, горн, домна, воксельная ковка молотом и 4 вида доспехов.")}
      ${kpiRow([["Ступень брони", "С 3 ур. кузнеца"], ["Ван. наковальня", "С 4 ур. кузнеца"], ["Подтверждение уровня", "Любая наковальня / домна / горн"], ["Станции", "Горн, домна, меха, 5 наковален"]])}

      <h2 class="sec-title">Работа, уровни и ограничения</h2>
      <div class="grid-2">
        <div class="card"><div class="card-title">Прогрессия по ступеням</div><ul>
          <li><b>1–2 ур.:</b> медь, каменная наковальня, изложницы, тигель, горн, базовые инструменты</li>
          <li><b>3 ур.:</b> бронза (41 кусочек меди + 4 олова в тигле или слитки в домне с дутьём), схемы брони (кольчуга/ламелляр/пластинная/латы)</li>
          <li><b>4 ур.:</b> железо, ванильная наковальня, стальная сборка</li>
          <li><b>5 ур.:</b> сталь (железо + точное число угля + дутьё), цементация</li>
          <li>Бонус за уровень: выше скорость нагрева, шире рабочее окно, ниже шанс брака, шанс сберечь сырьё</li>
        </ul></div>
        <div class="card"><div class="card-title">Как ковать и отливать (важно!)</div><ul>
          <li><b>Тигель на костре:</b> до 180 ед. (4 слитка); плавит руду, кусочки, блоки руды и слитки</li>
          <li><b>Остывание в изложнице/форме:</b> достать можно только при <b>≤200°C</b> (или облить ведром воды −350°C)</li>
          <li><b>Литейные формы:</b> слепи из глины <b>квадрат под оттиск</b> (2 сл.) → нажми выкованной деталью / молотом / гео-молотом → сломай → обожги! *(Наковальня лепится в 9 слоёв.)*</li>
          <li><b>Ковка только в мире:</b> в GUI наковальни ковка отключена — выложи заготовку и бей молотом по пикселям</li>
          <li><b>Опыт (XP):</b> добыча олова/руды, выплавка меди/бронзы/железа/стали, ковка деталей</li>
        </ul></div>
      </div>
      <h2 class="sec-title">Рабочие блоки и инструменты кузнеца</h2>
      ${classRecipes(["block_stone_anvil", "block_forge_hearth", "block_blast_furnace", "block_bellows", "block_bloomery", "block_cementation_furnace", "block_coal_coke_oven", "block_glass_furnace", "smith_hammer", "wooden_tongs", "copper_tongs", "smith_tongs"])}
      ${showcaseGrid("Наковальни, слитки и формы", ["block_stone_anvil", "block_copper_anvil", "block_bronze_anvil", "block_iron_anvil", "block_steel_anvil", "copper_ingot", "tin_ingot", "bronze_ingot", "steel_ingot", "block_crucible_molten", "block_ingot_mold_filled", "mold_anvil"])}`;
  }

  function pageClassFarmer() {
    return `
      ${hero("Фермер", "Земледелие, почва N/P/K, Терра Прета, мельницы, маслобойня, животноводство, сыр, пчеловодство, хлебопечение и хранение урожая.")}
      ${kpiRow([["Подтверждение уровня", "Мельница / компостер / пашня"], ["Основной доход", "Урожай, мука, масло, сыр, мёд"], ["Хранение", "Погреб-ледник, сосуд-погреб"], ["Бонус мира", "Аура роста культур"]])}
      <h2 class="sec-title">Механики и источники опыта</h2>
      <div class="grid-2">
        <div class="card"><div class="card-title">Функции фермера</div><ul>
          <li>Аура ускорения роста грядок вокруг себя</li>
          <li><b>Почва N/P/K</b> и создание плодородной <b>Терра Прета</b> в компостном ящике</li>
          <li><b>Мельница / жернова:</b> помол зерна в муку, тесто и лепёшки/пироги</li>
          <li><b>Маслобойня</b> (растительное масло), <b>сырный пресс</b> (сыр), <b>фруктовый пресс</b> (сок)</li>
          <li><b>Кормушка</b> для животных, <b>улей</b> (мёд и воск), <b>ткацкий станок</b> (лён и ткань)</li>
          <li><b>Пугало</b> (ускоряет урожай и отпугивает мобов в радиусе 14 бл.)</li>
        </ul></div>
        <div class="card"><div class="card-title">Хранение и опыт (XP)</div><ul>
          <li><b>Закрытый погреб</b> замедляет порчу втрое. Заправленный ледник дополнительно удваивает срок на время заряда</li>
          <li>Герметизация горшков воском хранит похлёбку <b>×8</b> дольше</li>
          <li><b>Опыт (XP):</b> сбор урожая (бонус в идеальных условиях), приручение, разведение, помол, отжим масла</li>
        </ul></div>
      </div>
      <h2 class="sec-title">Рабочие блоки фермера</h2>
      ${classRecipes(["block_mill", "block_oil_press", "block_compost_bin", "block_feed_trough", "block_barrel", "block_storage_vessel", "block_cellar_icebox", "block_skep", "block_clay_oven", "block_cheese_press", "block_fruit_press", "block_loom_frame", "block_scarecrow"])}
      ${showcaseGrid("Продукты и материалы фермера", ["terra_preta", "flour", "plant_oil", "raw_dough", "flatbread", "cheese_wheel", "aged_cheese", "meat_pie", "berry_pie", "beeswax", "linen_cloth", "clay_pot_filled"])}`;
  }

  function pageClassWarrior() {
    return `
      ${hero("Воин", "Единственный класс с боевыми стойками, рывком-проломом топором и оглушающим ударом щитом. Защита поселений, дуэли и боссы Башни Джонаса.")}
      ${kpiRow([["Подтверждение уровня", "Точильный камень / кузнечный стол"], ["Особые приёмы", "Только у Воина!"], ["Стойки (Shift+ПКМ меч)", "Защита / Ярость / Парирование / Прорыв"], ["Дуэли", "/mc duel <игрок> (до 1 HP)"]])}
      <h2 class="sec-title">Боевая система Воина</h2>
      <div class="grid-2">
        <div class="card"><div class="card-title">4 боевые стойки (<code>Shift+ПКМ</code> мечом / <code>/mc stance</code>)</div><ul>
          <li><b>Защита:</b> −25% входящего урона, −10% атаки</li>
          <li><b>Ярость:</b> +25% атаки, +15% входящего, шанс оглушения</li>
          <li><b>Парирование:</b> окно рипоста 0.45с (<b>×2.1</b> ответный удар!)</li>
          <li><b>Прорыв:</b> +20% сквозного урона против брони и боссов</li>
        </ul></div>
        <div class="card"><div class="card-title">Уникальные приёмы и снаряжение</div><ul>
          <li><b>Рывок-пролом</b> (<code>Shift+ПКМ</code> топором, не молотом!): рывок, 6.5 урона, замедление и иссушение (кд 8с)</li>
          <li><b>Удар щитом</b> (<code>Shift+ЛКМ</code> со щитом): отбрасывание, 4.5 урона, оглушение (кд 6с)</li>
          <li><b>Серия побед:</b> усиление на ×3 / ×6 / ×10 убийств подряд</li>
          <li><b>Стойка закалки:</b> заточка (+20% урона на 40 ударов), ремонт (+35%), пропитка брони воском/маслом</li>
          <li><b>Опыт (XP):</b> убийства врагов и боссов, победы в дуэлях, отражение ударов</li>
        </ul></div>
      </div>
      <h2 class="sec-title">Блоки и снаряжение воина</h2>
      ${classRecipes(["block_weapon_rack", "block_war_banner", "block_trophy_mount", "tower_shield", "throwing_spear", "war_horn", "whetstone", "gambeson_chest"])}
      ${showcaseGrid("Арсенал и награды", ["steel_sword", "bronze_sword", "tower_shield", "throwing_spear", "war_horn", "whetstone", "veteran_sigil", "locust_plate", "mob_cursed_knight"])}`;
  }

  function pageClassMerchant() {
    return `
      ${hero("Купец", "Торговые лавки, контракты, векселя, ящики торговца и работа с 3-уровневой монетной экономикой.")}
      ${kpiRow([["Подтверждение уровня", "Прилавок / сундук / бочка"], ["Команды", "/stall · /quest · /bill · /mc wallet"], ["Валюта", "Медная (1) · Сер. (10) · Зол. (100)"], ["Векселя", "С 5 ступени купца"]])}
      <h2 class="sec-title">Торговля и механики купца</h2>
      <div class="grid-2">
        <div class="card"><div class="card-title">Функции купца</div><ul>
          <li><b>Торговый прилавок</b> (<code>/stall</code>) — личная лавка для продажи и скупки товаров у игроков</li>
          <li><b>Поручения на доставку</b> (<code>/quest take|deliver|status|cancel</code>) — награда монетами и XP</li>
          <li><b>Векселя</b> (<code>/bill &lt;игрок&gt; &lt;сумма&gt;</code>) — долговые расписки с 5 ступени</li>
          <li><b>8 типов NPC-торговцев</b> в структурах мира (покупка и продажа с авто-разменом монет!)</li>
        </ul></div>
        <div class="card"><div class="card-title">Монеты, защита и опыт</div><ul>
          <li><b>Медная (1 м.)</b> падает с обычных мобов и дрифтеров</li>
          <li><b>Серебряная (10 м.)</b> — основной расчёт за инструменты, семена и лекарства</li>
          <li><b>Золотая (100 м.)</b> — падает с босса Проклятый воин; редкие реликвии</li>
          <li><b>Сундук на замке</b> — невзламываемый и невзрываемый для хранения казны (<code>/mc lock</code>)</li>
          <li><b>Опыт (XP):</b> сделки через лавку, выполненные поручения, торговля и векселя</li>
        </ul></div>
      </div>
      <h2 class="sec-title">Блоки и предметы купца</h2>
      ${classRecipes(["block_merchant_stall", "block_trader_crate", "block_contract_board", "block_display_case", "block_guild_banner", "block_locked_chest", "merchant_seal", "guild_charter"])}
      ${showcaseGrid("Валюта и торговые предметы", ["coin_copper", "coin_silver", "coin_gold", "merchant_seal", "guild_charter", "block_locked_chest", "block_merchant_stall"])}`;
  }

  function pageClassMedic() {
    return `
      ${hero("Фельдшер", "Медицина, диагностика болезней, лечение кровотечений и переломов, травяные припарки, настойки и операции.")}
      ${kpiRow([["Подтверждение уровня", "Аптекарский стол / котёл / курильница"], ["Травы", "Хвощ (22%) · Корень (3%)"], ["Болезни и травмы", "Кровотечение, перелом, чума, яд"], ["Опыт (XP)", "Повязка +8 · Очищ. +15 · Операция +25"]])}
      <h2 class="sec-title">Врачебное дело и рецепты</h2>
      <div class="grid-2">
        <div class="card"><div class="card-title">Функции фельдшера</div><ul>
          <li><b>Аптекарский стол</b> — варка припарок, настоек (тепло, рудокоп, стойкость) и противоядий</li>
          <li><b>Курильница</b> — подавляет дебаффы и очищает воздух вокруг лагеря</li>
          <li><b>Операционный интерфейс</b> — лечение тяжёлых недугов и инфекций</li>
          <li><b>Ступка с пестиком</b> — растирание трав и кореньев</li>
        </ul></div>
        <div class="card"><div class="card-title">Травмы и лечение</div><ul>
          <li><b>Кровотечение</b> (пещеры, глубокие дрифтеры) → <b>Повязка</b> или <b>Спиртовая повязка</b></li>
          <li><b>Перелом ноги</b> (сильное падение) → <b>Шина</b></li>
          <li><b>Чума / отравление</b> → <b>Очищающее питьё</b>, <b>Тоник</b>, <b>Противоядие</b></li>
          <li>Огонь и лава → <b>Согревающая настойка</b> (3 мин огнестойкости)</li>
        </ul></div>
      </div>
      <h2 class="sec-title">Крафты на Аптекарском столе (точные рецепты и эффекты)</h2>
      <p style="color:var(--muted);font-size:0.9rem;margin-top:0">Открой <b>Аптекарский стол</b> (ПКМ) и нажми на нужное лекарство — плагин проверит ингредиенты в инвентаре и выдаст припарку или настойку.</p>
      ${classRecipes(["poultice_horsetail", "poultice_honey", "tincture_warmth", "tincture_miner", "tincture_ironblood", "antidote_elixir"])}
      <h2 class="sec-title">Блоки и медикаменты на верстаке</h2>
      ${classRecipes(["block_herbal_table", "block_censer", "mortar_pestle", "bandage", "alcohol_bandage", "splint", "herbal_salve", "cleanse_draught", "plague_tonic"])}
      <h2 class="sec-title">Все травы и лекарства (подробные описания)</h2>
      <div class="grid-3">
        ${[
          ["horsetail", "Хвощ полевой", "Трава (22% дроп)", "Выпадает с травы и папоротника. Нужен для припарок и противоядия."],
          ["medicinal_root", "Целебный корень", "Редкий (3% дроп)", "Выпадает с травы и папоротника. Основа всех настоек на Аптекарском столе."],
          ["poultice_horsetail", "Припарка из хвоща", "2× хвощ + бумага", "ПКМ — мгновенное лечение +6 HP."],
          ["poultice_honey", "Медовая припарка", "2× хвощ + мёд", "ПКМ — +10 HP и Регенерация II."],
          ["tincture_warmth", "Согревающая настойка", "Корень + бутылка + уголь", "ПКМ — огнестойкость на 3 мин."],
          ["tincture_miner", "Настойка рудокопа", "Корень + бутылка + светопыль", "ПКМ — Ночное зрение и Спешка II на 2 мин."],
          ["tincture_ironblood", "Настойка стойкости", "Корень + бутылка + железо", "ПКМ — Сопротивление урону на 90 сек."],
          ["antidote_elixir", "Противоядие", "Хвощ + сахар + бутылка", "ПКМ — снимает яд, иссушение и слабость."],
          ["bandage", "Перевязка", "Бумага + нитка + шерсть", "Останавливает кровотечение и лечит (+8 XP)."],
          ["alcohol_bandage", "Спиртовая повязка", "Аква Вита + повязка", "Усиленная стерильная перевязка от кровотечения."],
          ["splint", "Медицинская шина", "2× палка + нитка", "Лечит перелом ноги после падения."],
          ["herbal_salve", "Травяная мазь", "Миска + цветы + папоротник", "Смягчает симптомы и лечит лёгкие раны."],
          ["cleanse_draught", "Очищающий отвар", "Бутылка + сахар + арбуз", "Временное очищение болезней (+15 XP)."],
          ["plague_tonic", "Противочумное снадобье", "Бутылка + морковь + уголь", "Лечит чуму и тяжёлые инфекции."],
        ].map(([id, n, sub, d]) => `
          <div class="card clickable" data-open-item="${id}">
            <div class="card-head">${imgTag(id)}<div><div class="card-title">${n}</div><div class="card-sub">${sub}</div></div></div>
            <p>${d}</p><div class="click-hint">Открыть рецепт →</div>
          </div>`).join("")}
      </div>`;
  }

  function pageClassHunter() {
    return `
      ${hero("Охотник", "Мастер лука и выслеживания: повышенный урон на дистанции, подсветка добычи сквозь стены, метка на цель и богатая разделка туш.")}
      ${kpiRow([["Урон дальнего боя", "+20–28% со стрел"], ["Подтверждение уровня", "Стол лучника / мишень / тент"], ["Активная способность", "Shift+ПКМ луком (кд 18с)"], ["Метка добычи", "+30% урона на 8с"]])}
      <h2 class="sec-title">Способности и выживание охотника</h2>
      <div class="grid-2">
        <div class="card"><div class="card-title">Активные и пассивные умения</div><ul>
          <li><b>Следопыт (<code>Shift+ПКМ</code> луком/арбалетом):</b> подсвечивает всех животных и мобов в радиусе <b>32–48 блоков по горизонтали и 16 по высоте</b> на 6 секунд. Опыт даётся только при обнаружении цели</li>
          <li><b>Метка добычи:</b> попадание стрелой вешает метку на 8с — <b>+30% входящего урона</b> по цели!</li>
          <li><b>+20–28% урона</b> из лука и арбалета</li>
          <li><b>Богатая разделка:</b> +55% шанс на <b>животный жир</b> и +45% шанс на доп. <b>кожу</b> с животных (+8 XP)</li>
        </ul></div>
        <div class="card"><div class="card-title">Полезное в мире</div><ul>
          <li>Жир можно переплавлять/крафтить в <b>восковые свечи ×4</b></li>
          <li>Естественный спавн мирного скота снижен до <b>45%</b>, а <b>волки всегда агрессивны</b> — навыки охотника спасают от голода!</li>
          <li>5 видов мяса Vintage Story (красное, дичь, баранина, птица, крольчатина) — жарятся на костре (8с при ≥200°C)</li>
        </ul></div>
      </div>
      <h2 class="sec-title">Лагерь и экипировка охотника</h2>
      ${classRecipes(["block_camp_tent", "block_fish_trap", "fur_coat", "warm_hat", "leather_boots_fur", "snowshoes", "water_flask", "leather_backpack"])}
      ${showcaseGrid("Добыча и снаряжение", ["red_meat_raw", "red_meat_cooked", "bushmeat_raw", "bushmeat_cooked", "mutton_cooked", "poultry_cooked", "rabbit_meat_cooked", "animal_fat", "treated_leather", "fur_coat"])}`;
  }

  function pageClassLumberjack() {
    return `
      ${hero("Лесоруб", "Специалист по лесу, дровам, смоле и древесному углю. Рубит деревья быстрее и выгоднее всех.")}
      ${kpiRow([["Подтверждение уровня", "Колода для дров / поленница / верстак"], ["Сбор смолы", "ПКМ топором по бревну (кд 22–14 с)"], ["Бонусный дроп", "40–60% дрова · +12% древ. уголь"], ["Колода для дров", "1 бревно → 6 дров!"]])}
      <h2 class="sec-title">Способности и работа лесоруба</h2>
      <div class="grid-2">
        <div class="card"><div class="card-title">Активные и пассивные умения</div><ul>
          <li><b>Сбор свежей смолы:</b> <code>ПКМ</code> любым топором (кроме кузнечного молота) по живому бревну → <b>1–2 смолы</b> (кд 22–14 с, +10 XP)</li>
          <li><b>Бонус при валке:</b> при валке целого дерева до 16 брёвен дают <b>40–60%</b> шанс на доп. <b>дрова</b> и <b>12%</b> на <b>древесный уголь</b> (+2.5 XP)</li>
          <li><b>Штраф к луку:</b> −15% урона из дальнего боя (профильный ближний бой и топор)</li>
          <li>Полная валка дерева за 1 подход (скорость зависит от тира топора)</li>
        </ul></div>
        <div class="card"><div class="card-title">Дрова, уголь и шахтные подпорки</div><ul>
          <li><b>Колода для дров:</b> ПКМ бревном → <b>6 дров</b> (вместо 4 с верстака!)</li>
          <li><b>Поленница:</b> до 32 дров в 4 яруса; <code>Shift+ПКМ</code> огнивом по 16+ дровам выжигает уголь</li>
          <li><b>Древесный уголь на костре:</b> <code>Shift+ПКМ</code> бревном → 2 др. угля (16с, ≥350°C)</li>
          <li><b>Шахтные подпорки:</b> защищают от обвалов ниже Y=0 (радиус 7 бл.)</li>
        </ul></div>
      </div>
      <h2 class="sec-title">Рабочие блоки и инструменты лесоруба</h2>
      ${classRecipes(["block_chopping_block", "block_resin_collector", "block_support_beam", "block_well_pulley", "rope_coil", "rope_ladder", "charcoal_pile_kit", "block_firepit"])}
      ${showcaseGrid("Лес и топливо", ["firewood", "block_firewood_stack_4", "block_chopping_block", "block_resin_collector", "resin", "block_support_beam", "flint_axe", "copper_axe", "bronze_axe", "steel_axe"])}`;
  }

  function pageClassClockmaker() {
    return `
      ${hero("Часовщик", "Механик технологий Джонаса и темпоральной стабильности. Ремонт транслокаторов, электрические разряды, остановка врагов и автоматизация.")}
      ${kpiRow([["Подтверждение уровня", "Транслокатор / маяк / вал"], ["Ремонт транслокатора", "1 шестерня (вместо 2!)"], ["Бонус шестерен", "25–37% с чудовищ"], ["Способности", "Разряд Джонаса · Стазис"]])}
      <h2 class="sec-title">Способности и механики часовщика</h2>
      <div class="grid-2">
        <div class="card"><div class="card-title">Активные умения</div><ul>
          <li><b>Разряд Джонаса</b> (<code>Shift+ПКМ</code> ржавой шестернёй, расходует 1 шт., кд 15с): 7,5–11,5 урона электричеством + замедление всем монстрам в 8×4×8 бл. (+14 XP)</li>
          <li><b>Темпоральный стазис</b> (<code>Shift+ПКМ</code> темп. шестернёй, не расходуется, кд 45с): сильное замедление и слабость всем монстрам в 10×6×10 бл. на 6с (+22 XP)</li>
        </ul></div>
        <div class="card"><div class="card-title">Технологии и бонусы</div><ul>
          <li><b>Транслокаторы:</b> чинит только часовщик, за <b>1 темпоральную шестерню</b></li>
          <li><b>25–37% шанс</b> выбить <b>ржавую шестерню</b> с любого монстра (+6 XP)</li>
          <li><b>Механическая энергия:</b> водяное/ветряное колесо, валы (до 12 бл.), угловые редукторы, сцепление, жернова, механический молот</li>
          <li><b>Защита от разломов:</b> Маяк Джонаса, датчик разломов, конденсатор и оберег</li>
        </ul></div>
      </div>
      <h2 class="sec-title">Блоки и устройства часовщика</h2>
      ${classRecipes(["block_jonas_beacon", "block_rift_sensor", "block_water_wheel", "block_wind_wheel", "block_wooden_axle", "block_angled_gear", "block_clutch", "block_quern", "block_helve_hammer", "temporal_capacitor", "locator_compass", "rift_ward"])}
      ${showcaseGrid("Детали Джонаса и механика", ["rusty_gear", "temporal_gear", "jonas_part", "temporal_capacitor", "locator_compass", "rift_ward", "block_jonas_beacon", "block_rift_sensor"])}`;
  }

  function pageClassAlchemist() {
    return `
      ${hero("Алхимик", "Мастер брожения, перегонки крепких спиртов, Аква Виты, эликсиров и боевого исцеляющего пара.")}
      ${kpiRow([["Подтверждение уровня", "Перегонный куб / винная бочка"], ["Брожение", "×2 быстрее!"], ["Двойная перегонка", "35–47% шанс на +1 бутылку"], ["Способность", "Алхимический пар (кд 20с)"]])}
      <h2 class="sec-title">Способности и виноделие алхимика</h2>
      <div class="grid-2">
        <div class="card"><div class="card-title">Активные и пассивные умения</div><ul>
          <li><b>Алхимический пар</b> (<code>Shift+ПКМ</code> с любой настойкой, бренди или Аква Витой, кд 20с): <b>Регенерация II</b> на 8–12 с раненым и отравленным, расходуется одна доза. Помогает себе и союзникам в 8 бл. + снятие яда и иссушения (+15 XP)</li>
          <li><b>Ускоренное брожение ×2</b> в винной бочке</li>
          <li><b>35% шанс двойного выхода</b> при дистилляции в перегонном кубе</li>
          <li><b>Ускоренное отрезвление</b> — безопаснее работает с крепким алкоголем и Аква Витой</li>
        </ul></div>
        <div class="card"><div class="card-title">Цепочка виноделия и алхимии</div><ul>
          <li><b>Фруктовый пресс:</b> ягоды/яблоки → сок; <b>бочка:</b> сок → сидр/вино/медовуха</li>
          <li><b>Перегонный куб:</b> вино/сидр/медовуха → бренди / зерновой спирт → <b>Аква Вита</b></li>
          <li><b>Эликсир ясности</b>, <b>жидкий огонь</b>, <b>спиртовая повязка</b></li>
          <li>Подробная схема всех этапов — в разделе «6. Виноделие и Аква Вита»</li>
        </ul></div>
      </div>
      <h2 class="sec-title">Блоки и рецепты алхимика</h2>
      ${classRecipes(["block_alchemy_distiller", "block_ferment_barrel", "block_fruit_press", "wine_bottle_empty", "honey_wort", "cranberry_juice", "honey_mead", "alcohol_bandage", "blasting_powder", "blasting_bomb"])}
      ${showcaseGrid("Напитки и эликсиры", ["apple_juice", "apple_cider", "blueberry_wine", "honey_mead", "apple_brandy", "fruit_brandy", "honey_brandy", "grain_spirit", "aqua_vitae", "elixir_clarity", "liquid_fire"])}`;
  }

  function renderNav() {
    const btn = n => `
      <button class="nav-btn ${activePage === n.id ? "active" : ""}" data-page="${n.id}">
        ${imgTag(n.icon)}<span>${n.label}</span>
      </button>`;
    document.getElementById("navList").innerHTML =
      `<div class="nav-group-label">Основы и механики</div>` +
      NAV.map(btn).join("") +
      `<div class="nav-group-label">Классы (${CLASS_NAV.length})</div>` +
      CLASS_NAV.map(btn).join("");
    document.querySelectorAll(".nav-btn").forEach(b => {
      b.onclick = () => {
        activePage = b.dataset.page;
        group="";document.getElementById("globalSearch").value="";
        history.replaceState(null,"","#"+activePage);
        stopClayAnim();
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    });
  }

  function stopClayAnim() {
    if (clayAnimTimer) { clearInterval(clayAnimTimer); clayAnimTimer = null; }
  }

  function bindDynamic() {
    document.querySelectorAll("[data-kind]").forEach(b=>b.onclick=()=>{group=b.dataset.kind;render()});
    document.querySelectorAll("[data-detail]").forEach(el => {
      el.onclick = () => openDetailModal(el.dataset.detail);
    });
    document.querySelectorAll("[data-open-mob]").forEach(el => {
      el.onclick = (e) => { e.stopPropagation(); openMobModal(el.dataset.openMob); };
    });
    document.querySelectorAll("#contentRoot [data-open-item]").forEach(el => {
      el.onclick = (e) => { e.stopPropagation(); openItemModal(el.dataset.openItem); };
    });
    document.querySelectorAll("[data-clay-idx]").forEach(btn => {
      btn.onclick = () => {
        selectedClayIdx = Number(btn.dataset.clayIdx);
        selectedClayLayer = 0;
        stopClayAnim();
        const m = document.getElementById("clayMount");
        if (m) { m.innerHTML = renderClayViewer(); bindDynamic(); }
      };
    });
    document.querySelectorAll("[data-layer]").forEach(btn => {
      btn.onclick = () => {
        selectedClayLayer = Number(btn.dataset.layer);
        stopClayAnim();
        const m = document.getElementById("clayMount");
        if (m) { m.innerHTML = renderClayViewer(); bindDynamic(); }
      };
    });
    const playBtn = document.getElementById("clayPlayBtn");
    if (playBtn) {
      playBtn.onclick = () => {
        if (clayAnimTimer) { stopClayAnim(); playBtn.textContent = "▶ Собрать"; return; }
        const cur = DATA.clayPatterns[selectedClayIdx];
        playBtn.textContent = "⏸ Стоп";
        clayAnimTimer = setInterval(() => {
          selectedClayLayer = (selectedClayLayer + 1) % cur.layers.length;
          const m = document.getElementById("clayMount");
          if (m) { m.innerHTML = renderClayViewer(); bindDynamic(); const pb = document.getElementById("clayPlayBtn"); if (pb) pb.textContent = "⏸ Стоп"; }
        }, 900);
      };
    }
    const rotL = document.getElementById("clayRotL");
    const rotR = document.getElementById("clayRotR");
    if (rotL) rotL.onclick = () => { clayYaw -= 0.4; drawClayIso(); };
    if (rotR) rotR.onclick = () => { clayYaw += 0.4; drawClayIso(); };
    const canvas = document.getElementById("clayCanvas");
    if (canvas) {
      let dragging = false, lastX = 0;
      canvas.onpointerdown = e => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); };
      canvas.onpointermove = e => { if (!dragging) return; clayYaw += (e.clientX - lastX) * 0.01; lastX = e.clientX; drawClayIso(); };
      canvas.onpointerup = () => { dragging = false; };
      drawClayIso();
    }
    document.querySelectorAll("[data-rf]").forEach(btn => {
      btn.onclick = () => { recipeFilter = btn.dataset.rf; render(); };
    });
    const slider = document.getElementById("intoxSlider");
    const status = document.getElementById("intoxStatus");
    if (slider && status) {
      const upd = () => {
        const v = Number(slider.value);
        let msg = "<span style='color:#7ec868'>Трезвый — ковка и работа на 100%.</span>";
        if (v >= 85) msg = "<span style='color:#d9624c'><b>Критическое опьянение (" + v + "%)</b> — руки дрожат, точная ковка заблокирована!</span>";
        else if (v >= 60) msg = "<span style='color:#e09a44'><b>Сильное опьянение (" + v + "%)</b> — тошнота и покачивание камеры, ковка затруднена.</span>";
        else if (v >= 15) msg = "<span style='color:#f6d598'>Лёгкое опьянение (" + v + "%) — тепло, бодрость и регенерация.</span>";
        status.innerHTML = msg;
      };
      slider.oninput = upd;
      upd();
    }
  }

  function render() {
    renderNav();
    const map = {
      ...Object.fromEntries(Object.keys(books).map(k=>[k,()=>guidePage(k)])),
      catalog: pageCatalog, start: pageStart, tools: pageTools, firepit: pageFirepit, clay: pageClay,
      armor: pageArmor, workshops: pageWorkshops, metal: pageMetal, wine: pageWine, homestead: pageHomestead, industry: pageIndustry,
      mech: pageMech, world: pageWorld, recipes: pageRecipes, gallery: pageGallery,
      class_commoner: pageClassCommoner, class_smith: pageClassSmith,
      class_farmer: pageClassFarmer, class_warrior: pageClassWarrior,
      class_merchant: pageClassMerchant, class_medic: pageClassMedic,
      class_hunter: pageClassHunter, class_lumberjack: pageClassLumberjack,
      class_clockmaker: pageClassClockmaker, class_alchemist: pageClassAlchemist,
    };
    for(const n of TRADE.nav)map[n.id]=()=>TRADE.page(n.id);
    for(const n of CLASS_NAV){const old=map[n.id],full=TRADE.guide(n.id.slice(6));if(old&&full)map[n.id]=()=>full+`<h2 class="sec-title">Умения, прежние станки и рецепты</h2>`+old();}
    const cross={start:["class_wizard","pantry","repair","field"],metal:["repair","field"],class_smith:["repair","field"],class_warrior:["repair"],homestead:["pantry","field"],firepit:["pantry","repair"],class_farmer:["pantry","field"],armor:["repair"],tools:["field","repair"],workshops:["field","repair"],clay:["class_potter"],industry:["class_glassblower"]};
    const related = ["start","class_smith","metal","clay","recipes"].includes(activePage) ? '<button class="plan-jump" data-guide="armor">Как ковать броню</button>' : "";
    const workshop = activePage.startsWith("class_") || activePage==="start" ? '<button class="plan-jump" data-guide="workshops">Приёмы и столы</button>' : "";
    document.getElementById("contentRoot").innerHTML = (activePage==="start"?'<button class="plan-jump" data-guide="catalog">Все предметы и способы получения</button>':"") + (cross[activePage]||[]).map(k=>guideLink(k)).join(" ") + related + workshop + (map[activePage] || pageStart)();
    if(activePage==="armor")document.getElementById("contentRoot").innerHTML+='<details class="card"><summary>33 комплекта и предмета одежды · вид спереди и сзади</summary><p>Развёртка текстур на схематичном персонаже. Нажмите для полного размера.</p><a href="img/armor-check.png"><img style="width:100%" src="img/armor-check.png" alt="Все варианты брони"></a></details>';
    document.querySelectorAll("[data-section]").forEach(b=>b.onclick=()=>document.getElementById(b.dataset.section)?.scrollIntoView());
    document.querySelectorAll("[data-guide]").forEach(b=>b.onclick=()=>document.querySelector('.nav-btn[data-page="'+b.dataset.guide+'"]').click());
    bindDynamic();
    TRADE.bind(openItemModal,k=>document.querySelector('.nav-btn[data-page="'+k+'"]').click());
    document.querySelectorAll("[data-spell]").forEach(b=>b.onclick=()=>{
      document.querySelector('.nav-btn[data-page="class_wizard"]').click();
      const el=document.getElementById("spell-"+b.dataset.spell);
      el.scrollIntoView({block:"center",behavior:"instant"});el.classList.add("found");
    });
  }

  document.getElementById("modalClose").onclick = closeModal;
  document.getElementById("modalBackdrop").onclick = closeModal;
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

  const search = document.getElementById("globalSearch");
  search.addEventListener("input", () => {
    group="";
    activePage="catalog";
    history.replaceState(null,"","#catalog");
    render();
    window.scrollTo(0,0);
  });

  render();
})();
