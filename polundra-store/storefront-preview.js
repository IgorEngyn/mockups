(() => {
  const uk = document.documentElement.lang === 'uk';
  const msg = (ua,ru) => uk ? ua : ru;
  const catalog = document.querySelector('.preview-catalog');
  catalog?.addEventListener('toggle', () => {
    if (catalog.open) catalog.querySelector('.preview-catalog-panel')?.scrollTo(0, 0);
  });
  document.addEventListener('click', event => {
    if (catalog?.open && !catalog.contains(event.target)) catalog.open = false;
  });
  document.addEventListener('keydown', event => {
    if (catalog?.open && event.key === 'Escape') {
      catalog.open = false;
      catalog.querySelector('summary').focus();
    }
  });
  const dialog = document.createElement('dialog');
  dialog.className = 'preview-dialog';
  dialog.setAttribute('aria-labelledby','preview-dialog-title');
  const element = (tag,text,klass) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (klass) node.className = klass;
    return node;
  };
  // The storefront design remains legible if a production image is not served to this preview.
  for (const img of document.querySelectorAll('.preview-native-header .logo img, .preview-footer-brand img')) {
    const fallback = () => {
      if (!img.isConnected) return;
      if (img.alt.includes('Visa')) {
        const logos = element('span',null,'preview-payment-marks');
        logos.append(element('b','VISA','preview-visa'),element('span',null,'preview-mastercard'));
        logos.setAttribute('role','img');
        logos.setAttribute('aria-label','Visa / Mastercard');
        img.replaceWith(logos);
      } else {
        img.replaceWith(element('span','POLUNDRA','preview-wordmark'));
      }
    };
    img.addEventListener('error',fallback,{once:true});
    if (img.complete && !img.naturalWidth) fallback();
  }
  let trigger;
  dialog.addEventListener('close', () => trigger?.focus());
  document.body.append(dialog);
  const open = (source,title) => {
    trigger = source;
    const heading = element('div', title,'preview-dialog-title');
    heading.id = 'preview-dialog-title';
    const close = element('button','×','preview-dialog-close');
    close.type = 'button';
    close.setAttribute('aria-label',msg('Закрити','Закрыть'));
    close.addEventListener('click', () => dialog.close());
    dialog.replaceChildren(heading,close);
  };
  const demo = msg('Демонстрація. Дані не передаються, замовлення не створюється.','Демонстрация. Данные не отправляются, заказ не создаётся.');
  document.addEventListener('click', event => {
    const fast = event.target.closest('.preview-fast');
    if (fast) {
      const card = fast.closest('.card');
      const buy = card.querySelector('.preview-buy');
      open(fast,msg('Купити в один клік','Купить в один клик'));
      const name = element('div',card.querySelector('figcaption').textContent);
      const price = element('p',card.querySelector('.price').textContent);
      const sizeLabel = element('label',msg('Розмір EU','Размер EU'));
      const size = element('select');
      const placeholder = new Option(msg('Оберіть розмір','Выберите размер'),'');
      size.add(placeholder);
      for (const value of (card.dataset.size || '').split('|')) {
        if (/^\d+(?:\.\d+)?$/.test(value)) size.add(new Option(value,value));
      }
      sizeLabel.append(size);
      const phoneLabel = element('label',msg('Номер телефону','Номер телефона'));
      const phone = element('input');
      phone.type = 'tel';
      phone.placeholder = '+380 (__) ___ __ __';
      phone.readOnly = true;
      phoneLabel.append(phone);
      const submit = element('button',msg('Показати підтвердження','Показать подтверждение'),'preview-fast-confirm');
      submit.type = 'button';
      const status = element('p');
      status.setAttribute('role','status');
      submit.addEventListener('click', () => {
        if (!size.value) {
          status.textContent = msg('Спочатку оберіть розмір.','Сначала выберите размер.');
          size.focus();
          return;
        }
        status.textContent = msg('Демо: розмір ', 'Демо: размер ') + size.value + '. ' + demo;
      });
      const link = element('a',msg('Відкрити товар у магазині','Открыть товар в магазине'),'preview-live-link');
      link.href = buy.href;
      dialog.append(name,price,sizeLabel,phoneLabel,element('p',demo),submit,status,link);
      dialog.showModal();
      return;
    }
    const search = event.target.closest('.preview-find');
    if (search) {
      const input = document.getElementById('query');
      input?.focus();
      input?.scrollIntoView({block:'center'});
      return;
    }
    const cart = event.target.closest('.preview-cart');
    const helper = event.target.closest('[data-footer-action]');
    if (cart || helper) {
      const label = cart ? msg('Кошик','Корзина') : helper.textContent;
      open(cart || helper,label);
      dialog.append(element('p',cart ? msg('У демонстраційному кошику немає товарів.','В демонстрационной корзине нет товаров.') : demo));
      const link = element('a',msg('Відкрити магазин','Открыть магазин'),'preview-live-link');
      link.href = 'https://polundra-store.com/';
      dialog.append(link);
      dialog.showModal();
    }
  });
})();
