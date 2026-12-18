'use strict';
(() => {
  const legacy = document.body.dataset.legacyRoute;
  if (legacy) {
    const query = new URLSearchParams(location.search);
    const category = query.get('cat');
    if (legacy === 'toy-order' || category === 'decor') {
      const target = new URL('order.html#toys', location.href);
      for (const id of query.getAll('product_id')) target.searchParams.append('product_id', id);
      for (const model of query.getAll('model')) {
        if (/^id:\d+$/.test(model)) target.searchParams.append('product_id', model.slice(3));
        else target.searchParams.append('model', model);
      }
      location.replace(target.href);
    } else {
      location.replace(category === 'techno' ? 'order.html#parts' : 'index.html');
    }
    return;
  }
})();
