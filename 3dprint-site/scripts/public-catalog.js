// Public read-only catalog; assets relative to this GitHub Pages directory.
(async () => {
  'use strict';

  const noPhoto = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"%3E%3Crect width="160" height="100" rx="8" fill="%23211e1a"/%3E%3Cpath d="M59 40h11l5-6h10l5 6h11v24H59z" fill="none" stroke="%23927a65" stroke-width="2"/%3E%3Ccircle cx="80" cy="52" r="7" fill="none" stroke="%23927a65" stroke-width="2"/%3E%3C/svg%3E';
  const text = (value, limit = 100) => typeof value === 'string' ? value.trim().slice(0, limit) : '';
  const mode = document.currentScript?.dataset.showcase;
  const owner = mode === 'owner';
  const published = mode === 'published';
  const bundle = owner || published || mode === 'bundle';
  const toyRail = document.querySelector('#toys .rail');
  const partRail = document.querySelector('#parts .rail');

  function imagePath(value) {
    // Do not request catalog URLs, redirects, app routes, or data URLs.
    if (typeof value !== 'string' || value.length > 300) return '';
    if (!/^\/?(?:images|assets)\/(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\.(?:webp|png|jpe?g|gif|svg|ico)$/iu.test(value)) return '';
    return value.replace(/^\//, '');
  }

  // Reuse the standalone page's existing cutouts only for matching demo photos.
  const demoPartPhotos = new Map([
    ['Чехол для ключа Audi', 'images/audi-cover.jpg'],
    ['Панель крепления Range Rover', 'images/rr-panel.jpg'],
    ['Защёлка Range Rover', 'images/rr-latch.jpg'],
    ['Композитная шестерня', 'images/gear.jpg'],
    ['Заглушка тормозного суппорта', 'images/brake-plug.jpg'],
    ['Фланец Jetour', 'images/jetour-washer.jpg'],
    ['Клипса для лыжного крепления', 'images/ski-clip.jpg'],
    ['Защитный кожух для дрели', 'images/drill-guard.jpg'],
    ['Подставка для велосипеда', 'images/bike-stand.jpg'],
  ]);
  const partCutouts = new Map();
  const publishedExamples = [];
  if (!bundle || owner || published) {
    for (const article of partRail.querySelectorAll('article')) {
      const name = article.querySelector('b')?.textContent.trim();
      const src = article.querySelector('img')?.getAttribute('src');
      if (demoPartPhotos.has(name) && src?.startsWith('data:image/webp;base64,')) partCutouts.set(name, src);
      if (published && demoPartPhotos.has(name)) publishedExamples.push(article);
    }
  }
  if (bundle) {
    toyRail.replaceChildren(); partRail.replaceChildren();
    const photo = document.querySelector('#photo');
    photo.src = noPhoto; photo.alt = '';
    document.querySelector('#name').textContent = 'Каталог загружается…';
    document.querySelector('#caption').textContent = document.querySelector('#price').textContent = '';
    document.querySelector('#price + small').textContent = '　Каталог';
  }

  function priceFor(item) {
    function formatPrice(value) {
      const price = text(value);
      return /^\d+(?:[.,]\d+)?$/.test(price) ? price + ' ₽' : price;
    }
    return formatPrice(item.price) || ['s', 'm', 'l'].map(size => {
      const price = formatPrice(item['price_' + size]);
      return price ? size.toUpperCase() + ': ' + price : '';
    }).filter(Boolean).join(' · ');
  }

  function card(item, isToy, name) {
    const el = document.createElement(isToy ? 'button' : 'article');
    const title = document.createElement('b');
    const details = document.createElement('div');
    const image = document.createElement('img');
    const price = isToy ? priceFor({price: item.price}) : priceFor(item);
    const photo = imagePath(item.image);
    const cutout = !isToy && demoPartPhotos.get(name) === photo ? partCutouts.get(name) : '';
    image.alt = '';
    image.src = cutout || photo || noPhoto;
    image.addEventListener('error', () => { image.src = noPhoto; }, { once: true });
    title.textContent = name;
    details.append(title);
    const lines = isToy ? [price || 'Цена по запросу']
      : [text(item.description, 1000), text(item.material), text(item.dimensions), price || 'Цена по запросу'];
    for (const line of lines.filter(Boolean)) {
      const detail = document.createElement('small');
      detail.textContent = line;
      details.append(detail);
    }
    if (isToy) {
      el.type = 'button';
      el.className = 'model';
      el.dataset.price = lines[0];
      el.setAttribute('aria-pressed', 'false');
      el.addEventListener('click', () => choose(el));
    }
    if (Number.isSafeInteger(item.id)) el.dataset.productId = String(item.id);
    if (isToy) {
      const frame = document.createElement('span');
      frame.className = 'toy-frame';
      const backdrop = () => frame.style.setProperty('--toy-photo', 'url(' + JSON.stringify(image.src) + ')');
      backdrop();
      image.addEventListener('error', backdrop, { once: true });
      frame.append(image);
      el.append(frame, details);
    } else el.append(image, details);
    return el;
  }

  let items;
  try {
    const response = await fetch('catalog.json', {
      cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(3000)
    });
    if (!response.ok) throw new Error('catalog unavailable');
    const payload = await response.json();
    if (!Array.isArray(payload?.items) || payload.items.length > 112) throw new Error('invalid catalog');
    items = payload.items;
  } catch {
    document.querySelector('#name').textContent = 'Каталог временно недоступен.';
    for (const rail of [toyRail, partRail]) {
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      status.textContent = 'Каталог временно недоступен.';
      rail.replaceChildren(status);
    }
    return;
  }

  const toys = [], parts = [], linkedToys = [];
  const query = new URLSearchParams(location.search);
  const product = query.get('product_id');
  const model = query.get('model');
  for (const item of items) {
    const name = text(item?.name, 200);
    if (!name) continue;
    if (item.category === 'decor') {
      const el = card(item, true, name);
      toys.push(el);
      if (Number.isSafeInteger(item.id) && String(item.id) === product) linkedToys.push(el);
    }
    if (item.category === 'techno') parts.push(card(item, false, name));
  }
  if (toys.length) {
    toyRail.replaceChildren(...toys);
    document.querySelector('#price + small').textContent = '　Каталог';
    choose(linkedToys.length === 1 ? linkedToys[0] : toys.find(el => el.querySelector('b').textContent === model) || toys[0]);
    // The selected image may have been requested before an absent file was detected.
    const photo = document.querySelector('#photo');
    photo.addEventListener('error', () => { if (photo.src !== noPhoto) photo.src = noPhoto; });
  } else document.querySelector('#name').textContent = 'В каталоге пока нет фигурок.';
  if (published) {
    const personalNames = new Set(parts.map(article => article.querySelector('b').textContent.toLocaleLowerCase('ru')));
    const examples = publishedExamples.filter(article => !personalNames.has(article.querySelector('b').textContent.trim().toLocaleLowerCase('ru')));
    partRail.replaceChildren(...examples, ...parts);
  } else if (parts.length) partRail.replaceChildren(...parts);
})();
