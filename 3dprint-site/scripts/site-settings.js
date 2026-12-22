/* Public copy overrides. No private records, HTML, contact destinations or order data. */
(() => {
  'use strict';
  // Each row: public key, editor label, original copy, selector, target (text/direct/attribute).
  // The standalone editor carries the same public manifest, without selectors.
  const fields = [
    ['home.title', 'Название вкладки', '3DArtStudio — две палитры', 'title'],
    ['home.brand', 'Название мастерской', '3DArtStudio', '.brand-color'],
    ['home.workshop', 'Подпись мастерской', 'Мастерская 3D-печати', '.workshop-label'],
    ['home.heading', 'Главный заголовок', 'Печатаем игрушки\nи детали', '.motor-title', 'lines'],
    ['home.lead', 'Вводное описание', 'Авторские модели из нашей коллекции, векторные рисунки и технические детали по вашим размерам, чертежу или образцу.', '.intro .lead'],
    ['home.robotAlt', 'Альтернативный текст робота', 'Робот-печатник с катушкой оранжевого пластика', '.robot > img', 'alt'],
    ['home.toys.kicker', 'Игрушки: надзаголовок', '/ Авторская коллекция', '.toys .kicker'],
    ['home.toys.title', 'Игрушки: заголовок', 'Авторские игрушки', '#toy-title'],
    ['home.toys.description', 'Игрушки: описание', 'Ночники, фигурки и диорамы по моделям мастерской.', '.toys .desc'],
    ['home.toys.button', 'Игрушки: кнопка', 'Смотреть игрушки', '.toys .cta'],
    ['home.parts.kicker', 'Детали: надзаголовок', '/ Инженерная печать', '.parts .kicker'],
    ['home.parts.title', 'Детали: заголовок', 'Детали на заказ', '#part-title'],
    ['home.parts.description', 'Детали: описание', 'Изготовим деталь по образцу. Если есть только эскиз, спроектируем 3D-модель.', '.parts .desc'],
    ['home.parts.button', 'Детали: кнопка', 'Заказать деталь', '.parts .cta'],
    ['home.footer.caption', 'Подвал: подпись', '3D-печать на заказ', '.footer > span:first-child'],
    ['home.footer.link', 'Подвал · ВКонтакте', 'ВКонтакте', '.footer .vk-link'],
    ['home.footer.place', 'Подвал: город', 'Кинешма', '.footer .place-year', 'direct'],
    ['home.footer.year', 'Подвал: год (с разделителем)', ' · 2026', '.footer .year'],
    ['order.title', 'Название вкладки', '3DArtStudio · Игрушки и конвейер', 'title'],
    ['order.brand', 'Название мастерской', '3DArtStudio', '.home-brand .brand-color'],
    ['order.brandLabel', 'Доступное имя ссылки на главную', '3DArtStudio — на главную', '.home-brand', 'aria-label'],
    ['order.switch.label', 'Доступное имя меню', 'Раздел заказа', '.order-switch', 'aria-label'],
    ['order.switch.toys', 'Меню: игрушки', 'Игрушки', '#t span'],
    ['order.switch.parts', 'Меню: детали', 'Детали', '#d span'],
    ['order.toys.heading', 'Заголовок витрины', 'Витрина игрушек', '.toy-page-title, #toys .collection > h1'],
    ['order.parts.heading', 'Заголовок конвейера', 'Конвейер деталей', '.part-page-title, #parts .hero > h1'],
    ['order.carousel.prev', 'Карусель: предыдущая карточка', 'Листать влево', '.belt .arrow:first-child', 'aria-label'],
    ['order.carousel.next', 'Карусель: следующая карточка', 'Листать вправо', '.belt .arrow:last-child', 'aria-label'],
    ['order.toys.formTitle', 'Форма игрушек: заголовок', 'Заказ игрушки', '.toy-order-title'],
    ['order.toys.priceNote', 'Форма игрушек: пояснение цены', '\u3000Каталог', '#toys .panel > small'],
    ['order.toys.submit', 'Форма игрушек: кнопка заявки', 'Оставить заявку', '#toys .act'],
    ['order.parts.formTitle', 'Форма деталей: заголовок', 'Расчёт деталей', '.partsForm > h2'],
    ['order.parts.task', 'Форма деталей: подпись задачи', 'Что нужно изготовить?', '#parts label:has(textarea)', 'direct'],
    ['order.parts.taskPlaceholder', 'Форма деталей: подсказка задачи', 'Опишите задачу и размеры', '#parts textarea', 'placeholder'],
    ['order.parts.attachment', 'Форма деталей: подпись вложений', 'Чертёж, модель или фото · необязательно', '#attach-title'],
    ['order.parts.attachButton', 'Форма деталей: кнопка вложений', 'Прикрепить файлы', '.attach-action', 'direct'],
    ['order.parts.attachLabel', 'Форма деталей: доступное имя кнопки вложений', 'Прикрепить файлы', '#parts-files', 'aria-label'],
    ['order.parts.submit', 'Форма деталей: кнопка заявки', 'Заказать деталь', '#parts .act'],
    ['order.form.quantity', 'Формы: подпись количества', 'Количество', 'form label:has(.qty)', 'direct'],
    ['order.form.quantityLabel', 'Формы: доступное имя поля количества', 'Количество', 'form .qty input', 'aria-label'],
    ['order.form.decrement', 'Формы: доступное имя кнопки «−»', 'Уменьшить количество', 'form .qty button:first-child', 'aria-label'],
    ['order.form.increment', 'Формы: доступное имя кнопки «+»', 'Увеличить количество', 'form .qty button:last-child', 'aria-label'],
    ['order.form.contactLabel', 'Формы: название поля для связи (не значение)', 'Телефон или Telegram', 'form label:has(input[autocomplete="off"])', 'direct'],
    ['order.form.contactPlaceholder', 'Формы: шаблон поля для связи (не значение)', '+7 … или @username', 'form input[autocomplete="off"]', 'placeholder'],
    ['order.form.note', 'Формы: подпись режима', 'Макет · отправка отключена', 'form .note'],
    ['order.parts.formHint', 'Форма деталей: подсказка режима', 'Макет · отправка отключена', '.partsForm > h2', 'title'],
    ['order.process.title', 'Процесс: заголовок', 'Процесс изготовления', '#parts .panel:has(.steps) > h2'],
    ['order.process.step1.title', 'Процесс 1: заголовок', 'Заявка', '.steps li:nth-child(1) b'],
    ['order.process.step1.description', 'Процесс 1: описание', 'Опишите задачу — свяжемся с вами для уточнения деталей проекта', '.steps li:nth-child(1) small'],
    ['order.process.step2.title', 'Процесс 2: заголовок', '3D-модель', '.steps li:nth-child(2) b'],
    ['order.process.step2.description', 'Процесс 2: описание', 'Если есть модель — печатаем. Если нет — спроектируем', '.steps li:nth-child(2) small'],
    ['order.process.step3.title', 'Процесс 3: заголовок', 'Печать', '.steps li:nth-child(3) b'],
    ['order.process.step3.description', 'Процесс 3: описание', 'Подбираем тип и цвет материала печатаемой модели', '.steps li:nth-child(3) small'],
    ['order.process.step4.title', 'Процесс 4: заголовок', 'Постобработка', '.steps li:nth-child(4) b'],
    ['order.process.step4.description', 'Процесс 4: описание', 'Механическая обработка модели после печати (при необходимости)', '.steps li:nth-child(4) small'],
    ['order.process.step5.title', 'Процесс 5: заголовок', 'Доставка', '.steps li:nth-child(5) b'],
    ['order.process.step5.description', 'Процесс 5: описание', 'Отправляем по всей России, возможен - самовывоз', '.steps li:nth-child(5) small'],
    ['order.footer', 'Подвал', '2026 · 3D-печать на заказ · Кинешма', 'footer'],
    ['order.feedback.demo', 'Обратная связь: демонстрация', 'Это демонстрация. Заявка не отправлена.'],
    ['order.feedback.success', 'Обратная связь: принята ({order})', 'Заявка принята. Номер: {order}'],
    ['order.feedback.partial', 'Обратная связь: частично доставлена ({sent}, {total})', 'Текст заявки принят. Есть не доставленные файлы. Доставлено: {sent} из {total}. Не отправляйте заявку повторно.'],
    ['order.feedback.rejected', 'Обратная связь: отклонена (резервный текст)', 'Заявка отклонена.'],
    ['order.feedback.unknown', 'Обратная связь: доставка не подтверждена', 'Доставка не подтверждена. Не отправляйте заявку повторно.'],
    ['home.toys.alt', 'Описание фото игрушки', 'Голубой дракон с подвижными звеньями', '.toys .exhibit img', 'alt'],
    ['home.parts.alt', 'Описание фото детали', 'Янтарная фланцевая муфта', '.parts .exhibit img', 'alt'],
    ['order.parts.quote', 'Форма деталей · цена', 'Стоимость уточняйте у продавца после отправки заявки.', '#parts .quote'],
    ['order.parts.attachTip', 'Подсказка кнопки вложений', 'Прикрепить файлы', '.attach-action', 'title'],
    ['works.title', 'Название вкладки', 'Мои работы — 3DArtStudio', 'title'],
    ['works.skip', 'Ссылка перехода', 'Перейти к основному содержимому', '.skip-link'],
    ['works.logo', 'Название мастерской', '3DArtStudio', 'nav .logo'],
    ['works.heading', 'Заголовок', 'Мои работы', '#works-title'],
    ['works.sub', 'Описание', 'Примеры 3D-печати деталей и игрушек', '#works-sub'],
    ['works.count', 'Подпись счётчика', 'работ в каталоге', '#work-count-label'],
    ['works.cta', 'Заголовок заявки', 'Нужна деталь?', '.cta h2'],
    ['works.info', 'Описание заявки', 'Опишите задачу — свяжусь и назову точную цену.', '.cta p'],
    ['works.button', 'Кнопка заявки', 'Рассчитать свою деталь', '.cta a'],
    ['works.order', 'Кнопка игрушки', 'Заказать', '.catalog-card-order'],
    ['works.footer', 'Подвал', '2026 · 3DArtStudio · Кинешма', 'footer p'],
    ['works.vk', 'Подвал · ВКонтакте', 'ВКонтакте', 'footer .vk-contact'],
    ['works.priceLabel', 'Карточка · подпись цены', 'Цена: ', '.toy-facts p:first-child strong'],
    ['works.statusLabel', 'Карточка · подпись наличия', 'Статус: ', '.toy-facts p:nth-child(2) strong'],
    ['works.leadLabel', 'Карточка · подпись срока', 'Срок печати: ', '.toy-facts p:nth-child(3) strong'],
    ['works.afterOrder', 'Карточка · изготовление на заказ', 'Печатаем после заказа', '.toy-facts p[data-stock="made_to_order"]', 'direct'],
    ['works.inStock', 'Карточка · в наличии', 'В наличии', '.toy-facts p[data-stock="in_stock"]', 'direct'],
    ['order.toys.carousel.prev', 'Карусель: предыдущая карточка', 'Листать влево', '#toys .belt .arrow:first-child', 'aria-label'],
    ['order.toys.carousel.next', 'Карусель: следующая карточка', 'Листать вправо', '#toys .belt .arrow:last-child', 'aria-label'],
    ['order.toys.form.quantity', 'подпись количества', 'Количество', '#toys form label:has(.qty)', 'direct'],
    ['order.toys.form.quantityLabel', 'доступное имя поля количества', 'Количество', '#toys form .qty input', 'aria-label'],
    ['order.toys.form.decrement', 'доступное имя кнопки «−»', 'Уменьшить количество', '#toys form .qty button:first-child', 'aria-label'],
    ['order.toys.form.increment', 'доступное имя кнопки «+»', 'Увеличить количество', '#toys form .qty button:last-child', 'aria-label'],
    ['order.toys.form.contactLabel', 'название поля для связи (не значение)', 'Телефон или Telegram', '#toys form label:has(input[autocomplete="off"])', 'direct'],
    ['order.toys.form.contactPlaceholder', 'шаблон поля для связи (не значение)', '+7 … или @username', '#toys form input[autocomplete="off"]', 'placeholder'],
    ['order.toys.form.note', 'подпись режима', 'Макет · отправка отключена', '#toys form .note'],
    ['order.toys.minus', 'Кнопка количества −', '−', '#toys .qty button:first-child'],
    ['order.toys.plus', 'Кнопка количества +', '+', '#toys .qty button:last-child'],
    ['order.toys.limit', 'Максимальное количество от 1 до 999', '999', '#toys .qty input', 'max'],
    ['order.parts.carousel.prev', 'Карусель: предыдущая карточка', 'Листать влево', '#parts .belt .arrow:first-child', 'aria-label'],
    ['order.parts.carousel.next', 'Карусель: следующая карточка', 'Листать вправо', '#parts .belt .arrow:last-child', 'aria-label'],
    ['order.parts.form.quantity', 'подпись количества', 'Количество', '#parts form label:has(.qty)', 'direct'],
    ['order.parts.form.quantityLabel', 'доступное имя поля количества', 'Количество', '#parts form .qty input', 'aria-label'],
    ['order.parts.form.decrement', 'доступное имя кнопки «−»', 'Уменьшить количество', '#parts form .qty button:first-child', 'aria-label'],
    ['order.parts.form.increment', 'доступное имя кнопки «+»', 'Увеличить количество', '#parts form .qty button:last-child', 'aria-label'],
    ['order.parts.form.contactLabel', 'название поля для связи (не значение)', 'Телефон или Telegram', '#parts form label:has(input[autocomplete="off"])', 'direct'],
    ['order.parts.form.contactPlaceholder', 'шаблон поля для связи (не значение)', '+7 … или @username', '#parts form input[autocomplete="off"]', 'placeholder'],
    ['order.parts.form.note', 'подпись режима', 'Макет · отправка отключена', '#parts form .note'],
    ['order.parts.minus', 'Кнопка количества −', '−', '#parts .qty button:first-child'],
    ['order.parts.plus', 'Кнопка количества +', '+', '#parts .qty button:last-child'],
    ['order.parts.limit', 'Максимальное количество от 1 до 999', '999', '#parts .qty input', 'max'],
    ['product.9201.name', 'Переходник для шланга · Название', 'Переходник для шланга'],
    ['product.9201.description', 'Переходник для шланга · Описание', 'Ступенчатый переходник для соединения шлангов разного диаметра.'],
    ['product.9201.material', 'Переходник для шланга · Материал', 'PETG'],
    ['product.9202.name', 'Решётка вентилятора · Название', 'Решётка вентилятора'],
    ['product.9202.description', 'Решётка вентилятора · Описание', 'Кольцевая решётка с четырьмя точками крепления.'],
    ['product.9202.material', 'Решётка вентилятора · Материал', 'PETG'],
    ['product.9203.name', 'Корпус для электроники · Название', 'Корпус для электроники'],
    ['product.9203.description', 'Корпус для электроники · Описание', 'Съёмная крышка и боковые вентиляционные прорези.'],
    ['product.9203.material', 'Корпус для электроники · Материал', 'PETG'],
    ['product.9204.name', 'Органайзер для бит · Название', 'Органайзер для бит'],
    ['product.9204.description', 'Органайзер для бит · Описание', 'Настольная подставка с шестигранными гнёздами.'],
    ['product.9204.material', 'Органайзер для бит · Материал', 'PETG'],
    ['product.9205.name', 'Призма для заготовок · Название', 'Призма для заготовок'],
    ['product.9205.description', 'Призма для заготовок · Описание', 'Опора с V-образным пазом для круглых заготовок.'],
    ['product.9205.material', 'Призма для заготовок · Материал', 'PETG'],
    ['product.9207.name', 'Стегозавр Мята · Название', 'Стегозавр Мята'],
    ['product.9207.description', 'Стегозавр Мята · Описание', 'Мятный динозаврик с подвижным хвостом и коралловыми пластинами.'],
    ['product.9207.material', 'Стегозавр Мята · Материал', 'PLA'],
    ['product.9207.price', 'Стегозавр Мята · Цена', '1250 ₽'],
    ['product.9207.lead_time', 'Стегозавр Мята · Срок', 'Срок уточняется'],
    ['product.9208.name', 'Совёнок Луна · Название', 'Совёнок Луна'],
    ['product.9208.description', 'Совёнок Луна · Описание', 'Лавандовый совёнок с золотистыми глазами.'],
    ['product.9208.material', 'Совёнок Луна · Материал', 'PLA'],
    ['product.9208.price', 'Совёнок Луна · Цена', '790 ₽'],
    ['product.9208.lead_time', 'Совёнок Луна · Срок', 'Срок уточняется'],
    ['product.9209.name', 'Луноход Искатель · Название', 'Луноход Искатель'],
    ['product.9209.description', 'Луноход Искатель · Описание', 'Оранжевый луноход на широких колёсах.'],
    ['product.9209.material', 'Луноход Искатель · Материал', 'PLA'],
    ['product.9209.price', 'Луноход Искатель · Цена', '1450 ₽'],
    ['product.9209.lead_time', 'Луноход Искатель · Срок', 'Срок уточняется'],
    ['product.9210.name', 'Красная панда Ириска · Название', 'Красная панда Ириска'],
    ['product.9210.description', 'Красная панда Ириска · Описание', 'Рыжая панда обнимает свой полосатый хвост.'],
    ['product.9210.material', 'Красная панда Ириска · Материал', 'PLA'],
    ['product.9210.price', 'Красная панда Ириска · Цена', '980 ₽'],
    ['product.9210.lead_time', 'Красная панда Ириска · Срок', 'Срок уточняется'],
    ['product.9211.name', 'Утёнок в сапожках · Название', 'Утёнок в сапожках'],
    ['product.9211.description', 'Утёнок в сапожках · Описание', 'Солнечный утёнок в голубых резиновых сапожках.'],
    ['product.9211.material', 'Утёнок в сапожках · Материал', 'PLA'],
    ['product.9211.price', 'Утёнок в сапожках · Цена', '750 ₽'],
    ['product.9211.lead_time', 'Утёнок в сапожках · Срок', 'Срок уточняется'],
    ['product.9206.name', 'Зубчатый шкив · Название', 'Зубчатый шкив'],
    ['product.9206.description', 'Зубчатый шкив · Описание', 'Красный шкив с бортиками для зубчатого ремня.'],
    ['product.9206.material', 'Зубчатый шкив · Материал', 'PETG'],
    ['product.9212.name', 'Черепашка Лагуна · Название', 'Черепашка Лагуна'],
    ['product.9212.description', 'Черепашка Лагуна · Описание', 'Бирюзовая морская черепашка с рельефным панцирем.'],
    ['product.9212.material', 'Черепашка Лагуна · Материал', 'PLA'],
    ['product.9212.price', 'Черепашка Лагуна · Цена', '890 ₽'],
    ['product.9212.lead_time', 'Черепашка Лагуна · Срок', 'Срок уточняется'],
  ];
  // PUBLIC CONTRACT BEGIN (kept in sync with the standalone inline editor)
  const blank = () => ({ schemaVersion: 1, texts: {}, requests: { paused: false, reason: '' } });
  const index = new Map(fields.map(row => [row[0], row]));
  const tokens = value => Array.from(new Set(value.match(/\{[a-zA-Z]+\}/g) || [])).sort().join();
  const publicText = value => typeof value === 'string' && value.length <= 1200 &&
    !/[\u0000-\u0008\u000b-\u001f\u007f]/.test(value) &&
    !/(?:\b(?:https?|ftp):\/\/|\b(?:mailto|tel):|\bwww\.|\b(?:t\.me|vk\.(?:com|ru))\/|[\w.+-]+@[\w.-]+\.[a-z]{2,}|@[\w.]{2,}|(?:\d[ ()+.-]*){7,})/i
      .test(value.replace(/@username\b/g, ''));
  function normalize(value, draft = false) {
    if (!value || value.schemaVersion !== 1 || !value.texts || typeof value.texts !== 'object' || Array.isArray(value.texts) ||
        !value.requests || typeof value.requests.paused !== 'boolean' || !publicText(value.requests.reason)) throw Error('Неверный формат или непубличное содержимое настроек.');
    const settings = blank();
    settings.requests = { paused: value.requests.paused, reason: value.requests.reason.trim() };
    if (!draft && settings.requests.paused && !settings.requests.reason) throw Error('Укажите публичную причину паузы.');
    for (const [key, copy] of Object.entries(value.texts)) {
      const field = index.get(key);
      if (!field) continue;
      if (!publicText(copy) || (!draft && (!copy.trim() || tokens(copy) !== tokens(field[2])))) throw Error('Проверьте поле «' + field[1] + '»: нужен публичный текст без адресов и контактов, с исходными подстановками.');
      if (!draft && key.endsWith('.limit') && !/^[1-9][0-9]{0,2}$/.test(copy)) throw Error('Количество должно быть от 1 до 999.');
      settings.texts[key] = copy;
    }
    return settings;
  }
  // PUBLIC CONTRACT END
  const previewKey = 'studio-site-preview';
  const working = !!document.querySelector('meta[name="order-api-origin"]');
  const preview = working ? null : new URLSearchParams(location.search).get(previewKey);
  const isLoopback = /^https?:$/.test(location.protocol) && /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname);
  const isPreview = isLoopback && /^[a-f0-9]{32}$/.test(preview || '');
  const page = /\/works(?:\.html)?\/?$/.test(location.pathname) ? 'works' : /\/order(?:\.html)?\/?$/.test(location.pathname) ? 'order' : 'home';
  const isLocalFile = location.protocol === 'file:';
  let settings = blank(), status = '', settled = false, available = false;

  function text(key, fallback, args = {}) {
    return (settings.texts[key] ?? fallback).replace(/\{([a-zA-Z]+)\}/g, (original, name) =>
      Object.hasOwn(args, name) ? String(args[name]) : original);
  }
  const token = new URLSearchParams(location.search).get('studio-edit');
  const visual = window.parent !== window && (isLocalFile || isLoopback) && /^[a-f0-9]{32}$/.test(token || '');
  const pick = new WeakMap();
  const original = new WeakMap();
  const send = data => parent.postMessage({token,...data},'*');
  let previewTrial;
  let previousItems = '';
  function apply() {
    if ((isLocalFile || isLoopback) && window.studioLocalCatalog) {
      const items = window.studioLocalCatalog(previewTrial).items;
      for (const item of items) for (const prop of ['name','description','price','material','lead_time']) {
        const value = settings.texts['product.' + item.id + '.' + prop];
        if (value && !(prop === 'price' && item.category !== 'decor')) item[prop] = value;
      }
      const signature = JSON.stringify(items);
      if (previousItems !== signature) {
        previousItems = signature;
        const chosen = document.querySelector('.model[aria-pressed=true]')?.dataset.productId;
        if (window.renderStudioRails) {
          window.renderStudioRails(items);
          const match = Array.from(document.querySelectorAll('.model')).find(n=>n.dataset.productId===chosen);
          if (match) choose(match);
        }
        window.showStudioCatalog?.(items);
      }
    }

    for (const [key, , , selector, target] of fields) {
      if (!key.startsWith(page + '.') || !selector || /^order\.(form|carousel)\./.test(key)) continue;
      const fallbackKey = key.replace(/^order\.(toys|parts)\.(form|carousel)\./,'order.$2.');
      for (const node of document.querySelectorAll(selector)) {
        const direct = target==='direct' && Array.from(node.childNodes).find(c=>c.nodeType===3 && c.data.trim());
        if (!original.has(node)) original.set(node,new Map());
        const originals = original.get(node);
        if (!originals.has(key)) originals.set(key,target==='lines' ? node.innerText : direct ? direct.data : target ? node.getAttribute(target) : node.textContent);
        const value = settings.texts[key] ?? settings.texts[fallbackKey] ?? originals.get(key);
        if (visual && (!pick.has(node) || ['placeholder','direct','max'].includes(target) || !target)) pick.set(node,key);
        if (direct) direct.data = value;
        else if (target === 'lines') node.replaceChildren(...value.split('\n').flatMap((line,i)=>i?[document.createElement('br'),line]:[line]));
        else if (target === 'max') {
          node.max=value;
          if (+node.value>+value) node.value=value;
        } else if (target && target!=='direct') node.setAttribute(target,value);
        else if (!target && node.textContent!==value) node.textContent=value;
        if(key==='works.order') node.setAttribute('aria-label',value+' · '+node.closest('.catalog-card').querySelector('h3').textContent);
      }
    }
  }
  if (visual) {
    let editing=true;
    const style=document.createElement('style');
    style.textContent='[data-pointing]{outline:2px solid #ffac64!important;outline-offset:3px;cursor:pointer!important}';
    document.head.append(style);
    let highlighted;
    function find(el) {
      const card=el.closest('[data-product-id]') || (el.closest('#name,#price,#photo,#caption') && document.querySelector('.model[aria-pressed=true]'));
      for(let node=el;node;node=node.parentElement) if(pick.has(node))return [node,pick.get(node)];
      if(card){
        const part=card.matches('article');
        const index=Array.from(card.querySelectorAll('small')).indexOf(el);
        const prop=el.matches('.catalog-card-desc') || part && index===0 ? 'description' :
          part && index===1 ? 'material' : el.matches('#price,.model small,.toy-facts p:first-child,.toy-facts p:first-child *')?'price':
          el.closest('.toy-facts p:nth-child(3)')?'lead_time':'name';
        return [el,'product.'+card.dataset.productId+'.'+prop];
      }
      return [];
    }
    addEventListener('mouseover',event=>{
      highlighted?.removeAttribute('data-pointing');
      if(editing){[highlighted]=find(event.target);highlighted?.setAttribute('data-pointing','');}
    });
    addEventListener('click',event=>{
      if(!editing){
        const link=event.target.closest('a[href]');
        if(link){
          const url=new URL(link.href);
          if(url.protocol===location.protocol && url.origin===location.origin && /\/(index|order)\.html$/.test(url.pathname)){
            url.searchParams.set('studio-edit',token);
            link.href=url.href;
          }
        }
        if(event.target.closest('#t,#d'))send({type:'navigate',name:event.target.closest('#t')?'toys':'parts'});
        return;
      }
      const [,key]=find(event.target);
      if(key || event.target.closest('a,button,input,textarea,label')){
        event.preventDefault();event.stopImmediatePropagation();
        if(key)send({type:'pick',key});
      }
    },true);
    addEventListener('message',event=>{
      if(event.source!==parent || event.data?.token!==token || event.data.type!=='paint' || event.origin!==(isLocalFile?'null':location.origin))return;
      editing=event.data.editing;
      highlighted?.removeAttribute('data-pointing');
      settings=normalize(event.data.settings);
      apply();
      document.getElementById('visual-pause')?.remove();
      if(settings.requests.paused)banner(document.body,settings.requests.reason,'visual-pause');
      send({type:'painted'});
    });
    addEventListener('load',()=>{
      send({type:'navigate',name:page==='home'?'home':location.hash==='#parts'?'parts':'toys'});
      send({type:'ready'});
    });
  }
  function banner(parent, copy, id) {
    const notice = document.createElement('p');
    if (id) notice.id = id;
    notice.setAttribute('role', 'status');
    notice.textContent = copy;
    parent.prepend(notice);
  }
  function configureLocalLinks() {
    if (working) return;
    if (isLoopback || isLocalFile) {
      // Keep only the verified group link on local pages.
      const localVK = (isLocalFile || isLoopback) && (page === 'home' || page === 'works')
        ? document.querySelector('.footer a.vk-link, footer a.vk-contact') : null;
      for (const link of document.querySelectorAll('a[href]')) {
        if (link === localVK && link.getAttribute('href') === 'https://vk.ru/club240742418') continue;
        const dest = new URL(link.href, location.href);
        if (isLocalFile ? dest.protocol !== 'file:' : dest.origin !== location.origin) {
          link.removeAttribute('href');
          link.setAttribute('aria-disabled', 'true');
        } else if (isPreview && /\/(?:index|order)\.html$/.test(dest.pathname)) {
          dest.searchParams.set(previewKey, preview);
          link.href = dest.href;
        }
      }
    }
  }
  function showMode() {
    if (working) return; // The working form/navigation owns the intake status.
    if (isPreview) banner(document.body, status || 'Локальный предпросмотр · изменения не опубликованы · данные не отправляются.', 'studio-site-preview-notice');
    if (settings.requests.paused) {
      if (!document.querySelector('aside[aria-label="Статус заказов"]')) banner(document.body, settings.requests.reason);
    }
  }
  function previewSettings() {
    const storageKey = previewKey + ':' + preview;
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) return Promise.resolve(normalize(JSON.parse(saved)));
    } catch { /* Continue with the editor handshake. */ }
    const editor = window.opener;
    if (!editor) return Promise.reject(Error('Нет редактора'));
    return new Promise((resolve, reject) => {
      const sendReady = () => { editor.postMessage({ type: 'studio-site-ready', nonce: preview }, '*'); };
      const resend = setInterval(sendReady, 1000);
      const timeout = setTimeout(() => {
        clearInterval(resend);
        removeEventListener('message', receive);
        reject(Error('Нет ответа редактора'));
      }, 10000);
      function receive(event) {
        if (event.source !== editor || (event.origin !== 'null' && event.origin !== location.origin) ||
            event.data?.type !== 'studio-site-settings' || event.data.nonce !== preview) return;
        clearInterval(resend);
        clearTimeout(timeout);
        removeEventListener('message', receive);
        try {
          const result = normalize(event.data.settings);
          previewTrial=event.data.trial;
          try { sessionStorage.setItem(storageKey, JSON.stringify(result)); } catch { /* Keep current page functional. */ }
          resolve(result);
        } catch (error) { reject(error); }
      }
      addEventListener('message', receive);
      // The handshake only sends a type and the session nonce, not settings or page data.
      sendReady();
    });
  }
  async function load() {
    configureLocalLinks();
    try {
      if (isLocalFile && !visual) settings = normalize(JSON.parse(localStorage.getItem('3dartstudio.pages.v1') || 'null') || blank());
      else if (isPreview) settings = await previewSettings();
      else if (/^https?:$/.test(location.protocol)) {
        const waits = location.pathname.endsWith('/order.html') ? [3000, 5500, 8500] : [2500];
        for (const timeout of waits) {
          try {
            const response = await fetch(new URL('site-settings.json', location.href), {
              cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(timeout),
            });
            if (response.ok && /\bapplication\/json\b/i.test(response.headers.get('Content-Type') || '')) {
              const data = await response.json();
              settings = normalize(data);
              available = typeof data?.requests?.paused === 'boolean';
              break;
            }
            if (response.status < 500) break;
          } catch { /* Retry only the read-only settings request. */ }
        }
      }
    } catch {
      if (isPreview) status = 'Локальный предпросмотр: настройки не получены. Откройте страницу из редактора заново.';
    }
    apply();
    if(!visual) showMode();
    settled = true;
  }
  window.StudioSiteSettings = {
    ready: load(), get settled() { return settled; }, get available() { return available; },
    get pausedReason() { return settings.requests.paused ? settings.requests.reason : ''; },
    get isPreview() { return isPreview; }, text,
  };
})();
