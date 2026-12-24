'use strict';
(() => {
  const query = new URLSearchParams(location.search);
  if (location.origin !== 'https://rudrymor.github.io' || location.pathname !== '/3dprint-site/order.html' ||
      window.top !== window || query.has('studio-edit') || query.has('studio-site-preview')) return;

  const endpoint = 'https://tg-proxy.metalkor91.workers.dev/api/order';
  const sitekey = '0x4AAAAAAE9CzwO8srPH97bB';
  const unknown = 'Доставка не подтверждена. Не отправляйте заявку повторно.';
  const securityError = 'Не удалось пройти проверку безопасности. Попробуйте снова.';
  const site = window.StudioSiteSettings;
  let loader;
  function loadTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (!loader) loader = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      const timeout = setTimeout(fail, 15000);
      function fail() { clearTimeout(timeout); script.remove(); loader = undefined; reject(Error(securityError)); }
      script.onerror = fail;
      script.onload = () => {
        if (!window.turnstile) return fail();
        clearTimeout(timeout);
        resolve(window.turnstile);
      };
      document.head.append(script);
    });
    return loader;
  }
  async function verify(form) {
    const api = await loadTurnstile();
    const node = document.createElement('div');
    node.className = 'order-security';
    form.querySelector('output').before(node);
    let widget, timer;
    try {
      return await new Promise((resolve, reject) => {
        const fail = () => reject(Error(securityError));
        timer = setTimeout(fail, 120000);
        widget = api.render(node, {
          sitekey, execution: 'execute', appearance: 'interaction-only', size: 'flexible',
          'response-field': false, callback: token => { if (typeof token === 'string' && token) resolve(token); else fail(); },
          'error-callback': fail, 'expired-callback': fail, 'timeout-callback': fail,
        });
        api.execute(widget);
      });
    } catch { throw Error(securityError); }
    finally { clearTimeout(timer); if (widget !== undefined) api.remove(widget); node.remove(); }
  }

  function buildOrder(form) {
    const data = new FormData();
    data.set('request_id', crypto.randomUUID());
    const toy = !!form.closest('#toys');
    data.set('kind', toy ? 'toy' : 'part');
    data.set('quantity', form.querySelector('[type=number]').value);
    data.set('contact', form.querySelector('input[autocomplete=off]').value.trim());
    if (toy) {
      const model = document.querySelector('#toys .model[aria-pressed=true]');
      if (!model?.dataset.productId || !model.dataset.price || model.dataset.price === 'Цена по запросу')
        throw Error('Выберите модель с указанной ценой.');
      data.set('product_id', model.dataset.productId);
      data.set('displayed_price', model.dataset.price);
    } else {
      data.set('description', form.querySelector('textarea').value.trim());
      const files = Array.from(form.querySelector('[type=file]').files);
      if (files.length > 5 || files.some(file => file.size > 15 * 1024 * 1024) ||
          files.reduce((total, file) => total + file.size, 0) > 40 * 1024 * 1024)
        throw Error('Прикрепите до 5 файлов, не более 15 МБ каждый и 40 МБ вместе.');
      files.forEach(file => data.append('files', file));
    }
    return data;
  }
  function copy(key, fallback, args) { return site?.text('order.feedback.' + key, fallback, args) ?? fallback; }

  let confirmation;
  function showConfirmation(output) {
    if (!confirmation) {
      const style = document.createElement('style');
      style.textContent = `
        .order-confirmation {
          --confirm-accent:#e9b77f;--confirm-bg:#241b15;--confirm-text:#fff1df;
          box-sizing:border-box;width:min(460px,calc(100% - 32px));max-height:calc(100dvh - 32px);
          margin:auto;padding:clamp(28px,6vw,42px);border:1px solid var(--confirm-accent);
          border-radius:24px;color:var(--confirm-text);background:radial-gradient(ellipse at top,#a36b362e,transparent 70%),var(--confirm-bg);
          box-shadow:0 24px 90px #0009;text-align:center;font:16px/1.6 system-ui,sans-serif;
          overflow:auto;
        }
        .order-confirmation[data-section="toys"] {
          --confirm-accent:#a5c9f7;--confirm-bg:#172538;--confirm-text:#eef5ff;
          background:radial-gradient(ellipse at top,#83b8fb33,transparent 70%),var(--confirm-bg);
        }
        .order-confirmation::backdrop {background:#080e18b8;backdrop-filter:blur(5px)}
        .order-confirmation .order-confirmation-mark {
          display:grid;place-items:center;width:76px;height:76px;margin:0 auto 20px;
          border:2px solid var(--confirm-accent);border-radius:50%;color:var(--confirm-accent);
          font:700 40px/1 system-ui,sans-serif;box-shadow:0 0 32px #e9b77f18;
        }
        .order-confirmation h2 {margin:0 0 12px;color:var(--confirm-accent);font:800 clamp(28px,6vw,36px)/1.15 system-ui,sans-serif;letter-spacing:-.03em}
        .order-confirmation[data-section="toys"] h2 {font-family:Gabriola,'Palatino Linotype',Georgia,serif;font-size:clamp(34px,7vw,42px);letter-spacing:0}
        .order-confirmation p {margin:0 0 26px;color:var(--confirm-text);font:inherit}
        .order-confirmation button {
          display:block;box-sizing:border-box;width:100%;min-height:48px;margin:0;padding:12px 20px;
          border:2px solid var(--confirm-accent);border-radius:12px;background:var(--confirm-accent);
          color:var(--confirm-bg);font:750 17px/1.3 system-ui,sans-serif;cursor:pointer;
        }
        .order-confirmation button:hover {filter:brightness(1.08)}
        .order-confirmation button:focus-visible {outline:3px solid var(--confirm-text);outline-offset:4px}
      `;
      document.head.append(style);
      confirmation = document.createElement('dialog');
      confirmation.className = 'order-confirmation';
      confirmation.setAttribute('aria-labelledby', 'order-confirmation-title');
      confirmation.setAttribute('aria-describedby', 'order-confirmation-description');
      confirmation.innerHTML = '<div class="order-confirmation-mark" aria-hidden="true">✓</div><h2 id="order-confirmation-title">Заказ принят!</h2><p id="order-confirmation-description"></p><button type="button" autofocus>Понятно</button>';
      confirmation.querySelector('button').addEventListener('click', () => confirmation.close());
      document.body.append(confirmation);
    }
    const toy = !!output.closest('#toys');
    confirmation.dataset.section = toy ? 'toys' : 'parts';
    confirmation.querySelector('p').textContent = toy
      ? 'Заявка на игрушку отправлена мастеру. Мы свяжемся с вами, чтобы уточнить детали заказа.'
      : 'Заявка на изготовление детали отправлена мастеру. Мы свяжемся с вами, чтобы обсудить размеры, материал и стоимость.';
    if (!confirmation.open) confirmation.showModal();
  }

  function report(result, response, output) {
    if (result?.status === 'success' && response.ok && result.ok === true && typeof result.order === 'string' && result.order) {
      const success = copy('success', 'Заявка принята. Мы свяжемся с вами.');
      output.textContent = success.includes('{order}') ? 'Заявка принята. Мы свяжемся с вами.' : success;
      showConfirmation(output);
      return false;
    }
    if (result?.status === 'partial' && Number.isInteger(result.sent) && Number.isInteger(result.total)) {
      output.textContent = copy('partial', 'Текст заявки принят. Доставлено файлов: ' + result.sent + ' из ' + result.total + '. Не отправляйте заявку повторно.', {sent:result.sent,total:result.total});
      return false;
    }
    if (result?.status === 'price_changed' && response.status === 409) {
      output.textContent = 'Цена изменилась: ' + (typeof result.current_price === 'string' ? result.current_price : '') + '. Обновите страницу и заново подтвердите заказ.';
      return true;
    }
    if (['invalid','rejected','ratelimited'].includes(result?.status) || response.status === 403 || response.status === 429) {
      output.textContent = response.status === 403 ? securityError :
        Object.values(result?.fields || {}).filter(value => typeof value === 'string').join(' ') || result?.message || result?.error || copy('rejected','Заявка отклонена.');
      return true;
    }
    output.textContent = copy('unknown', unknown);
    return false;
  }
  async function init() {
    await site?.ready;
    if (site?.isPreview || site?.pausedReason) return;
    if (!site?.available) {
      document.querySelectorAll('#toys form output, #parts form output').forEach(output => {
        output.textContent = 'Настройки приёма заявок недоступны. Обновите страницу позднее.';
      });
      return;
    }
    for (const form of document.querySelectorAll('#toys form, #parts form')) {
      const button = form.querySelector('.act'), output = form.querySelector('output');
      form.querySelector('.note').textContent = 'Заявка будет отправлена мастеру';
      output.setAttribute('role','status');
      output.setAttribute('aria-live','polite');
      button.disabled = false;
      form.onsubmit = async event => {
        event.preventDefault();
        if (button.disabled || site?.pausedReason || !form.reportValidity()) return;
        button.disabled = true;
        let data;
        try {
          data = buildOrder(form);
          output.textContent = 'Проверяем безопасность…';
          data.set('cf-turnstile-response', await verify(form));
        } catch (error) {
          output.textContent = error.message || securityError;
          button.disabled = false;
          return;
        }
        output.textContent = 'Отправляем заявку…';
        try {
          const response = await fetch(endpoint, {method:'POST', body:data, credentials:'omit', cache:'no-store', redirect:'error', signal:AbortSignal.timeout(120000)});
          const result = await response.json().catch(() => null);
          button.disabled = !report(result, response, output);
        } catch { output.textContent = copy('unknown', unknown); }
      };
    }
    // Fetch anti-bot code in advance on the public order page only. Failed loading can be retried on submit.
    loadTurnstile().catch(() => setTimeout(() => loadTurnstile().catch(() => {}), 800));
  }
  init().catch(() => {});
})();
