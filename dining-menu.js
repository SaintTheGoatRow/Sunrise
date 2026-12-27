(() => {
  const menuGrid = document.getElementById('menuGrid');
  const menuStatus = document.getElementById('menuStatus');
  if (!menuGrid || !menuStatus) return;

  const isSafeUrl = (url) =>
    typeof url === 'string' && /^(https?:\/\/|images\/)/i.test(url.trim());

  const formatZMW = (amount) => {
    const num = Number(amount) || 0;
    return `ZMW ${
      Number.isInteger(num)
        ? num.toLocaleString('en-US')
        : num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    }`;
  };

  const setStatus = (message, isError = false) => {
    menuStatus.textContent = message;
    menuStatus.classList.toggle('menu-status-error', isError);
    menuStatus.hidden = !message;
  };

  const applyActiveFilter = () => {
    const activeBtn = document.querySelector('[data-filter-group="menuGrid"] .filter-btn.active');
    const filter = activeBtn ? activeBtn.dataset.filter : 'all';
    menuGrid.querySelectorAll('[data-category]').forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.style.display = match ? '' : 'none';
    });
  };

  const buildDishCard = (dish) => {
    const article = document.createElement('article');
    article.className = 'card card-media';
    article.dataset.category = dish.category;

    const frame = document.createElement('div');
    frame.className = 'img-frame ratio-16-10';
    frame.dataset.label = dish.title;
    frame.dataset.path = 'Photo coming soon';

    if (dish.image_url && isSafeUrl(dish.image_url)) {
      const img = document.createElement('img');
      img.src = dish.image_url;
      img.alt = dish.title;
      img.loading = 'lazy';
      img.addEventListener(
        'error',
        () => {
          img.style.display = 'none';
          frame.classList.add('img-empty');
        },
        { once: true }
      );
      frame.appendChild(img);
    } else {
      frame.classList.add('img-empty');
    }

    const body = document.createElement('div');
    body.className = 'card-body';

    const titleRow = document.createElement('div');
    titleRow.className = 'menu-title-row';

    const h3 = document.createElement('h3');
    h3.textContent = dish.title;

    const price = document.createElement('span');
    price.className = 'menu-price';
    price.textContent = formatZMW(dish.price);

    titleRow.append(h3, price);

    const desc = document.createElement('p');
    desc.textContent = dish.description;

    const footer = document.createElement('div');
    footer.className = 'card-footer';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-outline btn-full add-order-btn';
    btn.dataset.id = dish.id;
    btn.dataset.item = dish.title;
    btn.dataset.price = String(dish.price);
    btn.textContent = 'Add to Order';

    footer.appendChild(btn);
    body.append(titleRow, desc, footer);
    article.append(frame, body);
    return article;
  };

  const loadMenu = async () => {
    if (!window.db) {
      setStatus('Live menu is not connected yet. Add your Supabase URL and key in supabase-config.js.', true);
      return;
    }

    setStatus('Loading menu...');
    const { data, error } = await window.db
      .from('menu_items')
      .select('id, title, description, price, category, image_url, available')
      .eq('available', true)
      .order('created_at', { ascending: false });

    if (error) {
      setStatus('Could not load the menu right now. Please refresh or call us to order.', true);
      return;
    }

    const items = data || [];
    menuGrid.innerHTML = '';

    if (!items.length) {
      setStatus('No dishes are currently listed. Please call or WhatsApp our kitchen for today’s specials.');
      window.dispatchEvent(new CustomEvent('menuLoaded', { detail: [] }));
      return;
    }

    setStatus('');
    const fragment = document.createDocumentFragment();
    items.forEach((dish) => fragment.appendChild(buildDishCard(dish)));
    menuGrid.appendChild(fragment);

    applyActiveFilter();
    window.dispatchEvent(new CustomEvent('menuLoaded', { detail: items }));
  };

  loadMenu();
})();
