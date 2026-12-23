// Local catalog and editor preview.
const studioRailCards = new WeakMap();
let studioPreviewBound = false;
let studioSelectionBound = false, studioUserSelectedToy = false, studioAutomaticToy = null;
window.renderStudioRails = (items, { complete = true } = {}) => {

  const noPhoto = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"%3E%3Crect width="160" height="100" rx="8" fill="%23211e1a"/%3E%3Cpath d="M59 40h11l5-6h10l5 6h11v24H59z" fill="none" stroke="%23927a65" stroke-width="2"/%3E%3Ccircle cx="80" cy="52" r="7" fill="none" stroke="%23927a65" stroke-width="2"/%3E%3C/svg%3E';
  const text = (value, limit = 100) => typeof value === 'string' ? value.trim().slice(0, limit) : '';
  const mode = document.currentScript?.dataset.showcase;
  const owner = mode === 'owner';
  const published = mode === 'published';
  const bundle = owner || published || mode === 'bundle';
  const toyRail = document.querySelector('#toys .rail');
  const partRail = document.querySelector('#parts .rail');
  if (!studioSelectionBound) {
    studioSelectionBound = true;
    new MutationObserver(() => {
      const current = toyRail.querySelector('.model[aria-pressed="true"]');
      if (current && current !== studioAutomaticToy) studioUserSelectedToy = true;
    }).observe(toyRail, { attributes: true, attributeFilter: ['aria-pressed'], subtree: true });
  }

  function imagePath(value) {
    // Do not request catalog URLs, redirects, app routes, or data URLs.
    if (typeof value !== 'string' || value.length > 300) return '';
    if (!/^\/?(?:images|assets)\/(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\.(?:webp|png|jpe?g|gif|svg|ico)$/iu.test(value)) return '';
    return value.replace(/^\//, '');
  }

  function priceFor(item) {
    const price = text(item.price);
    return /^\d+(?:[.,]\d+)?$/.test(price) ? price + ' ₽' : price;
  }

  function card(item, isToy, name) {
    if (studioRailCards.has(item)) return studioRailCards.get(item);
    const el = document.createElement(isToy ? 'button' : 'article');
    const title = document.createElement('b');
    const details = document.createElement('div');
    const image = document.createElement('img');
    const price = isToy ? priceFor(item) : '';
    const photo = (/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(item.preview) ? item.preview : imagePath(item.image));
    // Only the original studio files have a matching optimized preview.
    const hasPreview =
      /^images\/studio-(bits|block|case|dino|duck|guard|hose|owl|panda|pulley|rover|turtle)\.png$/.test(photo);
    if (hasPreview && !isToy) image.dataset.original = photo;
    const sources = hasPreview ? [photo.replace(/\.png$/, '.webp'), photo] : [photo];
    image.alt = '';
    const frame = document.createElement('span');
    frame.className = isToy ? 'toy-frame' : 'photo-frame';
    const retryLabel = document.createElement('span');
    retryLabel.textContent = 'Повторить фото';
    retryLabel.hidden = true;
    retryLabel.style.cssText = 'position:absolute;bottom:8px;left:50%;transform:translateX(-50%);z-index:1;background:#192126e8;color:#fff;border:1px solid #fff4;border-radius:8px;padding:7px 10px;font-size:12px;white-space:nowrap;cursor:pointer';
    frame.append(image, retryLabel);
    let sourceIndex = 0, attempt = 0, timer, failed = false, usingFallback = false;
    const backdrop = () => frame.style.setProperty(isToy ? '--toy-photo' : '--photo-url', 'url(' + JSON.stringify(image.src) + ')');
    const syncPreview = () => {
      if (isToy && el.isConnected && toyRail.contains(el) && el.getAttribute('aria-pressed') === 'true') {
        document.querySelector('#photo').src = image.src;
      }
    };
    function request() {
      usingFallback = false;
      const source = sources[sourceIndex];
      image.src = attempt && !source.startsWith('data:')
        ? source + '?retry=' + Date.now() : source;
      backdrop();
      clearTimeout(timer);
      timer = setTimeout(onFailure, 12000);
    }
    function onFailure() {
      if (usingFallback || failed) return;
      clearTimeout(timer);
      if (sources[sourceIndex] && !sources[sourceIndex].startsWith('data:') && attempt < 2) {
        attempt++;
        timer = setTimeout(request, attempt * 650);
      } else if (sourceIndex + 1 < sources.length) {
        sourceIndex++;
        attempt = 0;
        timer = setTimeout(request, 300);
      } else {
        failed = true;
        usingFallback = true;
        retryLabel.hidden = false;
        image.src = noPhoto;
        backdrop();
        syncPreview();
      }
    }
    function retry() {
      if (!failed) return;
      failed = false;
      retryLabel.hidden = true;
      sourceIndex = attempt = 0;
      request();
    }
    image.addEventListener('load', () => {
      clearTimeout(timer);
      backdrop();
      syncPreview();
    });
    image.addEventListener('error', onFailure);
    if (photo) request();
    else {
      usingFallback = true;
      image.src = noPhoto;
      backdrop();
    }
    if (!isToy) el.addEventListener('click', event => {
      if (failed) {
        event.stopPropagation();
        retry();
      }
    });
    title.textContent = name;
    details.append(title);
    const lines = isToy ? [price || 'Цена по запросу']
      : [text(item.description, 1000), text(item.material), text(item.dimensions)];
    for (const line of lines.filter(Boolean)) {
      const detail = document.createElement('small');
      detail.textContent = line;
      details.append(detail);
    }
    if (isToy) {
      el.type = 'button';
      el.className = 'model';
      el.dataset.price = lines[0];
      el.dataset.description = text(item.description, 1000);
      el.setAttribute('aria-pressed', 'false');
      el.addEventListener('click', () => { studioUserSelectedToy = true; retry(); choose(el); });
    }
    if (Number.isSafeInteger(item.id)) el.dataset.productId = String(item.id);
    el.append(frame, details);
    studioRailCards.set(item, el);
    return el;
  }

  const toys = [], parts = [], linkedToys = [];
  const previousToy = toyRail.querySelector('.model[aria-pressed="true"]');
  const previousParts = [...partRail.children];
  const railBox = partRail.getBoundingClientRect();
  const previousPart = previousParts.reduce((best, el) => {
    const rect = el.getBoundingClientRect();
    const distance = Math.abs(rect.left + rect.width / 2 - railBox.left - railBox.width / 2);
    return !best || distance < best.distance ? { el, distance } : best;
  }, null)?.el;
  const query = new URLSearchParams(location.search);
  const product = query.get('product_id');
  const model = query.get('model');
  for (const item of items) {
    const name = text(item?.name, 200);
    if (!name || item.hidden === true) continue;
    if (item.category === 'decor') {
      const el = card(item, true, name);
      toys.push(el);
      if (Number.isSafeInteger(item.id) && String(item.id) === product) linkedToys.push(el);
    }
    if (item.category === 'techno') parts.push(card(item, false, name));
  }
  toyRail.replaceChildren(...toys);
  partRail.replaceChildren(...parts);
  if (previousPart && parts.includes(previousPart) && matchMedia('(max-width:680px)').matches) {
    partRail.scrollLeft = parts.indexOf(previousPart) * partRail.clientWidth;
  }
  toyRail.closest('.belt').querySelectorAll('.arrow').forEach(button => { button.disabled = !toys.length; });
  partRail.closest('.belt').querySelectorAll('.arrow').forEach(button => { button.disabled = !parts.length; });
  if (toys.length) {
    document.querySelector('#price + small').textContent = window.StudioSiteSettings?.text('order.toys.priceNote', '　Каталог') ?? '　Каталог';
    const linked = linkedToys.length === 1 ? linkedToys[0] : toys.find(el => el.querySelector('b').textContent === model);
    if (previousToy && previousToy !== studioAutomaticToy) studioUserSelectedToy = true;
    const remembered = toys.includes(previousToy) ? previousToy :
      (previousToy?.dataset.productId ? toys.find(el => el.dataset.productId === previousToy.dataset.productId) : null);
    studioAutomaticToy = (!studioUserSelectedToy && linked) || remembered || linked || toys[0];
    choose(studioAutomaticToy);
    // Selection may start before its image finishes retrying; the rail updates this preview on load.
    const photo = document.querySelector('#photo');
    if (!studioPreviewBound) {
      studioPreviewBound = true;
      photo.addEventListener('error', () => { if (photo.getAttribute('src') !== noPhoto) photo.src = noPhoto; });
    }
  } else {
    studioAutomaticToy = null;
    document.querySelector('#name').textContent = '';
    const photo = document.querySelector('#photo');
    photo.removeAttribute('src');
    photo.alt = '';
    document.querySelector('#caption').textContent = '';
    document.querySelector('#price').textContent = '';
    document.querySelector('#price + small').textContent = '';
    const description = document.querySelector('#toy-description');
    if (description) {
      description.textContent = complete ? 'В каталоге пока нет фигурок.' : '';
      description.hidden = !complete;
    }
  }
};

(() => {
  // The page ships with the catalog from its release, so a first visit can
  // still show products when either data request fails. Later successful
  // requests replace that snapshot, including intentionally empty lists.
  const snapshot = JSON.parse(document.getElementById('studio-catalog-snapshot')?.textContent || '{}');
  const publicPage = location.origin === 'https://rudrymor.github.io' &&
    location.pathname === '/3dprint-site/order.html';
  const cacheKey = path => 'studio-public-catalog-v1:' + path;
  function validItems(items) {
    return Array.isArray(items) && items.length <= 112 &&
      items.every(item => item && typeof item === 'object' && Number.isSafeInteger(item.id));
  }
  function retainedItems(path) {
    if (publicPage) {
      try {
        const saved = JSON.parse(localStorage.getItem(cacheKey(path)));
        if (validItems(saved)) return saved;
      } catch { /* Storage may be disabled or full. */ }
    }
    return validItems(snapshot[path]) ? snapshot[path] : [];
  }
  const sources = ['catalog.json', 'mobile.json'].map(path => ({
    path, state: 'loading', items: retainedItems(path)
  }));
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const notices = ['#toys', '#parts'].map(selector => {
    const node = document.createElement('div');
    node.style.cssText = 'position:relative;z-index:2;text-align:center;font-size:13px;margin:6px auto 12px;color:inherit;max-width:95%;line-height:1.5';
    const message = document.createElement('span');
    message.setAttribute('role', 'status');
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Повторить загрузку';
    retry.style.cssText = 'margin-left:8px;padding:5px 9px;border-radius:7px;font:inherit;cursor:pointer';
    retry.addEventListener('click', () => {
      const failed = sources.filter(source => source.state === 'error');
      for (const source of failed) source.state = 'loading';
      render();
      for (const source of failed) void load(source);
    });
    node.append(message, retry);
    document.querySelector(selector + ' .rail').closest('.belt').parentElement.before(node);
    return { node, message, retry };
  });
  async function get(path, attempt) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const response = await fetch(attempt ? path + '?retry=' + Date.now() : path, {
        cache: 'no-store', signal: controller.signal
      });
      if (!response.ok) throw Error(path);
      const { items } = await response.json();
      if (!validItems(items)) throw Error(path);
      return items;
    } finally { clearTimeout(timer); }
  }
  function render() {
    const items = [], ids = new Set();
    // A work can move between the computer and phone feeds. A stale record
    // must not take precedence over a fresh record from the other feed.
    const liveIds = new Set(sources.filter(source => source.state === 'ready')
      .flatMap(source => source.items.map(item => item.id)));
    for (const source of sources) {
      for (const item of source.items) {
        if (ids.has(item.id) || source.state !== 'ready' && liveIds.has(item.id)) continue;
        ids.add(item.id);
        items.push(item);
      }
    }
    const failed = sources.some(source => source.state === 'error');
    const loading = sources.some(source => source.state === 'loading');
    const complete = !failed && !loading;
    window.renderStudioRails(items, { complete });
    for (const { node, message, retry } of notices) {
      node.hidden = complete;
      message.textContent = failed
        ? (items.length ? 'Не удалось обновить весь каталог. Показаны сохранённые данные.' : 'Каталог не загрузился.')
        : (items.length ? 'Обновляем каталог…' : 'Загружаем каталог…');
      retry.hidden = !failed;
    }
  }
  async function load(source) {
    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt) await sleep(attempt * 650);
      try {
        source.items = await get(source.path, attempt);
        source.state = 'ready';
        if (publicPage) {
          try { localStorage.setItem(cacheKey(source.path), JSON.stringify(source.items)); }
          catch { /* Rendering does not depend on storage. */ }
        }
        render();
        return;
      } catch { /* Retry only the unavailable source. */ }
    }
    source.state = 'error';
    render();
  }
  render();
  for (const source of sources) void load(source);
})();
