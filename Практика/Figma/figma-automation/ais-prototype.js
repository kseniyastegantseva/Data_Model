// Local Figma plugin entry point for Library (Copy).
const FILE_KEY = 'lo3SOupIVuYowMJ1EPhNUm';
const SCOPE = 'library-ais-v1';
const FLOW = 'АИС «Библиотека» · читатель и библиотекарь';
const STAFF_FLOW = 'АИС «Библиотека» · обработка поступившей заявки';
const CATALOG_REVISION = 'catalog-directory-v2';
const STAFF_FUND_REVISION = 'staff-fund-v1';
const PROTOTYPE_REVISION = 'anna-unavailable-v1';
const WIDTH = 1280;
const HEIGHT = 720;
const X = 270;
const CW = 974;

const C = {
  paper: 0xfaf6ef, white: 0xffffff, ink: 0x33262b, muted: 0x6a565a,
  wine: 0x783248, wineDark: 0x511e2d, rose: 0xf2e5e8, line: 0xe7dcd3,
  sand: 0xf0e8da, gold: 0xc89262, softGold: 0xf0d4ac, green: 0x275841,
  mint: 0xe4f0e9, red: 0x9b2d3f, pink: 0xf9e8e9, amber: 0x775526,
};
const regular = { family: 'Inter', style: 'Regular' };
const strong = { family: 'Inter', style: 'Semi Bold' };
const serif = { family: 'Georgia', style: 'Bold' };
const paint = hex => [{ type: 'SOLID', color: {
  r: (hex >> 16) / 255, g: ((hex >> 8) & 255) / 255, b: (hex & 255) / 255,
} }];

const catalog = [
  { key: 'war', title: 'Война и мир', author: 'Л. Н. Толстой', authorKey: 'tolstoy', genre: 'Роман', year: '1869', publisher: 'Эксмо', available: true },
  { key: 'holmes', title: 'Приключения Шерлока Холмса', author: 'А. К. Дойл', authorKey: 'doyle', genre: 'Детектив', year: '1892', publisher: 'АСТ' },
  { key: 'picnic', title: 'Пикник на обочине', author: 'А. Н. Стругацкий', authorKey: 'strugatsky', genre: 'Фантастика', year: '1972', publisher: 'Азбука' },
  { key: 'anna', title: 'Анна Каренина', author: 'Л. Н. Толстой', authorKey: 'tolstoy', genre: 'Роман', year: '1877', publisher: 'Эксмо', available: false },
  { key: 'crime', title: 'Преступление и наказание', author: 'Ф. М. Достоевский', authorKey: 'dostoevsky', genre: 'Роман', year: '1866', publisher: 'АСТ' },
];
const authors = [
  ['doyle', 'Дойл', 'Артур', 'Конан', 'Великобритания'],
  ['dostoevsky', 'Достоевский', 'Фёдор', 'Михайлович', 'Россия'],
  ['strugatsky', 'Стругацкий', 'Аркадий', 'Натанович', 'Россия'],
  ['tolstoy', 'Толстой', 'Лев', 'Николаевич', 'Россия'],
];
const reader = 'Анна Иванова';
const librarian = 'Елена Соколова';
const requestNo = 'БР-104';
const pickup = '21.12.2026';
const inventory = 'INV-001';
const shelf = 'Зал 1, полка 2';
const december = [
  ['БР-103', 'Иван Петров', 'Война и мир', '14.12.2026', 'Готова к выдаче'],
  ['БР-102', 'Мария Смирнова', 'Война и мир', '12.12.2026', 'Выдана'],
  ['БР-101', 'Иван Петров', 'Приключения Шерлока Холмса', '08.12.2026', 'Истекла'],
];

function box(parent, name, x, y, w, h, fill, radius = 0, border) {
  const node = figma.createFrame();
  parent.appendChild(node);
  node.name = name.replace(/\s+·\s+/g, ' — ');
  node.resize(w, h);
  node.x = x;
  node.y = y;
  node.cornerRadius = radius;
  node.fills = fill === null ? [] : paint(fill);
  node.clipsContent = false;
  if (border !== undefined) {
    node.strokes = paint(border);
    node.strokeWeight = 1;
    node.strokeAlign = 'INSIDE';
  }
  return node;
}

function text(parent, value, x, y, opts = {}) {
  value = value.replace(/\s+·\s+/g, ' — ');
  const node = figma.createText();
  parent.appendChild(node);
  node.name = value.split('\n')[0].slice(0, 65);
  node.fontName = opts.face ?? regular;
  node.fontSize = opts.size ?? 15;
  node.lineHeight = { unit: 'PERCENT', value: opts.face === serif ? 117 : 135 };
  node.characters = value;
  node.fills = paint(opts.color ?? C.ink);
  node.x = x;
  node.y = y;
  if (opts.width) {
    node.textAutoResize = 'HEIGHT';
    node.resize(opts.width, node.height);
  }
  return node;
}

function brand(parent, x, y) {
  const mark = box(parent, 'Знак библиотеки', x, y + 5, 39, 38, null);
  box(mark, 'Корешок 1', 1, 8, 8, 26, C.gold, 2);
  box(mark, 'Корешок 2', 13, 3, 8, 31, C.softGold, 2);
  const tilted = box(mark, 'Корешок 3', 26, 10, 8, 23, 0xd5a2a3, 2);
  tilted.rotation = 12;
  text(parent, 'Библиотека', x + 47, y, { face: serif, size: 23, color: C.white });
  text(parent, 'Библиотечный фонд', x + 48, y + 29, { size: 11, color: 0xf2dce0 });
}

const kitSpec = {
  action: [
    ['Основная', 'Продолжить', C.wine, C.white],
    ['Вторичная', 'Назад', C.white, C.wineDark, C.line],
    ['Опасная', 'Отменить заявку', C.red, C.white],
    ['Недоступная', 'Недоступно', C.sand, C.muted],
  ],
  status: [
    ['Новая', 'Принята', C.sand, C.amber],
    ['Готова', 'Готова к выдаче', C.mint, C.green],
    ['Выдана', 'Выдана', C.rose, C.wineDark],
    ['Истекла', 'Истекла', C.pink, C.red],
  ],
  field: [
    ['Обычное', 'Выберите значение', C.white, C.muted, C.line],
    ['Выбранное', 'Выбранное значение', C.white, C.ink, C.wine],
    ['Ошибка', 'Заполните поле', C.pink, C.red, C.red],
  ],
};

function createKit(page, track) {
  const setup = [
    ['action', 'АИС / Кнопка', 'Кнопки действий', 164, 42, 184],
    ['status', 'АИС / Статус', 'Статусы заявки', 142, 30, 180],
    ['field', 'АИС / Поле', 'Поля выбора', 244, 44, 192],
  ];
  const bounds = page.children.map(n => n.absoluteBoundingBox).filter(Boolean);
  const left = Math.max(0, ...bounds.map(b => b.x + b.width)) + 128;
  const board = track(box(page, 'АИС · Компоненты бронирования', left, 0, 1040, 798, C.paper, 18, C.line));
  board.setPluginData('ais-owner', SCOPE);
  const top = box(board, 'Заголовок', 0, 0, 1040, 116, C.wineDark, 18);
  text(top, 'Компоненты бронирования', 32, 24, { face: serif, size: 34, color: C.white });
  text(top, 'Читатель и библиотекарь', 33, 72, { color: 0xf2dce0 });

  const kit = {};
  let y = 144;
  for (const [family, name, caption, w, h, rowHeight] of setup) {
    text(board, caption, 33, y, { face: strong, size: 17 });
    const variants = kitSpec[family].map(([tone, label, fill, color, stroke], i) => {
      const variant = figma.createComponent();
      board.appendChild(variant);
      variant.name = 'Состояние=' + tone;
      variant.resize(w, h);
      variant.x = 34 + i * (w + 20);
      variant.y = y + 48;
      variant.fills = paint(fill);
      variant.cornerRadius = family === 'status' ? 16 : 8;
      if (stroke !== undefined) {
        variant.strokes = paint(stroke);
        variant.strokeAlign = 'INSIDE';
      }
      variant.layoutMode = 'HORIZONTAL';
      variant.primaryAxisSizingMode = 'FIXED';
      variant.counterAxisSizingMode = 'FIXED';
      variant.primaryAxisAlignItems = family === 'field' ? 'SPACE_BETWEEN' : 'CENTER';
      variant.counterAxisAlignItems = 'CENTER';
      variant.paddingLeft = variant.paddingRight = 12;
      variant.itemSpacing = 8;
      const labelNode = text(variant, label, 0, 0, { size: family === 'status' ? 12 : 14, color, face: strong });
      labelNode.name = 'Подпись';
      if (family === 'field') {
        const indicator = text(variant, '⌄', 0, 0, { face: strong, size: 17, color });
        indicator.name = 'Индикатор';
      }
      return variant;
    });
    const set = figma.combineAsVariants(variants, board);
    set.name = name;
    set.x = 32;
    set.y = y + 34;
    set.setPluginData('ais-family', family);
    kit[family] = Object.fromEntries(kitSpec[family].map(([tone], index) => [tone, variants[index]]));
    y += rowHeight;
  }
  const tokens = [C.wineDark, C.wine, C.paper, C.sand, C.mint, C.pink];
  text(board, 'Цвета интерфейса', 34, 716, { face: strong, size: 16 });
  tokens.forEach((value, i) => {
    box(board, 'Образец цвета', 34 + i * 145, 750, 21, 21, value, 5, C.line);
    text(board, '#' + value.toString(16).padStart(6, '0').toUpperCase(), 62 + i * 145, 751, { size: 12, color: C.muted });
  });
  return { board, kit };
}

function readKit(board) {
  return Object.fromEntries(board.children.filter(n => n.type === 'COMPONENT_SET').map(set => [
    set.getPluginData('ais-family'),
    Object.fromEntries(set.children.map(variant => [variant.variantProperties['Состояние'], variant])),
  ]));
}

function control(ctx, parent, family, tone, caption, x, y, w, route, indicator) {
  const instance = ctx.kit[family][tone].createInstance();
  parent.appendChild(instance);
  const label = instance.findOne(n => n.type === 'TEXT' && n.name === 'Подпись');
  label.characters = caption;
  if (indicator !== undefined) instance.findOne(n => n.type === 'TEXT' && n.name === 'Индикатор').characters = indicator;
  instance.name = caption;
  instance.resize(w, instance.height);
  instance.x = x;
  instance.y = y;
  if (route) instance.setPluginData('ais-route', route);
  return instance;
}

function action(ctx, parent, caption, x, y, w, route, tone = 'Основная') {
  return control(ctx, parent, 'action', tone, caption, x, y, w, route);
}

function field(ctx, parent, label, value, x, y, w, route, opts = {}) {
  text(parent, label, x, y, { face: strong, size: 13 });
  return control(ctx, parent, 'field', opts.tone ?? 'Обычное', value, x, y + 24, w, route, opts.indicator);
}

function status(ctx, parent, caption, x, y, w = 137) {
  const tones = { 'Принята': 'Новая', 'Готова к выдаче': 'Готова', 'Выдана': 'Выдана', 'Истекла': 'Истекла',
    'Есть в наличии': 'Готова', 'Нет в наличии': 'Новая' };
  return control(ctx, parent, 'status', tones[caption], caption, x, y, w);
}

function target(node, route) {
  node.setPluginData('ais-route', route);
  return node;
}

function rule(parent, x, y, w) {
  return box(parent, 'Разделитель', x, y, w, 1, C.line);
}

function sectionTitle(parent, title, x, y) {
  return text(parent, title, x, y, { face: serif, size: 23, color: C.wineDark });
}

function panel(parent, name, x, y, w, h) {
  return box(parent, name, x, y, w, h, C.white, 12, C.line);
}

function note(parent, heading, body, x, y, w, tone = 'info') {
  const fill = { info: C.sand, ok: C.mint, error: C.pink }[tone];
  const color = { info: C.wineDark, ok: C.green, error: C.red }[tone];
  const node = box(parent, heading, x, y, w, 70, fill, 8);
  text(node, heading, 15, 11, { face: strong, size: 14, color });
  text(node, body, 15, 35, { size: 13, width: w - 30, color });
  return node;
}

function errorDialog(parent, heading, detail) {
  const shade = box(parent, 'Затемнение', 0, 0, parent.width, parent.height, C.ink);
  shade.fills = paint(C.ink).map(fill => ({ ...fill, opacity: 0.24 }));
  const dialog = panel(shade, heading, (shade.width - 380) / 2, (shade.height - 162) / 2, 380, 162);
  text(dialog, heading, 22, 18, { face: strong, size: 18, color: C.wineDark });
  text(dialog, detail, 22, 50, { size: 14, width: 336 });
  return dialog;
}

function menuLink(parent, caption, x, y, w, route, active = false) {
  const node = box(parent, caption, x, y, w, 40, active ? C.rose : null, 7);
  text(node, caption, 12, 10, { size: 14, face: active ? strong : regular, color: active ? C.wineDark : C.white });
  return route ? target(node, route) : node;
}

function scopedKey(key, phase) {
  const varies = ['login', 'reader-home', 'staff-home', 'authors', 'genres'].includes(key) ||
    ['catalog', 'book-', 'author-', 'report-nov', 'fund-entry-'].some(prefix => key.startsWith(prefix));
  return varies && phase !== 'empty' ? key + '::' + phase : key;
}

function screen(ctx, key, title, role, subsection, detail) {
  const index = ctx.lanes[role]++;
  const lane = { entry: 0, reader: 1, staff: 2, paper: 3 }[role];
  const col = index % 6;
  const row = [0, 1, 31, 37][lane] + Math.floor(index / 6);
  const id = scopedKey(key, ctx.phase);
  const phaseLabel = id === key ? '' : ctx.phase === 'pending' ? ' · после отправки' : ' · после обработки';
  const node = ctx.track(box(ctx.mockups, 'АИС · ' + title + phaseLabel, ctx.baseX + col * (WIDTH + 104), ctx.baseY + row * (HEIGHT + 120),
    WIDTH, HEIGHT, C.paper));
  node.clipsContent = true;
  node.setPluginData('ais-owner', SCOPE);
  node.setPluginData('ais-screen', id);
  node.setPluginData('ais-phase', ctx.phase);
  ctx.screens[id] = node;
  if (role === 'entry') return node;

  const staff = role === 'staff';
  const menu = staff
    ? [['Главная', 'staff-home'], ['Заявки', '@queue'], ['Отчёт по броням', '@report'], ['Фонд', 'fund-entry-books']]
    : [['Главная', 'reader-home'], ['Каталог', 'catalog'], ['Авторы', 'authors'], ['Жанры', 'genres'], ['Мои заявки', '@requests']];
  const side = box(node, 'Боковая навигация', 0, 0, 232, HEIGHT, C.wine);
  brand(side, 20, 25);
  box(side, 'Разделитель', 20, 91, 192, 1, 0xa26472);
  text(side, staff ? 'Рабочее место библиотекаря' : 'Кабинет читателя', 21, 111, { size: 12, color: 0xf3dce0 });
  const isCurrent = route => key === route ||
    (route === 'fund-entry-books' && subsection === 'Фонд') ||
    (route === '@requests' && key.startsWith('requests-')) ||
    (route === '@queue' && key.startsWith('queue-')) ||
    (route === '@report' && key.startsWith('report-') && !key.endsWith('-menu'));
  menu.forEach(([caption, route], i) =>
    menuLink(side, caption, 17, 143 + 47 * i, 198, isCurrent(route) ? undefined : route, subsection === caption));
  box(side, 'Разделитель', 20, 597, 192, 1, 0xa26472);
  text(side, staff ? librarian : reader, 21, 614, { face: strong, size: 14, color: C.white });
  menuLink(side, 'Сменить роль', 10, 650, 200, 'login');

  const header = box(node, 'Шапка', 232, 0, 1048, 54, C.white);
  rule(header, 0, 53, 1048);
  text(header, staff ? 'Библиотекарь' : 'Читатель', 892, 17, { size: 13, face: strong, color: C.wineDark });
  if (subsection !== 'Фонд') text(node, title.split(' · ')[0], X, 76, { face: serif, size: 37, color: C.wineDark });
  if (detail) text(node, detail, X, 123, { color: C.muted, width: CW });
  return node;
}

function login(ctx) {
  const node = screen(ctx, 'login', 'Вход', 'entry');
  const hero = box(node, 'Библиотека', 0, 0, 510, HEIGHT, C.wineDark);
  brand(hero, 44, 44);
  text(hero, 'Библиотечный\nфонд', 47, 237, { face: serif, size: 44, width: 420, color: C.white });
  text(hero, 'Поиск книг, бронирование\nи подготовка к выдаче', 49, 374, { size: 19, width: 410, color: 0xf4dce1 });
  const spines = box(hero, 'Книги на полке', 49, 537, 402, 119, null);
  [[0, 32, 26, 76, C.gold], [38, 5, 34, 103, C.softGold], [84, 23, 29, 85, 0xd5a2a3],
    [288, 29, 29, 79, C.gold], [330, 1, 34, 107, C.softGold]].forEach(([x, y, w, h, color]) => {
    box(spines, 'Корешок', x, y, w, h, color, 5);
  });
  box(spines, 'Полка', 0, 110, 388, 2, 0xa26472);
  text(node, 'Вход в систему', 583, 112, { face: serif, size: 47, color: C.wineDark });
  text(node, 'Выберите роль для демонстрационного входа.', 586, 177, { size: 16, color: C.muted });
  const roles = [
    ['Читатель', reader, 'Найти книгу, забронировать и получить талон.', 'reader-home'],
    ['Библиотекарь', librarian, 'Обработать заявки и посмотреть статистику.', 'staff-home'],
  ];
  roles.forEach(([title, person, caption, route], i) => {
    const card = target(panel(node, title, 586, 235 + 148 * i, 610, 127), route);
    text(card, title, 21, 14, { face: serif, size: 24, color: C.wineDark });
    text(card, person, 22, 54, { size: 14, face: strong });
    text(card, caption, 22, 80, { size: 14, color: C.muted });
    action(ctx, card, 'Войти', 464, 45, 122, route, i ? 'Вторичная' : 'Основная');
  });
  if (ctx.phase !== 'empty') {
    text(node, ctx.phase === 'pending' ? 'Заявка ' + requestNo + ' передана библиотекарю.'
      : 'Экземпляр по заявке ' + requestNo + ' готов к выдаче.', 588, 545, { size: 14, color: C.muted });
  }
  return node;
}

function readerHome(ctx) {
  const node = screen(ctx, 'reader-home', 'Главная', 'reader', 'Главная', 'Личный кабинет читателя');
  const hero = box(node, 'Каталог библиотеки', X, 166, CW, 205, C.wineDark, 14);
  text(hero, 'Каталог библиотеки', 28, 29, { face: serif, size: 33, color: C.white });
  text(hero, 'Найдите книгу, проверьте наличие экземпляра\nи выберите дату получения.', 30, 78,
    { size: 15, color: 0xf6e3e7 });
  action(ctx, hero, 'Открыть каталог', 30, 138, 178, 'catalog', 'Вторичная');
  const motif = box(hero, 'Книги', 776, 38, 163, 128, null);
  [[0, 34, 31, 83, C.gold], [42, 8, 39, 109, C.softGold], [94, 24, 34, 93, 0xd5a2a3]].forEach(
    ([x, y, w, h, color]) => box(motif, 'Корешок', x, y, w, h, color, 5));
  box(motif, 'Полка', 0, 123, 130, 1, 0xa26472);
  const card = panel(node, 'Мои заявки', X, 399, CW, 132);
  sectionTitle(card, 'Мои заявки', 22, 21);
  text(card, 'Проверьте статус бронирования и откройте талон на получение.', 23, 65, { color: C.muted });
  action(ctx, card, 'К моим заявкам', 763, 44, 182, '@requests', 'Вторичная');
  browseTiles(ctx, node);
}

function browseTiles(ctx, parent) {
  const tiles = [['Авторы', 'Произведения выбранного автора', 'authors'], ['Жанры', 'Книги в выбранном жанре', 'genres']];
  return tiles.map(([caption, detail, route], i) => {
    const tile = target(panel(parent, caption, X + i * 495, 553, 479, 109), route);
    sectionTitle(tile, caption, 22, 16);
    text(tile, detail, 23, 62, { size: 14, color: C.muted });
    action(ctx, tile, 'Открыть →', 344, 38, 112, route, 'Вторичная');
    return tile;
  });
}

const genres = { all: 'Все жанры', detective: 'Детектив', roman: 'Роман', fantasy: 'Фантастика' };
const availability = { any: 'Любое', free: 'Есть в наличии' };
function catalogKey(genre = 'all', available = 'any', mode = '') {
  return ['catalog', genre === 'all' ? '' : genre, available === 'any' ? '' : available, mode].filter(Boolean).join('-');
}

function option(ctx, parent, caption, x, y, w, route, selected = false) {
  const optionNode = target(box(parent, caption, x, y, w, 38, selected ? C.rose : C.white, 6), route);
  text(optionNode, caption, 10, 9, { size: 14, color: selected ? C.wineDark : C.ink, face: selected ? strong : regular });
  return optionNode;
}

function dropdown(ctx, parent, name, x, y, w, options) {
  const card = panel(parent, name, x, y, w, 12 + options.length * 38);
  card.effects = [{ type: 'DROP_SHADOW', color: { r: .19, g: .1, b: .13, a: .15 },
    offset: { x: 0, y: 5 }, radius: 14, spread: 0, visible: true, blendMode: 'NORMAL' }];
  options.forEach(([caption, route, selected], i) => option(ctx, card, caption, 6, 6 + 38 * i, w - 12, route, selected));
  return card;
}

function bookTable(ctx, parent, rows, y) {
  const rowHeight = 58;
  const table = panel(parent, 'Список книг', X, y, CW, 50 + rows.length * rowHeight);
  box(table, 'Шапка таблицы', 1, 1, CW - 2, 46, C.sand, 10);
  [['Книга', 18], ['Жанр', 452], ['Год', 600], ['Наличие', 683]].forEach(([caption, x]) =>
    text(table, caption, x, 13, { face: strong, size: 13, color: C.wineDark }));
  rows.forEach((book, i) => {
    const route = book.key === 'war' ? '@war' : 'book-' + book.key;
    const row = target(box(table, book.title, 1, 47 + rowHeight * i, CW - 2, rowHeight, i % 2 ? C.paper : C.white, 6), route);
    rule(row, 12, 0, CW - 26);
    text(row, book.title, 17, 7, { face: strong, width: 413 });
    text(row, book.author, 17, 31, { size: 13, color: C.muted });
    text(row, book.genre, 451, 18, { size: 14 });
    text(row, book.year, 599, 18, { size: 14 });
    status(ctx, row, book.available ? 'Есть в наличии' : 'Нет в наличии', 678, 14, 130);
    action(ctx, row, 'Открыть →', 838, 8, 111, route, 'Вторичная');
  });
}

function renderCatalog(ctx, genre = 'all', avail = 'any', mode = '') {
  const choices = { genres: ' · выбор жанра', avail: ' · выбор наличия', sorted: ' · Я–А',
    search: ' · ввод запроса', war: ' · поиск по названию', picnic: ' · поиск по автору',
    'page-2': ' · страница 2', 'sorted-2': ' · Я–А, страница 2' };
  const label = (genre === 'all' ? '' : ' · ' + genres[genre]) + (avail === 'free' ? ' · в наличии' : '');
  const key = catalogKey(genre, avail, mode);
  let node;
  const prior = ctx.replacing && ctx.screens[scopedKey(key, ctx.phase)];
  if (prior) {
    prior.children.filter(child => child.y >= 155).forEach(child => ctx.obsolete.set(child.id, child));
    node = ctx.track(box(prior, 'Каталог · книги и фильтры', 0, 0, WIDTH, HEIGHT, null));
  } else {
    node = screen(ctx, key, 'Каталог' + label + (choices[mode] ?? ''), 'reader', 'Каталог',
      'Поиск по названию и автору. Наличие указано для конкретных экземпляров.');
  }

  const isSearch = ['war', 'picnic'].includes(mode);
  const isBase = genre === 'all' && avail === 'any' && !isSearch;
  const reverse = mode.startsWith('sorted');
  const second = mode.endsWith('-2');
  const query = { war: 'Война', picnic: 'Стругацкий' }[mode];
  if (isSearch) {
    field(ctx, node, 'Поиск', query, X, 164, 366, 'catalog-search', { tone: 'Выбранное', indicator: '⌕' });
    action(ctx, node, 'Очистить поиск', 656, 188, 152, 'catalog', 'Вторичная');
  } else {
    field(ctx, node, 'Поиск', 'Название или автор', X, 164, 292, mode === 'search' ? 'catalog' : 'catalog-search', { indicator: '⌕' });
    field(ctx, node, 'Жанр', genres[genre], 575, 164, 159,
      catalogKey(genre, avail, mode === 'genres' ? '' : 'genres'), { tone: genre === 'all' ? 'Обычное' : 'Выбранное' });
    field(ctx, node, 'Наличие', availability[avail], 747, 164, 168,
      catalogKey(genre, avail, mode === 'avail' ? '' : 'avail'), { tone: avail === 'any' ? 'Обычное' : 'Выбранное' });
    if (isBase) {
      field(ctx, node, 'Сортировка', reverse ? 'Название Я–А' : 'Название А–Я',
        928, 164, 173, reverse ? 'catalog' : 'catalog-sorted');
    } else {
      text(node, 'Сортировка', 931, 165, { face: strong, size: 13 });
      text(node, 'Название А–Я', 931, 200, { size: 14, color: C.muted });
    }
    if (!isBase) action(ctx, node, 'Сбросить', 1115, 189, 129, 'catalog', 'Вторичная');
  }

  const allSorted = [...catalog].sort((a, b) => a.title < b.title ? -1 : 1);
  if (reverse) allSorted.reverse();
  const matching = isSearch ? allSorted.filter(book => book.key === mode) : allSorted.filter(book =>
    (genre === 'all' || book.genre === genres[genre]) && (avail === 'any' || book.available));
  text(node, 'Найдено книг: ' + matching.length, X, 256, { size: 13, face: strong, color: C.muted });
  if (!matching.length) {
    const empty = panel(node, 'Ничего не найдено', X, 289, CW, 207);
    sectionTitle(empty, 'Книги не найдены', 27, 24);
    text(empty, 'Для выбранного жанра сейчас нет экземпляров в наличии. Измените условия или сбросьте фильтры.',
      28, 67, { size: 15, color: C.muted, width: 900 });
    action(ctx, empty, 'Сбросить фильтры', 28, 120, 183, 'catalog', 'Вторичная');
  } else {
    bookTable(ctx, node, matching.slice(second ? 5 : 0, second ? 10 : 5), 289);
    if (matching.length > 5) {
      text(node, (second ? '6–' + matching.length : '1–5') + ' из ' + matching.length,
        X, 665, { size: 13, color: C.muted });
      action(ctx, node, second ? '← Назад' : 'Далее →', 1106, 650, 138,
        catalogKey(genre, avail, second ? (reverse ? 'sorted' : '') : (reverse ? 'sorted-2' : 'page-2')), 'Вторичная');
    }
  }
  if (mode === 'search') dropdown(ctx, node, 'Подсказки поиска', X, 235, 366, [
    ['По названию: Война', 'catalog-war'], ['По автору: Стругацкий', 'catalog-picnic'],
  ]);
  if (mode === 'genres') dropdown(ctx, node, 'Жанры', 575, 235, 185,
    Object.entries(genres).map(([k, caption]) => [caption, catalogKey(k, avail), k === genre]));
  if (mode === 'avail') dropdown(ctx, node, 'Наличие', 747, 235, 188,
    Object.entries(availability).map(([k, caption]) => [caption, catalogKey(genre, k), k === avail]));
}

function authorDirectory(ctx) {
  const node = screen(ctx, 'authors', 'Авторы', 'reader', 'Авторы',
    'Выберите автора, чтобы увидеть его книги в каталоге.');
  const table = panel(node, 'Справочник авторов', X, 167, CW, 492);
  box(table, 'Шапка таблицы', 1, 1, CW - 2, 43, C.sand, 10);
  const columns = [18, 194, 343, 520, 732];
  ['Фамилия', 'Имя', 'Отчество', 'Страна', 'Книг'].forEach((caption, i) =>
    text(table, caption, columns[i], 11, { face: strong, size: 13, color: C.wineDark }));
  authors.forEach(([key, ...fields], i) => {
    const route = 'author-' + key;
    const row = target(box(table, fields[0], 1, 43 + i * 55, CW - 2, 55, i % 2 ? C.paper : C.white, 7), route);
    rule(row, 12, 0, CW - 26);
    const count = catalog.filter(book => book.authorKey === key).length;
    [...fields, String(count)].forEach((value, j) =>
      text(row, value, columns[j], 16, { face: j === 0 ? strong : regular, size: 14 }));
    action(ctx, row, 'Показать книги', 806, 6, 143, route, 'Вторичная');
  });
}

function authorBooks(ctx, [key, surname, first, middle]) {
  const rows = catalog.filter(book => book.authorKey === key).sort((a, b) => a.title < b.title ? -1 : 1);
  const node = screen(ctx, 'author-' + key, first + ' ' + surname, 'reader', 'Авторы',
    [surname, first, middle].join(' ') + ' · книг в каталоге: ' + rows.length);
  action(ctx, node, '← К авторам', X, 167, 146, 'authors', 'Вторичная');
  bookTable(ctx, node, rows, 231);
}

function genreDirectory(ctx) {
  const node = screen(ctx, 'genres', 'Жанры', 'reader', 'Жанры',
    'Выберите жанр, чтобы открыть соответствующий список книг.');
  const rows = [['detective', 'Расследования и загадки'], ['roman', 'Романы русской классики'], ['fantasy', 'Фантастические произведения']];
  const table = panel(node, 'Справочник жанров', X, 167, CW, 282);
  box(table, 'Шапка таблицы', 1, 1, CW - 2, 45, C.sand, 10);
  text(table, 'Название', 18, 13, { face: strong, size: 13, color: C.wineDark });
  text(table, 'Книг', 725, 13, { face: strong, size: 13, color: C.wineDark });
  rows.forEach(([key, description], i) => {
    const route = catalogKey(key);
    const name = genres[key];
    const row = target(box(table, name, 1, 46 + i * 77, CW - 2, 77, i % 2 ? C.paper : C.white, 7), route);
    rule(row, 12, 0, CW - 26);
    text(row, name, 18, 13, { face: strong });
    text(row, description, 18, 37, { size: 13, color: C.muted });
    text(row, String(catalog.filter(book => book.genre === name).length), 724, 26, { face: strong });
    action(ctx, row, 'Показать книги', 806, 16, 143, route, 'Вторичная');
  });
}

function keyValue(parent, label, value, x, y, width = 300) {
  text(parent, label, x, y, { size: 12, color: C.muted, width });
  text(parent, value, x, y + 20, { size: 15, face: strong, width });
}

function copyCount(book) {
  return { war: 3, holmes: 1, picnic: 1, anna: 1 }[book.key] ?? 0;
}

function bookAuthorAction(ctx, node, book) {
  const y = Math.max(524, 455 + copyCount(book) * 40);
  return action(ctx, node, 'К книгам автора', X + 162, y, 170, 'author-' + book.authorKey, 'Вторичная');
}

function bookCard(ctx, book, ready = false) {
  const node = screen(ctx, 'book-' + book.key, book.title,
    'reader', 'Каталог', book.author + '  ·  ' + book.genre + '  ·  ' + book.year);
  const brief = panel(node, 'Сведения об издании', X, 165, CW, 150);
  sectionTitle(brief, 'Об издании', 22, 17);
  keyValue(brief, 'Издательство', book.publisher, 23, 66, 236);
  keyValue(brief, 'Год публикации', book.year, 302, 66, 180);
  keyValue(brief, 'Жанр', book.genre, 525, 66, 180);
  status(ctx, brief, book.available ? 'Есть в наличии' : 'Нет в наличии', 805, 67);
  const copyRows = {
    war: [[inventory, shelf, ready ? 'Подготовлен для вас' : 'Доступен'],
      ['INV-002', shelf, 'Забронирован'], ['INV-005', 'Зал 1, полка 3', 'Доступен']],
    holmes: [['INV-003', 'Зал 2, полка 1', 'На руках']],
    picnic: [['INV-004', 'Зал 3, полка 5', 'На руках']],
    anna: [['INV-006', 'Зал 1, полка 3', 'На руках']],
  }[book.key] ?? [];
  const stock = panel(node, 'Экземпляры', X, 336, CW, 101 + copyRows.length * 40);
  sectionTitle(stock, 'Экземпляры', 22, 17);
  if (copyRows.length) {
    [['Инвентарный номер', 23], ['Размещение', 320], ['Состояние', 644]].forEach(([label, x]) =>
      text(stock, label, x, 66, { face: strong, size: 13, color: C.muted }));
  }
  copyRows.forEach((row, i) => {
    const y = 95 + i * 40;
    rule(stock, 22, y - 4, CW - 44);
    row.forEach((value, j) => text(stock, value, [23, 320, 644][j], y + 4, { size: 14 }));
  });
  if (!copyRows.length) text(stock, 'Для этого издания пока нет зарегистрированных экземпляров.', 23, 63,
    { size: 14, color: C.muted });
  const actionY = Math.max(524, 455 + copyRows.length * 40);
  action(ctx, node, '← В каталог', X, actionY, 151, 'catalog', 'Вторичная');
  bookAuthorAction(ctx, node, book);
  action(ctx, node, book.available ? (ready ? 'К моей заявке' : 'Забронировать') : 'Бронь недоступна',
    1048, actionY, 196, book.available ? (ready ? 'reader-ready' : '@reserve') : undefined,
    book.available ? 'Основная' : 'Недоступная');
}

function reserveForm(ctx, state) {
  const error = state === 'error';
  const filled = state === 'filled';
  const node = screen(ctx, 'reserve-' + state, 'Бронирование книги' +
    ({ entry: '', error: ' · ошибка', choose: ' · выбор даты', filled: ' · дата указана' }[state]),
  'reader', 'Каталог', 'Книга: «Война и мир». Библиотекарь подберёт свободный экземпляр.');
  const card = panel(node, 'Параметры бронирования', X, 166, 728, 338);
  sectionTitle(card, 'Параметры бронирования', 23, 19);
  keyValue(card, 'Читатель', reader, 23, 69);
  keyValue(card, 'Место получения', 'Абонемент, зал 1', 372, 69);
  field(ctx, card, 'Дата получения *', filled ? pickup : 'Выберите дату', 23, 135, 308,
    state === 'choose' ? 'reserve-entry' : 'reserve-choose', { tone: error ? 'Ошибка' : filled ? 'Выбранное' : 'Обычное' });
  text(card, error ? 'Выберите дату получения, чтобы отправить заявку.' : 'Подготовка займёт до одного рабочего дня.',
    23, 210, { size: 13, color: error ? C.red : C.muted });
  action(ctx, card, 'Отмена', 346, 270, 136, '@war', 'Вторичная');
  action(ctx, card, 'Отправить заявку', 495, 270, 208,
    filled ? '!send' : error ? undefined : 'reserve-error', error ? 'Недоступная' : 'Основная');
  if (state === 'choose') dropdown(ctx, node, 'Доступные даты', X + 23, 372, 308, [
    ['21 декабря 2026 г. · понедельник', 'reserve-filled'],
  ]);
  if (error) {
    const dialog = errorDialog(node, 'Заявка не отправлена', 'Выберите дату получения и отправьте заявку ещё раз.');
    action(ctx, dialog, 'Понятно', 258, 104, 100, 'reserve-entry', 'Основная');
  }
}

function readerRequests(ctx, state) {
  const ready = state === 'ready';
  const empty = state === 'empty';
  const node = screen(ctx, 'requests-' + state, 'Мои заявки' +
    (empty ? ' · пустой список' : ready ? ' · готова' : ' · принята'), 'reader', 'Мои заявки',
  'Бронирования книг на имя ' + reader + '.');
  const card = panel(node, 'Список заявок', X, 167, CW, empty ? 181 : 138);
  if (empty) {
    sectionTitle(card, 'Пока нет заявок', 22, 19);
    text(card, 'Найдите книгу в каталоге и отправьте заявку на бронирование.', 23, 64, { color: C.muted });
    action(ctx, card, 'Открыть каталог', 23, 110, 178, 'catalog');
  } else {
    [['Номер', 22], ['Книга', 181], ['Получение', 455], ['Статус', 640]].forEach(([label, x]) =>
      text(card, label, x, 20, { face: strong, size: 13, color: C.muted }));
    rule(card, 21, 50, 931);
    [requestNo, 'Война и мир', pickup].forEach((value, i) => text(card, value, [22, 181, 455][i], 78, { face: strong }));
    status(ctx, card, ready ? 'Готова к выдаче' : 'Принята', 627, 72);
    action(ctx, card, 'Открыть →', 820, 66, 129, ready ? 'reader-ready' : 'reader-pending', 'Вторичная');
  }
}

function requestDetails(ctx, state) {
  const ready = state === 'ready';
  const success = state === 'created';
  const node = screen(ctx, 'reader-' + state, 'Заявка ' + requestNo + (ready ? ' · готова' : success ? ' · отправлена' : ' · статус'),
    'reader', 'Мои заявки', 'Бронирование книги «Война и мир».');
  if (success) note(node, 'Заявка отправлена', 'Она появилась у библиотекаря. После обработки здесь откроется талон.',
    X, 162, CW, 'ok');
  const cardY = success ? 250 : 168;
  const card = panel(node, 'Карточка заявки', X, cardY, CW, ready ? 270 : 225);
  sectionTitle(card, 'Война и мир', 22, 19);
  status(ctx, card, ready ? 'Готова к выдаче' : 'Принята', 810, 22);
  keyValue(card, 'Автор', catalog[0].author, 23, 69, 266);
  keyValue(card, 'Читатель', reader, 348, 69, 266);
  keyValue(card, 'Дата получения', pickup, 674, 69, 266);
  rule(card, 22, 127, 929);
  keyValue(card, 'Место получения', 'Абонемент, зал 1', 23, 148, 278);
  keyValue(card, 'Экземпляр', ready ? inventory + ' · ' + shelf : 'Будет назначен', 348, 148, 300);
  if (ready) keyValue(card, 'Подготовила', librarian, 23, 209);
  action(ctx, node, '← К моим заявкам', X, cardY + card.height + 24, 184, '@requests', 'Вторичная');
  if (ready) action(ctx, node, 'Открыть талон', 1057, cardY + card.height + 24, 187, 'ticket');
  if (success) action(ctx, node, 'Сменить роль', 1057, cardY + card.height + 24, 187, 'login');
  if (!ready) action(ctx, node, 'Отменить заявку', 847, cardY + card.height + 24, 190, 'cancel-request', 'Вторичная');
}

function cancelRequest(ctx) {
  const node = screen(ctx, 'cancel-request', 'Отмена заявки ' + requestNo, 'reader', 'Мои заявки',
    'Подтвердите отмену бронирования.');
  const card = panel(node, 'Подтверждение отмены', X, 168, 728, 222);
  sectionTitle(card, 'Отменить бронь на «Войну и мир»?', 23, 22);
  text(card, 'Заявка исчезнет из очереди библиотекаря. При необходимости книгу можно забронировать снова.',
    23, 69, { width: 672, color: C.muted });
  action(ctx, card, 'Оставить заявку', 316, 153, 170, 'reader-pending', 'Вторичная');
  action(ctx, card, 'Отменить заявку', 504, 153, 199, '!cancel', 'Опасная');
  ctx.phase = 'empty';
  const done = screen(ctx, 'request-cancelled', 'Заявка отменена', 'reader', 'Мои заявки', 'Бронь на «Войну и мир» снята.');
  note(done, 'Отмена подтверждена', 'Книгу можно снова забронировать через каталог.', X, 167, 728, 'ok');
  action(ctx, done, 'Открыть каталог', X, 263, 178, 'catalog');
  ctx.phase = 'pending';
}

function staffHome(ctx) {
  const node = screen(ctx, 'staff-home', 'Главная', 'staff', 'Главная', 'Рабочее место библиотекаря');
  const hero = box(node, 'Абонемент', X, 167, CW, 178, C.wineDark, 14);
  text(hero, 'Абонемент', 24, 23, { face: serif, size: 33, color: C.white });
  text(hero, 'Проверьте входящие заявки и подготовьте экземпляры к выдаче.',
    26, 76, { size: 15, color: 0xf6e3e7 });
  action(ctx, hero, 'Открыть заявки', 26, 117, 184, '@queue', 'Вторичная');

  const report = panel(node, 'Отчёт по броням', X, 372, CW, 125);
  sectionTitle(report, 'Отчёт по броням', 23, 21);
  text(report, 'Посмотрите результаты за период и оцените очередь на обработку.', 23, 64, { color: C.muted });
  action(ctx, report, 'Открыть отчёт', 765, 42, 183, '@report', 'Вторичная');
  staffFundTiles(ctx, node);
}

const fundTabs = [['books', 'Книги'], ['authors', 'Авторы'], ['genres', 'Жанры']];
const addedAuthor = ['pushkin', 'Пушкин', 'Александр', 'Сергеевич', 'Россия'];
const addedGenre = 'Историческая проза';
const addedBooks = {
  v: { title: 'Воскресение', author: 'Л. Н. Толстой', authorKey: 'tolstoy', genre: 'Роман', year: '1899', publisher: 'Эксмо' },
  k: { title: 'Капитанская дочка', author: 'А. С. Пушкин', authorKey: 'pushkin', genre: addedGenre, year: '1836', publisher: 'АСТ' },
};

function staffFundTiles(ctx, parent) {
  return fundTabs.map(([key, title], index) => {
    const route = 'fund-entry-' + key;
    const tile = target(panel(parent, title, X + index * 330, 521, 314, 105), route);
    sectionTitle(tile, title, 18, 14);
    text(tile, 'Просмотр и добавление', 19, 61, { size: 13, color: C.muted });
    action(ctx, tile, 'Открыть →', 193, 47, 105, route, 'Вторичная');
    return tile;
  });
}

function fundKey(state, view, mode = '') {
  return [Number(state.author), Number(state.genre), state.book || '0'].join('') + ' · ' + view + (mode ? ' · ' + mode : '');
}

function fundTarget(node, key) {
  if (key) node.setPluginData('fund-route', key);
  return node;
}

function fundButton(parent, caption, x, y, w, route, tone = 'secondary') {
  const styles = {
    primary: [C.wine, C.white, C.wine], secondary: [C.white, C.wineDark, C.line],
    muted: [C.sand, C.muted, C.sand], selected: [C.rose, C.wineDark, C.rose],
  };
  const [fill, color, stroke] = styles[tone];
  const node = fundTarget(box(parent, caption, x, y, w, 42, fill, 8, stroke), route);
  const label = text(node, caption, 0, 11, { face: strong, size: 14, color });
  label.x = (w - label.width) / 2;
  return node;
}

function fundField(parent, label, value, x, y, w, route, options = {}) {
  text(parent, label, x, y, { face: strong, size: 13 });
  const error = options.error;
  const node = fundTarget(box(parent, label, x, y + 23, w, 42, error ? C.pink : C.white, 8,
    error ? C.red : C.line), route);
  text(node, value, 12, 10, { size: 14, color: error ? C.red : options.blank ? C.muted : C.ink });
  if (options.dropdown) text(node, '⌄', w - 24, 9, { size: 16, color: C.muted });
  return node;
}

function fundPanel(ctx, state, view, mode, title, detail, tab) {
  const key = fundKey(state, view, mode);
  if (ctx.variants[key]) throw Error('Повтор состояния фонда: ' + key);
  const index = Object.keys(ctx.variants).length;
  const node = figma.createComponent();
  ctx.board.appendChild(node);
  node.name = 'Экран=' + key;
  node.resize(1048, 666);
  node.x = 28 + (index % 8) * 1090;
  node.y = 120 + Math.floor(index / 8) * 714;
  node.fills = paint(C.paper);
  node.clipsContent = true;
  node.setPluginData('fund-key', key);
  ctx.variants[key] = node;
  text(node, title, 38, 22, { face: serif, size: 35, color: C.wineDark });
  text(node, detail, 38, 68, { width: 970, color: C.muted });
  fundTabs.forEach(([id, caption], i) => {
    const active = tab === id;
    const route = active && !mode && view === id ? undefined : fundKey(state, id);
    fundButton(node, caption, 38 + i * 133, 109, 119, route, active ? 'selected' : 'secondary');
  });
  return node;
}

function fundTable(ctx, parent, headers, rows, columns, widths, rowHeight, y = 214) {
  const table = panel(parent, 'Список', 38, y, 974, 42 + rows.length * rowHeight);
  box(table, 'Шапка таблицы', 1, 1, 972, 40, C.sand, 9);
  headers.forEach((value, i) => text(table, value, columns[i], 11, { face: strong, size: 13, color: C.wineDark }));
  rows.forEach(({ values, availability: badge, fresh }, index) => {
    const row = box(table, values[0], 1, 41 + index * rowHeight, 972, rowHeight,
      fresh ? C.mint : index % 2 ? C.paper : C.white, 5);
    rule(row, 10, 0, 952);
    values.forEach((value, i) => text(row, value, columns[i], (rowHeight - 20) / 2,
      { size: 13, face: i === 0 ? strong : regular, width: widths[i] }));
    if (badge) status(ctx, row, badge, 807, (rowHeight - 30) / 2);
  });
}

function fundList(ctx, state, tab) {
  const titles = { books: 'Книги', authors: 'Авторы', genres: 'Жанры' };
  const headings = { books: 'Каталог фонда и наличие экземпляров.', authors: 'Авторы книг, внесённых в каталог.',
    genres: 'Жанры, которые можно выбрать в карточке книги.' };
  const node = fundPanel(ctx, state, tab, '', titles[tab], headings[tab], tab);
  const itemName = { books: 'книгу', authors: 'автора', genres: 'жанр' }[tab];
  const added = { books: state.book && addedBooks[state.book].title, authors: state.author && 'Александр Пушкин',
    genres: state.genre && addedGenre }[tab];
  const addedLabel = { books: 'Добавлена книга', authors: 'Добавлен автор', genres: 'Добавлен жанр' };
  fundButton(node, added ? addedLabel[tab] : 'Добавить ' + itemName, 817, 109, 195,
    added ? undefined : fundKey(state, 'form-' + tab, 'empty'), added ? 'muted' : 'primary');
  if (added) {
    const message = { books: 'Книга добавлена', authors: 'Автор добавлен', genres: 'Жанр добавлен' }[tab];
    const banner = box(node, message, 38, 164, 974, 35, C.sand, 7);
    text(banner, message + ' — ' + added, 12, 8, { size: 13, face: strong, color: C.wineDark });
  }
  if (tab === 'books') {
    const alphabetic = [...catalog].sort((a, b) => a.title < b.title ? -1 : 1);
    const books = state.book ? [addedBooks[state.book], ...alphabetic] : alphabetic;
    if (!added) text(node, 'Всего книг: ' + books.length, 38, 173, { size: 13, face: strong, color: C.muted });
    fundTable(ctx, node, ['Книга', 'Автор', 'Жанр', 'Год', 'Наличие'], books.map(book => ({
      values: [book.title, book.author, book.genre, book.year],
      availability: book.available ? 'Есть в наличии' : 'Нет в наличии',
    })), [17, 323, 549, 733, 812], [292, 217, 180, 62], 51);
    if (added) text(node, 'Всего книг: ' + books.length, 38, 612, { size: 13, color: C.muted });
  } else if (tab === 'authors') {
    const items = state.author ? [addedAuthor, ...authors] : authors;
    const bookList = state.book ? [addedBooks[state.book], ...catalog] : catalog;
    fundTable(ctx, node, ['Фамилия', 'Имя', 'Отчество', 'Страна', 'Книг'], items.map(([id, ...fields]) => ({
      values: [...fields, String(bookList.filter(book => book.authorKey === id).length)], fresh: id === addedAuthor[0],
    })), [17, 228, 419, 628, 870], [195, 176, 195, 223, 75], 41);
  } else {
    const items = state.genre ? [addedGenre, genres.detective, genres.roman, genres.fantasy]
      : [genres.detective, genres.roman, genres.fantasy];
    const bookList = state.book ? [addedBooks[state.book], ...catalog] : catalog;
    fundTable(ctx, node, ['Название', 'Книг'], items.map(genre => ({
      values: [genre, String(bookList.filter(book => book.genre === genre).length)], fresh: genre === addedGenre,
    })), [17, 870], [825, 75], 53);
  }
}

function simpleFundForm(ctx, state, tab, mode) {
  const author = tab === 'authors';
  const view = 'form-' + tab;
  const fill = mode === 'filled';
  const error = mode === 'error';
  const title = author ? 'Добавление автора' : 'Добавление жанра';
  const node = fundPanel(ctx, state, view, mode, title, 'Поля со звёздочкой обязательны.', tab);
  const card = panel(node, title, 38, 169, 824, 364);
  const examples = author
    ? [['Фамилия *', addedAuthor[1], 'Фамилия'], ['Имя *', addedAuthor[2], 'Имя'],
      ['Отчество', addedAuthor[3], 'Отчество'], ['Страна', addedAuthor[4], 'Страна']]
    : [['Название жанра *', addedGenre, 'Название жанра'], ['Описание', 'Произведения на исторические темы', 'Описание жанра']];
  examples.forEach(([label, value, placeholder], i) =>
    fundField(card, label, fill ? value : placeholder, 25 + (i % 2) * 395, 28 + Math.floor(i / 2) * 87, 377,
      fill ? undefined : fundKey(state, view, 'filled'), { blank: !fill, error: error && label.endsWith('*') }));
  if (!fill) fundButton(card, 'Заполнить пример', 25, 295, 182, fundKey(state, view, 'filled'));
  const next = { ...state, [author ? 'author' : 'genre']: true };
  fundButton(card, 'Отмена', 449, 295, 130, fundKey(state, tab));
  fundButton(card, author ? 'Добавить автора' : 'Добавить жанр', 596, 295, 203,
    fill ? fundKey(next, tab) : error ? undefined : fundKey(state, view, 'error'), error ? 'muted' : 'primary');
  if (error) {
    const dialog = errorDialog(node, 'Проверьте обязательные поля',
      author ? 'Укажите фамилию и имя автора.' : 'Укажите название жанра.');
    fundButton(dialog, 'Понятно', 258, 104, 100, fundKey(state, view, 'empty'), 'primary');
  }
}

function bookFundForm(ctx, state, mode) {
  const view = 'form-books';
  const example = state.author && state.genre ? 'k' : 'v';
  const book = addedBooks[example];
  const filled = mode.startsWith('v') || mode.startsWith('e0') || mode.startsWith('e1');
  const error = mode === 'error' || mode.startsWith('e0') || mode.startsWith('e1');
  const hasAuthor = filled && mode[1] === '1';
  const hasGenre = filled && mode[2] === '1';
  const open = filled ? mode[3] : '';
  const current = filled ? 'v' + mode.slice(1, 3) : 'v00';
  const node = fundPanel(ctx, state, view, mode, 'Добавление книги', 'Заполните сведения об издании и выберите автора и жанр.', 'books');
  const card = panel(node, 'Сведения об издании', 38, 169, 824, 437);
  const step = format => fundKey(state, view, format);
  fundField(card, 'Название книги *', filled ? book.title : 'Название книги', 25, 22, 773,
    filled ? undefined : step('v00'), { blank: !filled, error });
  fundField(card, 'Автор *', hasAuthor ? book.author : 'Выберите автора', 25, 107, 376,
    step(open === 'a' ? current : current + 'a'), { blank: !hasAuthor, dropdown: true, error });
  fundField(card, 'Жанр *', hasGenre ? book.genre : 'Выберите жанр', 422, 107, 376,
    step(open === 'g' ? current : current + 'g'), { blank: !hasGenre, dropdown: true, error });
  fundField(card, 'Год публикации', filled ? book.year : 'Год', 25, 194, 376,
    filled ? undefined : step('v00'), { blank: !filled });
  fundField(card, 'Издательство', filled ? book.publisher : 'Издательство', 422, 194, 376,
    filled ? undefined : step('v00'), { blank: !filled });
  if (open) {
    const isAuthor = open === 'a';
    const x = isAuthor ? 25 : 422;
    const menu = panel(card, isAuthor ? 'Список авторов' : 'Список жанров', x, 175, 376, 43);
    fundTarget(menu, step(isAuthor ? 'v1' + mode[2] : 'v' + mode[1] + '1'));
    text(menu, isAuthor ? book.author : book.genre, 12, 11, { size: 14, face: strong, color: C.wineDark });
  }
  if (!filled) fundButton(card, 'Заполнить пример', 25, 369, 182, step('v00'));
  fundButton(card, 'Отмена', 449, 369, 130, fundKey(state, 'books'));
  const ready = hasAuthor && hasGenre;
  fundButton(card, 'Добавить книгу', 596, 369, 203, ready ? fundKey({ ...state, book: example }, 'books')
    : error ? undefined : step(filled ? 'e' + current.slice(1) : 'error'), error ? 'muted' : 'primary');
  if (error) {
    const missing = !filled ? 'Укажите название книги, автора и жанр.'
      : hasAuthor ? 'Выберите жанр книги.' : hasGenre ? 'Выберите автора книги.' : 'Выберите автора и жанр книги.';
    const dialog = errorDialog(node, 'Книга не добавлена', missing);
    fundButton(dialog, 'Понятно', 258, 104, 100, step(filled ? current : 'empty'), 'primary');
  }
}

async function createFundVariants(ctx, design, track) {
  const bounds = design.children.map(node => node.absoluteBoundingBox).filter(Boolean);
  const x = Math.max(0, ...bounds.map(b => b.x + b.width)) + 130;
  const board = track(box(design, 'АИС · Интерактивный фонд библиотекаря', x, 0, 8790, 7300, C.paper, 16, C.line));
  board.setPluginData('fund-revision', STAFF_FUND_REVISION);
  ctx.board = board;
  ctx.variants = {};
  text(board, 'Фонд библиотекаря', 28, 23, { face: serif, size: 37, color: C.wineDark });
  text(board, 'Книги, авторы, жанры и формы добавления', 29, 73, { color: C.muted });
  const states = [];
  for (const author of [false, true]) {
    for (const genre of [false, true]) {
      states.push({ author, genre, book: '' }, { author, genre, book: 'v' });
    }
  }
  states.push({ author: true, genre: true, book: 'k' });
  for (const state of states) {
    for (const [tab] of fundTabs) fundList(ctx, state, tab);
    for (const mode of ['empty', 'error', 'filled']) {
      if (!state.author) simpleFundForm(ctx, state, 'authors', mode);
      if (!state.genre) simpleFundForm(ctx, state, 'genres', mode);
    }
    if (!state.book) {
      for (const mode of ['empty', 'error', 'e00', 'e01', 'e10']) bookFundForm(ctx, state, mode);
      for (const a of [0, 1]) for (const g of [0, 1]) for (const menu of ['', 'a', 'g']) {
        bookFundForm(ctx, state, 'v' + a + g + menu);
      }
    }
  }
  const variants = Object.values(ctx.variants);
  const set = figma.combineAsVariants(variants, board);
  set.name = 'АИС / Фонд библиотекаря';
  set.x = 28;
  set.y = 120;
  board.resize(8790, Math.ceil(variants.length / 8) * 714 + 120);
  const graph = new Map(variants.map(variant => [variant.id, new Set()]));
  const links = variants.flatMap(variant => variant.findAll(node => Boolean(node.getPluginData('fund-route'))).map(node => {
    const key = node.getPluginData('fund-route');
    const end = ctx.variants[key];
    if (!end || end.id === variant.id) throw Error('Некорректная цель фонда: ' + variant.name + ' / ' + key);
    graph.get(variant.id).add(end.id);
    return { node, end };
  }));
  const initial = { author: false, genre: false, book: '' };
  const reachable = new Set(fundTabs.map(([tab]) => ctx.variants[fundKey(initial, tab)].id));
  for (const id of reachable) for (const to of graph.get(id)) reachable.add(to);
  if (reachable.size !== variants.length) throw Error('Недостижимые состояния фонда: ' + variants.filter(v => !reachable.has(v.id)).map(v => v.name).join(' / '));
  for (let i = 0; i < links.length; i += 28) {
    await Promise.all(links.slice(i, i + 28).map(async ({ node, end }) => {
      await node.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions: [
        { type: 'NODE', navigation: 'CHANGE_TO', transition: null, destinationId: end.id },
      ] }]);
      const reaction = node.reactions[0];
      if ((reaction?.actions?.[0] ?? reaction?.action)?.destinationId !== end.id) {
        throw Error('Не записана связь: ' + node.name);
      }
    }));
  }
  return [variants.length, links.length, board.id];
}

function createFundEntries(ctx, variants) {
  const initial = { author: false, genre: false, book: '' };
  for (const phase of ['empty', 'pending', 'ready']) {
    ctx.phase = phase;
    for (const [tab, title] of fundTabs) {
      const frame = screen(ctx, 'fund-entry-' + tab, 'Фонд · ' + title, 'staff', 'Фонд');
      const instance = variants[fundKey(initial, tab)].createInstance();
      frame.appendChild(instance);
      instance.name = 'Фонд · ' + title;
      instance.x = 232;
      instance.y = 54;
    }
  }
}

async function expandStaffFund(mockups, design, screens, kitBoard) {
  const created = new Map();
  const track = node => { created.set(node.id, node); return node; };
  const flows = mockups.flowStartingPoints.map(flow => ({ name: flow.name, nodeId: flow.nodeId }));
  const existing = Object.values(screens);
  const bounds = mockups.children.map(node => node.absoluteBoundingBox).filter(Boolean);
  const ctx = {
    mockups, screens, track, kit: readKit(kitBoard),
    baseX: Math.ceil((Math.max(0, ...bounds.map(b => b.x + b.width)) + 216) / 100) * 100,
    baseY: Math.min(0, ...bounds.map(b => b.y)), lanes: { entry: 0, reader: 0, staff: 0, paper: 0 },
  };
  try {
    await Promise.all([regular, strong, serif].map(font => figma.loadFontAsync(font)));
    await figma.setCurrentPageAsync(design);
    const [states, links, boardId] = await createFundVariants(ctx, design, track);
    await figma.setCurrentPageAsync(mockups);
    createFundEntries(ctx, ctx.variants);
    for (const phase of ['empty', 'pending', 'ready']) {
      staffFundTiles(ctx, screens[scopedKey('staff-home', phase)]).forEach(track);
    }
    for (const frame of existing) {
      const side = frame.children.find(node => node.name === 'Боковая навигация');
      if (side?.children.some(node => node.name === 'Заявки')) {
        track(menuLink(side, 'Фонд', 17, 143 + 47 * 3, 198, 'fund-entry-books'));
      }
    }
    await wire(ctx, created);
    const lines = audit(ctx);
    mockups.flowStartingPoints = flows;
    mockups.setPluginData('ais-staff-fund-revision', STAFF_FUND_REVISION);
    return [...lines, 'Фонд: ' + states + ' состояний и ' + links + ' переходов',
      'Книги: ' + screens['fund-entry-books'].id, 'Компонент: ' + boardId];
  } catch (error) {
    for (const node of [...created.values()].reverse()) if (!node.removed) node.remove();
    mockups.flowStartingPoints = flows;
    throw error;
  }
}

function staffQueue(ctx, state) {
  const live = state !== 'empty';
  const ready = state === 'ready';
  const node = screen(ctx, 'queue-' + state, 'Заявки' +
    (ready ? ' · обработана' : live ? ' · поступила' : ' · список'), 'staff', 'Заявки',
  'Сначала обработайте новые заявки. Список отсортирован от новых к старым.');
  const summary = ready || !live ? 'Новых заявок нет' : 'Новые заявки: 1';
  text(node, summary, X, 166, { face: strong, color: live && !ready ? C.wineDark : C.muted });
  const rows = live ? [[requestNo, reader, 'Война и мир', '16.12.2026', ready ? 'Готова к выдаче' : 'Принята'], ...december] : december;
  const table = panel(node, 'Журнал бронирований', X, 203, CW, 53 + rows.length * 69);
  box(table, 'Шапка таблицы', 1, 1, CW - 2, 45, C.sand, 9);
  ['Заявка', 'Читатель', 'Книга', 'Поступила', 'Статус'].forEach((caption, i) =>
    text(table, caption, [17, 134, 327, 610, 727][i], 13, { size: 13, face: strong, color: C.wineDark }));
  rows.forEach((values, i) => {
    const active = values[0] === requestNo;
    const row = box(table, values[0], 1, 46 + 69 * i, CW - 2, 69, i % 2 ? C.paper : C.white, 7);
    if (active) target(row, ready ? 'staff-ready' : 'staff-pending');
    rule(row, 12, 0, CW - 25);
    values.slice(0, 4).forEach((value, j) => text(row, value, [17, 134, 327, 610][j], 23,
      { size: 14, face: j === 0 ? strong : regular, width: [99, 164, 265, 108][j] }));
    status(ctx, row, values[4], 722, 19, 134);
    if (active) action(ctx, row, 'Открыть', 864, 13, 93, ready ? 'staff-ready' : 'staff-pending', 'Вторичная');
  });
}

function staffRequest(ctx, state) {
  const success = state === 'saved';
  const ready = state !== 'pending';
  const node = screen(ctx, 'staff-' + state, 'Заявка ' + requestNo +
    (success ? ' · сохранено' : ready ? ' · готова к выдаче' : ' · входящая'), 'staff', 'Заявки',
  'Бронь на книгу «Война и мир» от 16.12.2026.');
  if (success) note(node, 'Изменения сохранены', 'Экземпляр назначен. В личном кабинете читателя доступен талон.',
    X, 161, CW, 'ok');
  const y = success ? 249 : 168;
  const card = panel(node, 'Подробности заявки', X, y, CW, ready ? 286 : 229);
  sectionTitle(card, 'Война и мир', 22, 18);
  status(ctx, card, ready ? 'Готова к выдаче' : 'Принята', 809, 22);
  keyValue(card, 'Читатель', reader, 23, 69, 286);
  keyValue(card, 'Билет читателя', 'ЧБ-001', 353, 69, 240);
  keyValue(card, 'Дата получения', pickup, 673, 69, 248);
  rule(card, 22, 127, 929);
  keyValue(card, 'Экземпляр', ready ? inventory : 'Требуется назначить', 23, 147, 292);
  keyValue(card, 'Размещение', ready ? shelf : 'По выбранному экземпляру', 353, 147, 268);
  keyValue(card, 'Ответственный', ready ? librarian : 'Не назначен', 673, 147, 260);
  if (ready) keyValue(card, 'История', '16.12.2026 · экземпляр подготовлен к выдаче', 23, 216, 670);
  action(ctx, node, '← К списку заявок', X, y + card.height + 24, 184, '@queue', 'Вторичная');
  if (!ready) action(ctx, node, 'Подготовить к выдаче', 1026, y + card.height + 24, 218, 'prepare-entry');
  if (success) action(ctx, node, 'Сменить роль', 1059, y + card.height + 24, 185, 'login');
}

function prepareForm(ctx, state) {
  const filled = state === 'selected';
  const node = screen(ctx, 'prepare-' + state, 'Подготовка к выдаче' +
    (filled ? ' · экземпляр выбран' : state === 'choose' ? ' · список экземпляров' : ' · форма'), 'staff', 'Заявки',
  'Заявка ' + requestNo + ' · «Война и мир» · ' + reader);
  const card = panel(node, 'Назначение экземпляра', X, 168, 776, 343);
  sectionTitle(card, 'Назначение экземпляра', 23, 19);
  keyValue(card, 'Дата получения по заявке', pickup, 23, 65);
  keyValue(card, 'Ответственный', librarian, 389, 65);
  field(ctx, card, 'Свободный экземпляр *', filled ? inventory + ' · ' + shelf : 'Выберите экземпляр', 23, 136, 347,
    state === 'choose' ? 'prepare-entry' : 'prepare-choose', { tone: filled ? 'Выбранное' : 'Обычное' });
  text(card, 'После сохранения статус изменится на «Готова к выдаче».', 23, 217, { size: 14, color: C.muted });
  action(ctx, card, 'Отмена', 355, 269, 134, 'staff-pending', 'Вторичная');
  action(ctx, card, 'Сохранить изменения', 505, 269, 247, filled ? '!ready' : undefined, filled ? 'Основная' : 'Недоступная');
  if (state === 'choose') dropdown(ctx, node, 'Свободные экземпляры', X + 23, 374, 347, [
    [inventory + ' · ' + shelf, 'prepare-selected'],
  ]);
}

function report(ctx, period, state, menu = false) {
  const nov = period === 'nov';
  const key = nov ? 'report-nov' : 'report-' + state;
  const title = 'Отчёт по броням' + (nov ? ' · ноябрь' : ' · декабрь, ' +
      { empty: 'история', pending: 'есть новая', ready: 'обработано' }[state]) + (menu ? ' · период' : '');
  const node = screen(ctx, key + (menu ? '-menu' : ''), title, 'staff', 'Отчёт по броням',
    'Сколько заявок ждёт обработки и сколько книг уже подготовлено к выдаче?');
  const caption = nov ? 'Ноябрь 2026' : 'Декабрь 2026';
  field(ctx, node, 'Период', caption, X, 164, 225, menu ? key : key + '-menu', { tone: 'Выбранное' });
  text(node, nov ? '01.11–30.11.2026' : '01.12–16.12.2026', 518, 199, { size: 14, color: C.muted });
  const total = nov ? 2 : state === 'empty' ? 3 : 4;
  const wait = nov ? 0 : Number(state === 'pending');
  const prepared = nov ? 0 : state === 'ready' ? 2 : 1;
  const rows = [['Всего заявок', total], ['Ждут обработки', wait], ['Готовы к выдаче', prepared], ['Выданы', nov ? 2 : 1]];
  rows.forEach(([label, count], i) => {
    const card = panel(node, label, X + i * 247, 257, 233, 108);
    text(card, label, 15, 14, { size: 13, face: strong, color: C.muted });
    text(card, String(count), 14, 43, { size: 34, face: serif, color: C.wineDark });
  });
  const analysis = panel(node, 'Результат анализа', X, 391, CW, 174);
  sectionTitle(analysis, 'Что требует внимания', 21, 17);
  const message = nov ? 'Все заявки за ноябрь завершились выдачей. Необработанных и просроченных броней нет.'
    : state === 'pending' ? 'Одна заявка ждёт обработки: ' + requestNo + '. Подготовьте экземпляр для Анны Ивановой.'
      : 'Новых заявок к обработке нет. Готовых к выдаче: ' + prepared + '.';
  text(analysis, message, 22, 55, { width: 924, color: C.ink });
  text(analysis, 'Истёкшие брони: ' + (nov ? '0' : '1 (' + december[2][0] + ')'), 22, 96,
    { size: 14, color: nov ? C.muted : C.red, face: strong });
  if (!nov && state === 'pending') action(ctx, analysis, 'Открыть ' + requestNo, 761, 110, 189, 'staff-pending');
  if (menu) dropdown(ctx, node, 'Отчётный период', X, 236, 225, [
    ['Декабрь 2026', '@report', !nov], ['Ноябрь 2026', 'report-nov', nov],
  ]);
}

const fileNames = ['Талон_БР-104', 'Война_и_мир_БР-104'];
const directories = ['Загрузки', 'Документы'];
const saveKey = (name = 0, folder = 0, menu = '') => ['save', name, folder, menu].filter(item => item !== '').join('-');

function ticket(ctx) {
  const node = screen(ctx, 'ticket', 'Талон на получение', 'paper', 'Мои заявки',
    'Предварительный просмотр документа по заявке ' + requestNo + '.');
  const doc = panel(node, 'Документ PDF', X + 115, 163, 744, 392);
  text(doc, 'Библиотека', 31, 24, { face: serif, size: 23, color: C.wineDark });
  text(doc, 'Абонемент · библиотечный фонд', 32, 57, { size: 12, color: C.muted });
  rule(doc, 31, 87, 680);
  text(doc, 'Талон на получение книги', 31, 110, { face: serif, size: 29, color: C.wineDark });
  text(doc, 'Заявка ' + requestNo + ' от 16.12.2026', 32, 154, { size: 14, color: C.muted });
  keyValue(doc, 'Читатель', reader + ' · ЧБ-001', 32, 202, 322);
  keyValue(doc, 'Издание', 'Война и мир · Л. Н. Толстой', 383, 202, 328);
  keyValue(doc, 'Экземпляр', inventory, 32, 264, 322);
  keyValue(doc, 'Дата и место получения', pickup + ' · абонемент, зал 1', 383, 264, 328);
  rule(doc, 31, 326, 680);
  text(doc, 'При получении покажите талон и читательский билет.', 32, 343, { size: 13, color: C.muted });
  action(ctx, node, '← К заявке', 385, 585, 146, 'reader-ready', 'Вторичная');
  action(ctx, node, 'Сохранить', 942, 585, 187, 'save-0-0');
}

function saveDialog(ctx, name, folder, mode) {
  const done = mode === 'done';
  const node = screen(ctx, saveKey(name, folder, mode), done ? 'Талон сохранён · ' + directories[folder]
    : 'Сохранение талона · ' + directories[folder] + (mode === 'name' ? ' · имя' : mode === 'folder' ? ' · папка' : ''),
  'paper', 'Мои заявки', 'Документ по заявке ' + requestNo + '.');
  if (done) {
    note(node, 'Файл сохранён', '«' + fileNames[name] + '.pdf» · ' + directories[folder], X, 169, 770, 'ok');
    action(ctx, node, 'К заявке', X, 267, 155, 'reader-ready');
    action(ctx, node, 'Открыть талон', X + 174, 267, 160, 'ticket', 'Вторичная');
    return;
  }
  const card = panel(node, 'Параметры файла', X, 170, 770, 350);
  sectionTitle(card, 'Параметры файла', 23, 20);
  field(ctx, card, 'Имя файла', fileNames[name], 23, 72, 342, saveKey(name, folder, mode === 'name' ? '' : 'name'),
    { tone: 'Выбранное' });
  field(ctx, card, 'Папка на диске', directories[folder], 389, 72, 353, saveKey(name, folder, mode === 'folder' ? '' : 'folder'),
    { tone: 'Выбранное' });
  keyValue(card, 'Формат', 'PDF (.pdf)', 23, 173, 260);
  text(card, 'Место сохранения: ' + directories[folder] + ' / ' + fileNames[name] + '.pdf',
    23, 228, { width: 718, size: 13, color: C.muted });
  action(ctx, card, 'Отмена', 415, 280, 145, 'ticket', 'Вторичная');
  action(ctx, card, 'Сохранить PDF', 575, 280, 166, saveKey(name, folder, 'done'));
  if (mode === 'name') dropdown(ctx, node, 'Имя файла', X + 23, 313, 342, fileNames.map((value, i) =>
    [value, saveKey(i, folder), i === name]));
  if (mode === 'folder') dropdown(ctx, node, 'Папка на диске', X + 389, 313, 353, directories.map((value, i) =>
    [value, saveKey(name, i), i === folder]));
}

function readerCatalog(ctx) {
  for (const genre of Object.keys(genres)) {
    for (const avail of Object.keys(availability)) {
      for (const mode of ['', 'genres', 'avail']) renderCatalog(ctx, genre, avail, mode);
    }
  }
  for (const mode of ['sorted', 'search', 'war', 'picnic']) {
    renderCatalog(ctx, 'all', 'any', mode);
  }
  for (const book of catalog) {
    const prior = ctx.replacing && ctx.screens[scopedKey('book-' + book.key, ctx.phase)];
    if (prior) {
      ctx.track(bookAuthorAction(ctx, prior, book));
    } else {
      bookCard(ctx, book, ctx.phase === 'ready' && book.available);
    }
  }
  authorDirectory(ctx);
  authors.forEach(author => authorBooks(ctx, author));
  genreDirectory(ctx);
}

function buildScreens(ctx) {
  // Starter supports direct links. Each role switch opens its matching scenario state.
  for (const phase of ['empty', 'pending', 'ready']) {
    ctx.phase = phase;
    if (phase !== 'empty') login(ctx);
    readerHome(ctx);
    readerCatalog(ctx);
    readerRequests(ctx, phase);
    staffHome(ctx);
    staffQueue(ctx, phase);
    report(ctx, 'dec', phase);
    report(ctx, 'dec', phase, true);
    report(ctx, 'nov', phase);
    report(ctx, 'nov', phase, true);
  }
  ctx.phase = 'empty';
  for (const state of ['entry', 'error', 'choose', 'filled']) reserveForm(ctx, state);
  ctx.phase = 'pending';
  for (const state of ['created', 'pending']) requestDetails(ctx, state);
  cancelRequest(ctx);
  staffRequest(ctx, 'pending');
  for (const state of ['entry', 'choose', 'selected']) prepareForm(ctx, state);
  ctx.phase = 'ready';
  for (const state of ['saved', 'ready']) staffRequest(ctx, state);
  requestDetails(ctx, 'ready');
  ticket(ctx);
  for (let name = 0; name < fileNames.length; name++) {
    for (let folder = 0; folder < directories.length; folder++) {
      for (const mode of ['', 'name', 'folder', 'done']) saveDialog(ctx, name, folder, mode);
    }
  }
}

function navigate(ctx, key) {
  const destination = ctx.screens[key];
  if (!destination) throw Error('Не найден экран для перехода: ' + key);
  return { type: 'NODE', navigation: 'NAVIGATE', transition: null, destinationId: destination.id };
}

function routeActions(ctx, route, phase) {
  const key = {
    '@requests': 'requests-' + phase,
    '@queue': 'queue-' + phase,
    '@report': 'report-' + phase,
    '@reserve': phase === 'empty' ? 'reserve-entry' : 'reader-' + phase,
    '@war': 'book-war',
    '!send': 'reader-created',
    '!ready': 'staff-saved',
    '!cancel': 'request-cancelled',
  }[route] ?? route;
  return [navigate(ctx, scopedKey(key, phase))];
}

function destinations(actions) {
  return actions.filter(action => action.type === 'NODE').map(action => action.destinationId);
}

function inside(node, roots) {
  for (let ancestor = node; ancestor && ancestor.type !== 'PAGE'; ancestor = ancestor.parent) {
    if (roots.has(ancestor.id)) return true;
  }
  return false;
}

function routesOn(frame, excluded = new Set()) {
  return frame.findAll(node => Boolean(node.getPluginData('ais-route')) && !inside(node, excluded));
}

async function wire(ctx, additions) {
  const links = Object.values(ctx.screens).flatMap(frame => routesOn(frame, ctx.obsolete)
    .filter(node => !additions || inside(node, additions)).map(node => {
      const actions = routeActions(ctx, node.getPluginData('ais-route'), frame.getPluginData('ais-phase') || 'empty');
      if (destinations(actions).includes(frame.id)) throw Error('Переход на тот же экран: ' + frame.name + ' / ' + node.name);
      return { frame, node, actions };
    }));
  for (let start = 0; start < links.length; start += 36) {
    await Promise.all(links.slice(start, start + 36).map(async ({ frame, node, actions }) => {
      try {
        await node.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions }]);
      } catch (error) {
        throw Error(frame.name + ' / ' + node.name + '\n' + String(error));
      }
    }));
  }
}

function audit(ctx) {
  const screens = Object.values(ctx.screens);
  const byId = new Map(screens.map(frame => [frame.id, frame]));
  const graph = new Map();
  let linkCount = 0;
  for (const frame of screens) {
    const links = routesOn(frame, ctx.obsolete);
    const targets = new Set();
    for (const node of links) {
      const actions = (node.reactions ?? []).flatMap(r => r.actions ?? [r.action]);
      if (!actions.length) throw Error('Нет реакции: ' + frame.name + ' / ' + node.name);
      linkCount++;
      for (const id of destinations(actions)) {
        if (!byId.has(id)) throw Error('Нет цели: ' + frame.name + ' / ' + node.name);
        targets.add(id);
      }
    }
    graph.set(frame.id, targets);
  }
  const reachable = new Set([ctx.screens.login.id, ctx.screens['staff-home::pending'].id]);
  for (const id of reachable) for (const to of graph.get(id)) reachable.add(to);
  const orphaned = screens.filter(frame => !reachable.has(frame.id));
  if (orphaned.length) throw Error('Недостижимые экраны: ' + orphaned.map(n => n.name).join(', '));
  const collisions = screens.some((a, i) => screens.slice(i + 1).some(b =>
    a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y));
  if (collisions) throw Error('Пересечение экранов на холсте.');
  return [screens.length + ' экранов и состояний', linkCount + ' интерактивных элементов',
    'Недостижимых экранов, пересечений и потерянных целей: 0'];
}

async function expandCatalog(mockups, screens, board) {
  const created = new Map();
  const track = node => { created.set(node.id, node); return node; };
  const flows = mockups.flowStartingPoints.map(flow => ({ name: flow.name, nodeId: flow.nodeId }));
  const existing = Object.entries(screens);
  const bounds = mockups.children.map(node => node.absoluteBoundingBox).filter(Boolean);
  const ctx = {
    mockups, screens, track, replacing: true, obsolete: new Map(),
    baseX: Math.ceil((Math.max(0, ...bounds.map(b => b.x + b.width)) + 216) / 100) * 100,
    baseY: Math.min(0, ...bounds.map(b => b.y)), lanes: { entry: 0, reader: 0, staff: 0, paper: 0 },
    kit: readKit(board),
  };
  const menus = [];
  try {
    await Promise.all([regular, strong, serif].map(font => figma.loadFontAsync(font)));
    await figma.setCurrentPageAsync(mockups);
    for (const phase of ['empty', 'pending', 'ready']) {
      ctx.phase = phase;
      readerCatalog(ctx);
      browseTiles(ctx, screens[scopedKey('reader-home', phase)]).forEach(track);
    }
    for (const [key, frame] of existing) {
      const side = frame.children.find(node => node.name === 'Боковая навигация');
      const requests = side?.children.find(node => node.name === 'Мои заявки');
      if (!requests) continue;
      // Older frames placed My Requests immediately below Catalog.
      menus.push({ side, requests, currentY: requests.y, frame, catalog: key.startsWith('catalog') });
      track(menuLink(side, 'Авторы', 17, 143 + 47 * 2, 198, 'authors'));
      track(menuLink(side, 'Жанры', 17, 143 + 47 * 3, 198, 'genres'));
    }
    await wire(ctx, created);
    const lines = audit(ctx);
    mockups.flowStartingPoints = flows;
    for (const { side, requests, catalog: isCatalog, frame } of menus) {
      requests.y = 143 + 47 * 4;
      if (isCatalog) frame.appendChild(side);
    }
    for (const node of ctx.obsolete.values()) node.remove();
    mockups.setPluginData('ais-catalog-revision', CATALOG_REVISION);
    return lines;
  } catch (error) {
    for (const menu of menus) menu.requests.y = menu.currentY;
    for (const node of [...created.values()].reverse()) if (!node.removed) node.remove();
    mockups.flowStartingPoints = flows;
    throw error;
  }
}

function show(lines, buttons) {
  const body = lines.join('\n').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const controls = buttons.map(([caption, message]) =>
    '<button onclick="parent.postMessage({pluginMessage:\'' + message + '\'},\'*\')">' + caption + '</button>').join('');
  figma.showUI('<meta charset="utf-8"><style>body{font:14px system-ui;margin:16px;color:#33262b}' +
    'pre{font:inherit;white-space:pre-wrap}button{margin:8px 8px 0 0;padding:7px 12px}</style><pre>' +
    body + '</pre>' + controls, { width: 540, height: 245 });
}

async function main() {
  const mockups = figma.root.children.find(page => page.id === '9:298' && page.name.includes('Mockups'));
  const design = figma.root.children.find(page => page.id === '16:314' && page.name.includes('Design System'));
  if (!mockups || !design || (figma.fileKey && figma.fileKey !== FILE_KEY)) {
    throw Error('Откройте редактируемую копию Library (Copy).');
  }
  await Promise.all([mockups.loadAsync(), design.loadAsync()]);
  const old = mockups.children.filter(node => node.getPluginData('ais-owner') !== SCOPE);
  const bounds = mockups.children.map(node => node.absoluteBoundingBox).filter(Boolean);
  const baseX = Math.ceil((Math.max(0, ...bounds.map(b => b.x + b.width)) + 216) / 100) * 100;
  const baseY = Math.min(0, ...bounds.map(b => b.y));
  let running = false;

  function inventoryState() {
    const screens = Object.fromEntries(mockups.children.filter(n => n.getPluginData('ais-owner') === SCOPE &&
      n.getPluginData('ais-archived') !== 'yes')
      .map(n => [n.getPluginData('ais-screen'), n]));
    const board = design.children.find(n => n.getPluginData('ais-owner') === SCOPE);
    return { screens, board };
  }

  async function focus(node) {
    await figma.setCurrentPageAsync(mockups);
    mockups.selection = [node];
    figma.viewport.scrollAndZoomIntoView([node]);
  }

  async function run(mode) {
    const { screens: previous, board } = inventoryState();
    if (mode === 'clean') {
      const current = new Set(Object.values(previous).map(node => node.id));
      if (previous.login?.id !== '2062:76188' || previous.catalog?.id !== '2062:76273' ||
          previous['staff-home::pending']?.id !== '2062:81994') {
        throw Error('Активная версия отличается от проверенной. Старые сценарии сохранены.');
      }
      const lines = audit({ screens: previous });
      const obsolete = mockups.children.filter(node =>
        node.getPluginData('ais-owner') === SCOPE && !current.has(node.id));
      const originalFlows = mockups.flowStartingPoints.map(flow => ({ name: flow.name, nodeId: flow.nodeId }));
      mockups.flowStartingPoints = [
        { name: FLOW, nodeId: previous.login.id },
        { name: STAFF_FLOW, nodeId: previous['staff-home::pending'].id },
      ];
      try {
        for (const node of obsolete) node.remove();
      } catch (error) {
        mockups.flowStartingPoints = originalFlows;
        throw error;
      }
      show([...lines, 'Удалено устаревших экранов: ' + obsolete.length,
        'В списке оставлены два актуальных сценария.'], [['Закрыть', 'close']]);
      return;
    }
    if (mode === 'inspect') {
      const owned = mockups.children.filter(n => n.getPluginData('ais-owner') === SCOPE);
      const flows = mockups.flowStartingPoints.map(flow => {
        const node = mockups.children.find(child => child.id === flow.nodeId);
        const key = node ? node.getPluginData('ais-screen') : '?';
        const isCurrent = node && previous[key] && previous[key].id === node.id;
        return flow.name + ' / ' + flow.nodeId + ' / ' + (isCurrent ? 'актуален' : 'старый или исходный');
      });
      show([...flows, 'Архивных экранов: ' + owned.filter(n => n.getPluginData('ais-archived') === 'yes').length,
        'Всего экранов АИС: ' + owned.length, 'Текущий вход: ' + previous.login?.id,
        'Текущий каталог: ' + previous.catalog?.id], [['Проверить и открыть', 'build'], ['Закрыть', 'close']]);
      return;
    }
    const revising = mode === 'revise';
    const screens = revising ? {} : previous;
    if (!revising && mockups.getPluginData('ais-complete') === SCOPE) {
      const needsCatalog = mockups.getPluginData('ais-catalog-revision') !== CATALOG_REVISION;
      const needsFund = mockups.getPluginData('ais-staff-fund-revision') !== STAFF_FUND_REVISION;
      if (mode === 'fund' && needsFund) {
        const lines = await expandStaffFund(mockups, design, screens, board);
        await focus(screens['staff-home::pending']);
        show(lines, [['Закрыть', 'close']]);
        return;
      }
      const lines = mode === 'catalog' && needsCatalog ? await expandCatalog(mockups, screens, board) : audit({ screens });
      await focus(screens.catalog);
      show([...lines, 'Книг: ' + catalog.length + ' · авторов: ' + authors.length,
        'Каталог: ' + screens.catalog.id,
        'Авторы: ' + screens.authors?.id,
        'Жанры: ' + screens.genres?.id], [['Закрыть', 'close']]);
      return;
    }
    const created = [];
    const track = node => { created.push(node); return node; };
    const originalFlows = mockups.flowStartingPoints.map(flow => ({ name: flow.name, nodeId: flow.nodeId }));
    const stagedIds = new Set(Object.values(previous).map(frame => frame.id));
    const flows = [...new Map(originalFlows.filter(flow => !stagedIds.has(flow.nodeId))
      .map(flow => [flow.nodeId, { name: flow.name, nodeId: flow.nodeId }])).values()];
    try {
      await Promise.all([regular, strong, serif].map(font => figma.loadFontAsync(font)));
      const kitData = board ? { board, kit: readKit(board) } : createKit(design, track);
      await figma.setCurrentPageAsync(mockups);
      const ctx = { mockups, track, screens, baseX, baseY, phase: 'empty',
        lanes: { entry: screens.login ? 1 : 0, reader: 0, staff: 0, paper: 0 }, kit: kitData.kit };
      if (!screens.login) login(ctx);
      const loginTitle = screens.login.findOne(node => node.type === 'TEXT' && node.characters === 'Библиотечный\nфонд');
      const loginDescription = screens.login.findOne(node => node.type === 'TEXT' &&
        node.characters === 'Поиск книг, бронирование\nи подготовка к выдаче');
      if (loginTitle.fontSize !== 44) {
        loginTitle.fontSize = 44;
        loginTitle.resize(420, loginTitle.height);
        loginDescription.y = 374;
      }
      if (mode === 'pilot') {
        await focus(ctx.screens.login);
        show(['Пробный экран входа готов.', 'На 03 - Design System добавлены компоненты бронирования.',
          'Выберите «Закрыть», чтобы осмотреть экран, или запустите полную сборку.'],
        [['Собрать прототип', 'build'], ['Закрыть', 'close']]);
        return;
      }

      buildScreens(ctx);
      await figma.setCurrentPageAsync(design);
      await createFundVariants(ctx, design, track);
      await figma.setCurrentPageAsync(mockups);
      createFundEntries(ctx, ctx.variants);
      await wire(ctx);
      const lines = audit(ctx);
      mockups.flowStartingPoints = [
        { nodeId: ctx.screens.login.id, name: FLOW },
        { nodeId: ctx.screens['staff-home::pending'].id, name: STAFF_FLOW },
        ...flows,
      ];
      mockups.setPluginData('ais-complete', SCOPE);
      mockups.setPluginData('ais-catalog-revision', CATALOG_REVISION);
      mockups.setPluginData('ais-staff-fund-revision', STAFF_FUND_REVISION);
      await focus(revising ? ctx.screens.catalog : ctx.screens.login);
      if (revising) {
        for (const frame of Object.values(previous)) {
          frame.setPluginData('ais-archived', 'yes');
          frame.visible = false;
        }
      }
      mockups.setPluginData('ais-prototype-revision', PROTOTYPE_REVISION);
      show([...lines, '5 книг — 1 в наличии', 'Каталог: ' + ctx.screens.catalog.id,
        'Вход: ' + ctx.screens.login.id, 'Фонд: ' + ctx.screens['fund-entry-books'].id], [['Закрыть', 'close']]);
    } catch (error) {
      mockups.setPluginData('ais-complete', revising ? SCOPE : '');
      for (const node of created.reverse()) if (!node.removed) node.remove();
      mockups.flowStartingPoints = originalFlows;
      show(['Операция прервана.', String(error)], [['Закрыть', 'close']]);
    }
  }
  const state = inventoryState();
  const complete = mockups.getPluginData('ais-complete') === SCOPE;
  const needsCatalog = mockups.getPluginData('ais-catalog-revision') !== CATALOG_REVISION;
  const needsFund = mockups.getPluginData('ais-staff-fund-revision') !== STAFF_FUND_REVISION;
  show([
    'Рабочая копия Library (Copy)',
    '02 - Mockups · ' + old.length + ' исходных объектов верхнего уровня.',
    '03 - Design System · компоненты и состояния бронирования.',
  ], complete ? [['Удалить старые сценарии', 'clean'], ['Проверить сценарии', 'inspect'], mockups.getPluginData('ais-prototype-revision') !== PROTOTYPE_REVISION ? ['Обновить прототип', 'revise'] :
    needsCatalog ? ['Расширить каталог', 'catalog'] : needsFund ? ['Добавить фонд библиотекаря', 'fund'] :
    ['Проверить и открыть', 'build'], ['Закрыть', 'close']]
    : state.screens.login ? [['Собрать прототип', 'build'], ['Закрыть', 'close']]
      : [['Собрать пробный экран', 'pilot'], ['Закрыть', 'close']]);

  figma.ui.onmessage = async mode => {
    if (running) return;
    if (mode === 'close') { figma.closePlugin(); return; }
    if (!['pilot', 'build', 'catalog', 'fund', 'revise', 'inspect', 'clean'].includes(mode)) return;
    running = true;
    show(['Выполняется: ' + (mode === 'pilot' ? 'пробный экран' : 'сборка и проверка') + '…'], []);
    try { await run(mode); }
    catch (error) { show([String(error)], [['Закрыть', 'close']]); }
    finally { running = false; }
  };
}

main().catch(error => figma.closePlugin(String(error)));
