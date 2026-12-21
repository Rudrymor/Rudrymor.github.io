'use strict';
(() => {
 const byId = id => document.getElementById(id);
 const confirm = byId('confirm'), out = byId('publish-status');
 let target, generation = 0, pending = false, timer, checking = false, complete = false;

 function status(message, success = false) {
  out.textContent = message;
  out.classList.toggle('success', success);
 }

 function stop() {
  clearTimeout(timer);
  generation++;
  target = null;
  pending = checking = complete = false;
 }

 function picture(work, fresh = false) {
  if (typeof work.preview === 'string' && /^data:image\/(?:jpeg|png|webp);base64,/.test(work.preview)) return work.preview;
  if (typeof work.image !== 'string' || !/^images\/[\w./-]+$/i.test(work.image) || work.image.includes('..')) return '';
  const src = new URL('../' + work.image, location.href);
  if (fresh) src.searchParams.set('check', Date.now());
  return src.href;
 }

 function open() {
  stop();
  try {
   const supplied = typeof publicationTarget === 'undefined' ? null : publicationTarget;
   const work = supplied?.work || JSON.parse(prepared).items.at(-1);
   if (!work) throw Error();
   target = {work, file:supplied?.file||'mobile.json', action: supplied?.action || 'add'};
  } catch {
   status('Не удалось открыть карточку. Вернитесь к работам и повторите.');
   return;
  }
  const {work, action} = target;
  document.querySelector('main').classList.add('confirming');
  byId('tabs').classList.add('confirming');
  byId('card').hidden = true;
  byId('confirm-title').textContent = ({
   add:'Публикация работы', hide:'Снятие с витрины', show:'Возврат на витрину', delete:'Удаление работы'
  })[action] || 'Публикация работы';
  byId('confirm-name').textContent = work.name || '';
  byId('confirm-category').textContent = work.category === 'decor' ? 'Игрушка' : 'Деталь';
  byId('confirm-price').hidden = !work.price;
  byId('confirm-price').textContent = work.price || '';
  byId('confirm-desc').hidden = !work.description;
  byId('confirm-desc').textContent = work.description || '';
  const photo = picture(work);
  byId('confirm-photo').hidden = !photo;
  if (photo) byId('confirm-photo').src = photo;
  byId('confirm-actions').hidden = false;
  byId('confirm-help').hidden = false;
  byId('confirm-help').open = false;
  byId('copy').textContent = '1. Скопировать список';
  byId('edit-file').title='Открыть '+target.file+' в GitHub для подтверждения';
  byId('verify').hidden = false;
  byId('verify').disabled = false;
  byId('visit').hidden = true;
  byId('refresh-list').hidden = true;
  const section = work.category === 'decor' ? 'toys' : 'parts';
  byId('visit').href = '../order.html?product_id=' + encodeURIComponent(work.id) + '#' + section;
  status('Подтвердите изменения в GitHub.');
 }

 function close() {
  stop();
  document.querySelector('main').classList.remove('confirming');
  byId('tabs').classList.remove('confirming');
  byId('card').hidden = !!currentWork;
 }

 new MutationObserver(() => confirm.hidden ? close() : open()).observe(confirm, {attributes:true, attributeFilter:['hidden']});
 byId('back-work').onclick = () => {
  if(complete){history.replaceState(null,'',category==='decor'?'#toys':'#parts');location.reload();return}
  reset();
  byId(currentWork?'visibility':'save').focus();
 };

 function schedule() {
  clearTimeout(timer);
  if (pending && !complete && !document.hidden) timer = setTimeout(verify, 12000);
 }

 function sameWork(found, expected) {
  return found && String(found.id) === String(expected.id)
   && found.name === expected.name && found.category === expected.category
   && (found.description || '') === (expected.description || '')
   && (found.price || '') === (expected.price || '')
   && (found.preview || '') === (expected.preview || '')
   && (found.image || '') === (expected.image || '');
 }

 async function verify() {
  if (!target || checking || complete) return;
  const current = generation, {work, action} = target;
  pending = checking = true;
  byId('verify').disabled = true;
  status('Проверяю витрину…');
  try {
   const path = new URL('../'+target.file, location.href);
   path.searchParams.set('check', Date.now());
   const response = await fetch(path, {cache:'no-store', credentials:'omit'});
   if (!response.ok) throw Error();
   const data = await response.json();
   if (!Array.isArray(data.items)) throw Error();
   const found = data.items.find(item => String(item.id) === String(work.id));
   let ok = action === 'delete' ? !found : sameWork(found, work)
    && (action === 'hide' ? found.hidden === true : found.hidden !== true);
   if (ok && action !== 'delete' && action !== 'hide') {
    const src = picture(found, true);
    if (!src) ok = false;
    else {
     const photo = new Image();
     photo.src = src;
     try { await photo.decode(); ok = photo.naturalWidth > 0; } catch { ok = false; }
    }
   }
   if (current !== generation) return;
   if (ok) {
    complete = true;
    clearTimeout(timer);
    status(({add:'Опубликовано ✓ Карточка и фото доступны на сайте.', show:'Работа возвращена на витрину ✓', hide:'Работа снята с витрины ✓', delete:'Работа удалена ✓'})[action], true);
    byId('confirm-actions').hidden = true;
    byId('confirm-help').hidden = true;
    byId('verify').hidden = true;
    byId('visit').hidden = action === 'hide' || action === 'delete';
    byId('refresh-list').hidden = false;
   } else status('Изменения ещё не появились на сайте. Проверка повторится автоматически.');
  } catch {
   if (current === generation) status('Витрина временно недоступна. Проверка повторится.');
  } finally {
   if (current === generation) {
    checking = false;
    byId('verify').disabled = false;
    schedule();
   }
  }
 }

 byId('verify').onclick = verify;
 byId('edit-file').addEventListener('click', () => {pending = true; schedule();});
 byId('upload-file').addEventListener('click', () => {pending = true; schedule();});
 byId('refresh-list').onclick = () => byId('back-work').click();
 document.addEventListener('visibilitychange', () => {
  if (!document.hidden && pending && !complete) verify();
 });
 window.addEventListener('focus', () => { if (pending && !complete) verify(); });
})();