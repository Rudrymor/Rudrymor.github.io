// Local catalog and editor preview.
window.renderStudioRails = (items) => {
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

  function priceFor(item) {
    const price = text(item.price);
    return /^\d+(?:[.,]\d+)?$/.test(price) ? price + ' ₽' : price;
  }

  function card(item, isToy, name) {
    const el = document.createElement(isToy ? 'button' : 'article');
    const title = document.createElement('b');
    const details = document.createElement('div');
    const image = document.createElement('img');
    const price = isToy ? priceFor(item) : '';
    const photo = (/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(item.preview) ? item.preview : imagePath(item.image));
    image.alt = '';
    image.src = photo || noPhoto;
    image.addEventListener('error', () => { image.src = noPhoto; }, { once: true });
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
    } else {
      const frame = document.createElement('span');
      frame.className = 'photo-frame';
      const backdrop = () => frame.style.setProperty('--photo-url', `url(${JSON.stringify(image.src)})`);
      backdrop();
      image.addEventListener('error', backdrop, { once: true });
      frame.append(image);
      el.append(frame, details);
    }
    return el;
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
  } else {
    document.querySelector('#name').textContent = 'В каталоге пока нет фигурок.';
    const description = document.querySelector('#toy-description');
    if (description) {
      description.textContent = '';
      description.hidden = true;
    }
  }
  partRail.replaceChildren(...parts);
};

(async()=>{
 const get=async path=>{const r=await fetch(path,{cache:'no-store'});if(!r.ok)throw Error(path);return (await r.json()).items};
 const [base,extra]=await Promise.all([get('catalog.json').catch(()=>null),get('mobile.json').catch(()=>[])]);
 const items=Array.isArray(base)?base:[{"id": 9201, "image": "images/studio-hose.png", "name": "Переходник для шланга", "category": "techno", "description": "Ступенчатый переходник для соединения шлангов разного диаметра.", "material": "PETG", "price": "", "stock_status": "made_to_order", "lead_time": "Срок уточняется"}, {"id": 9202, "image": "images/studio-guard.png", "name": "Решётка вентилятора", "category": "techno", "description": "Кольцевая решётка с четырьмя точками крепления.", "material": "PETG", "price": "", "stock_status": "made_to_order", "lead_time": "Срок уточняется"}, {"id": 9203, "image": "images/studio-case.png", "name": "Корпус для электроники", "category": "techno", "description": "Съёмная крышка и боковые вентиляционные прорези.", "material": "PETG", "price": "", "stock_status": "made_to_order", "lead_time": "Срок уточняется"}, {"id": 9204, "image": "images/studio-bits.png", "name": "Органайзер для бит", "category": "techno", "description": "Настольная подставка с шестигранными гнёздами.", "material": "PETG", "price": "", "stock_status": "made_to_order", "lead_time": "Срок уточняется"}, {"id": 9205, "image": "images/studio-block.png", "name": "Призма для заготовок", "category": "techno", "description": "Опора с V-образным пазом для круглых заготовок.", "material": "PETG", "price": "", "stock_status": "made_to_order", "lead_time": "Срок уточняется"}, {"id": 9207, "image": "images/studio-dino.png", "name": "Стегозавр Мята", "category": "decor", "description": "Мятный динозаврик с подвижным хвостом и коралловыми пластинами.", "material": "PLA", "price": "1250 ₽", "stock_status": "made_to_order", "lead_time": "Срок уточняется"}, {"id": 9208, "image": "images/studio-owl.png", "name": "Совёнок Луна", "category": "decor", "description": "Лавандовый совёнок с золотистыми глазами.", "material": "PLA", "price": "790 ₽", "stock_status": "made_to_order", "lead_time": "Срок уточняется"}, {"id": 9209, "image": "images/studio-rover.png", "name": "Луноход Искатель", "category": "decor", "description": "Оранжевый луноход на широких колёсах.", "material": "PLA", "price": "1450 ₽", "stock_status": "made_to_order", "lead_time": "Срок уточняется"}, {"id": 9210, "image": "images/studio-panda.png", "name": "Красная панда Ириска", "category": "decor", "description": "Рыжая панда обнимает свой полосатый хвост.", "material": "PLA", "price": "980 ₽", "stock_status": "made_to_order", "lead_time": "Срок уточняется"}, {"id": 9211, "image": "images/studio-duck.png", "name": "Утёнок в сапожках", "category": "decor", "description": "Солнечный утёнок в голубых резиновых сапожках.", "material": "PLA", "price": "750 ₽", "stock_status": "made_to_order", "lead_time": "Срок уточняется"}];
 const ids=new Set(items.map(i=>i.id));
 if(Array.isArray(extra))for(const item of extra)if(item && Number.isSafeInteger(item.id)&&!ids.has(item.id)){ids.add(item.id);items.push(item)}
 window.renderStudioRails(items);
})();
