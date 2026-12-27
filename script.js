const WHATSAPP_NUMBER = '+260571158804';
const PHONE_NUMBER = '+260571158804';
const CART_STORAGE_KEY = 'sunriseHavenCart';
const hasCartDrawer = Boolean(document.getElementById('cartDrawer'));
const IS_DINING_PAGE =
  window.location.pathname.toLowerCase().includes('dining') || hasCartDrawer;

const CART_ICON_SVG = `
  <svg class="cart-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M2.5 4H5.2L7.7 14.5H18.2L20.8 7H5.9" />
    <circle cx="9.2" cy="19" r="1.5" />
    <circle cx="17.2" cy="19" r="1.5" />
  </svg>
`;

// 1. Dynamic copyright year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// 2. Thin top scroll progress bar + sticky frosted header state
const header = document.querySelector('.site-header');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let progressBar = null;

if (!prefersReducedMotion) {
  progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progressBar);
}

let scrollTicking = false;
const updateScrollUI = () => {
  const scrollY = window.scrollY || window.pageYOffset;
  if (header) header.classList.toggle('scrolled', scrollY > 12);

  if (progressBar) {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;
    progressBar.style.transform = `scaleX(${progress})`;
  }
  scrollTicking = false;
};

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    window.requestAnimationFrame(updateScrollUI);
    scrollTicking = true;
  }
}, { passive: true });
updateScrollUI();

// 3. Mobile navigation drawer + backdrop
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
let closeMobileMenu = () => {};

if (menuToggle && navLinks) {
  if (!navLinks.querySelector('.nav-mobile-cta')) {
    const ctaItem = document.createElement('li');
    ctaItem.className = 'nav-mobile-cta';

    if (IS_DINING_PAGE && hasCartDrawer) {
      const cartBtn = document.createElement('button');
      cartBtn.type = 'button';
      cartBtn.className = 'btn btn-primary cart-trigger';
      cartBtn.setAttribute('data-open-cart', '');
      cartBtn.setAttribute('aria-controls', 'cartDrawer');
      cartBtn.setAttribute('aria-expanded', 'false');
      cartBtn.setAttribute('aria-label', 'Open cart');
      cartBtn.innerHTML = `${CART_ICON_SVG}<span class="cart-badge cart-count">0</span>`;
      ctaItem.appendChild(cartBtn);
    } else {
      const ctaLink = document.createElement('a');
      ctaLink.className = 'btn btn-primary';
      ctaLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello Sunrise Haven Lodges, I would like to make a booking.')}`;
      ctaLink.target = '_blank';
      ctaLink.rel = 'noopener';
      ctaLink.textContent = 'Book on WhatsApp';
      ctaItem.appendChild(ctaLink);
    }

    navLinks.appendChild(ctaItem);
  }

  const backdrop = document.createElement('div');
  backdrop.className = 'nav-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  document.body.appendChild(backdrop);

  const setMenuState = (open) => {
    navLinks.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.textContent = open ? 'Close' : 'Menu';
  };

  closeMobileMenu = () => {
    if (navLinks.classList.contains('open')) setMenuState(false);
  };

  menuToggle.addEventListener('click', () => setMenuState(!navLinks.classList.contains('open')));
  backdrop.addEventListener('click', closeMobileMenu);
  navLinks.querySelectorAll('a, button').forEach((el) => el.addEventListener('click', closeMobileMenu));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileMenu();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) closeMobileMenu();
  });
}

// 4. Sticky mobile quick-action bar (<= 768px)
if (!document.querySelector('.mobile-action-bar')) {
  const actionBar = document.createElement('div');
  actionBar.className = 'mobile-action-bar';
  actionBar.setAttribute('aria-label', 'Quick actions');

  const callBtn = document.createElement('a');
  callBtn.className = 'btn btn-outline';
  callBtn.href = `tel:${PHONE_NUMBER}`;
  callBtn.textContent = IS_DINING_PAGE ? 'Call Order' : 'Call Lodge';

  if (IS_DINING_PAGE && hasCartDrawer) {
    const cartBarBtn = document.createElement('button');
    cartBarBtn.type = 'button';
    cartBarBtn.className = 'btn btn-primary cart-trigger';
    cartBarBtn.setAttribute('data-open-cart', '');
    cartBarBtn.setAttribute('aria-controls', 'cartDrawer');
    cartBarBtn.setAttribute('aria-expanded', 'false');
    cartBarBtn.setAttribute('aria-label', 'Open cart');
    cartBarBtn.innerHTML = `${CART_ICON_SVG}<span class="cart-badge cart-count">0</span>`;
    actionBar.append(callBtn, cartBarBtn);
  } else {
    const waBtn = document.createElement('a');
    waBtn.className = 'btn btn-primary';
    waBtn.target = '_blank';
    waBtn.rel = 'noopener';
    waBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello Sunrise Haven Lodges, I would like to check availability.')}`;
    waBtn.textContent = 'Book WhatsApp';
    actionBar.append(callBtn, waBtn);
  }

  document.body.appendChild(actionBar);
  document.body.classList.add('has-mobile-bar');

  const isField = (el) => el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
  document.addEventListener('focusin', (e) => {
    if (isField(e.target)) document.body.classList.add('keyboard-open');
  });
  document.addEventListener('focusout', () => {
    window.setTimeout(() => {
      if (!isField(document.activeElement)) document.body.classList.remove('keyboard-open');
    }, 100);
  });
}

// 5. Graceful placeholder handler for static empty image slots
document.querySelectorAll('.img-frame img').forEach((img) => {
  const markEmpty = () => {
    img.style.display = 'none';
    img.parentElement.classList.add('img-empty');
  };
  if (img.complete && img.naturalWidth === 0) markEmpty();
  else img.addEventListener('error', markEmpty, { once: true });
});

// 6. Minimal scroll-reveal animations (map-card excluded so mobile iframe never clips)
const initScrollReveals = () => {
  if (prefersReducedMotion || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js-reveal');

  const selectors = [
    '.section-header-row',
    'section:not(.hero):not(.page-hero) > .container > .section-header',
    '.card',
    '.feature-panel',
    '.callout-bar',
    '.mosaic-tile',
    '.info-strip .strip-item',
    '.gallery-card',
    '.contact-grid > div:first-child',
    '.contact-form',
    '.order-summary-card',
    '.filter-bar',
  ];

  const targets = [];
  document.querySelectorAll(selectors.join(',')).forEach((el) => {
    if (el.closest('.hero, .page-hero, .lightbox, .cart-drawer, .reveal')) return;
    el.classList.add('reveal');
    targets.push(el);
  });

  targets.forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    const siblings = Array.from(parent.children).filter((child) => child.classList.contains('reveal'));
    if (siblings.length > 1) {
      el.style.transitionDelay = `${(siblings.indexOf(el) % 3) * 65}ms`;
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-visible');
        observer.unobserve(el);
        window.setTimeout(() => { el.style.transitionDelay = ''; }, 700);
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
};
initScrollReveals();

// 7. Category filters — re-queries items on every click so dynamic Supabase cards work
document.querySelectorAll('[data-filter-group]').forEach((group) => {
  const targetId = group.dataset.filterGroup;
  const targetGrid = document.getElementById(targetId);
  if (!targetGrid) return;

  const buttons = group.querySelectorAll('.filter-btn');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      if (window.innerWidth <= 768) {
        btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }

      const filter = btn.dataset.filter;
      targetGrid.querySelectorAll('[data-category]').forEach((item) => {
        const match = filter === 'all' || item.dataset.category === filter;
        item.style.display = match ? '' : 'none';
        if (match && item.classList.contains('reveal')) {
          item.classList.add('is-visible');
          item.style.transitionDelay = '';
        }
      });
    });
  });
});

// 8. Gallery Lightbox with touch swipe support (gallery.html)
const lightbox = document.getElementById('lightbox');
if (lightbox) {
  const galleryCards = Array.from(document.querySelectorAll('#galleryGrid .gallery-card'));
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxStage = lightbox.querySelector('.lightbox-stage');
  const lightboxPlaceholder = document.getElementById('lightboxPlaceholder');
  const lightboxPath = document.getElementById('lightboxPath');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxTag = document.getElementById('lightboxTag');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');

  let currentIndex = 0;
  const getVisibleCards = () => galleryCards.filter((card) => card.style.display !== 'none');

  const showLightbox = (card) => {
    const img = card.querySelector('img');
    const frame = card.querySelector('.img-frame');
    const isLoaded = img && img.style.display !== 'none' && img.naturalWidth > 0;

    lightboxTag.textContent = card.dataset.tag || 'Gallery';
    lightboxCaption.textContent = card.dataset.caption || '';

    if (isLoaded) {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxImg.hidden = false;
      lightboxPlaceholder.hidden = true;
    } else {
      lightboxImg.hidden = true;
      lightboxPath.textContent = frame ? frame.dataset.path : 'images/';
      lightboxPlaceholder.hidden = false;
    }

    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  const stepLightbox = (direction) => {
    const visible = getVisibleCards();
    if (!visible.length) return;
    currentIndex = (currentIndex + direction + visible.length) % visible.length;
    showLightbox(visible[currentIndex]);
  };

  galleryCards.forEach((card) => {
    const open = () => {
      const visible = getVisibleCards();
      currentIndex = visible.indexOf(card);
      if (currentIndex !== -1) showLightbox(card);
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', () => stepLightbox(-1));
  nextBtn.addEventListener('click', () => stepLightbox(1));
  lightbox.addEventListener('click', (e) => {
    if (e.target.dataset.close === 'true') closeLightbox();
  });

  if (lightboxStage) {
    let startX = 0;
    let startY = 0;
    lightboxStage.addEventListener('touchstart', (e) => {
      startX = e.changedTouches[0].clientX;
      startY = e.changedTouches[0].clientY;
    }, { passive: true });
    lightboxStage.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) stepLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });
}

// 9. Home Booking Form -> WhatsApp (index.html)
const bookingForm = document.getElementById('bookingForm');
if (bookingForm) {
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('guestName').value.trim();
    const type = document.getElementById('inquiryType').value;
    const details = document.getElementById('message').value.trim();
    const text = encodeURIComponent(
      `Hello Sunrise Haven Lodges,\n\nName: ${name}\nEnquiry: ${type}\nDetails: ${details}`
    );
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank', 'noopener');
  });
}

// 10. Dining Side Cart Drawer (works with dynamic Supabase menu items)
const cartDrawer = document.getElementById('cartDrawer');
if (cartDrawer) {
  const cartBackdrop = document.getElementById('cartBackdrop');
  const cartCloseBtn = document.getElementById('cartClose');
  const cartItemsList = document.getElementById('cartItems');
  const cartEmptyState = document.getElementById('cartEmptyState');
  const cartClearWrap = document.getElementById('cartClearWrap');
  const cartClearBtn = document.getElementById('cartClearBtn');
  const cartDetails = document.getElementById('cartDetails');
  const cartSubmitBtn = document.getElementById('cartSubmitBtn');
  const cartFeedback = document.getElementById('cartFeedback');
  const cartForm = document.getElementById('cartCheckoutForm');
  const cartService = document.getElementById('cartService');
  const cartLocationGroup = document.getElementById('cartLocationGroup');
  const cartToast = document.getElementById('cartToast');
  const cartToastText = document.getElementById('cartToastText');

  const formatZMW = (amount) => {
    const num = Number(amount) || 0;
    const formatted = Number.isInteger(num)
      ? num.toLocaleString('en-US')
      : num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `ZMW ${formatted}`;
  };

  const loadCart = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
      if (!Array.isArray(saved)) return [];
      return saved.filter((item) => item && item.id && item.name && item.qty > 0);
    } catch {
      return [];
    }
  };

  const saveCart = () => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors in private browsing
    }
  };

  let cart = loadCart();
  let lastTrigger = null;
  let toastTimer = null;

  const getTotals = () =>
    cart.reduce(
      (acc, item) => {
        acc.count += item.qty;
        acc.total += item.price * item.qty;
        return acc;
      },
      { count: 0, total: 0 }
    );

  const toggleLocationField = () => {
    cartLocationGroup.style.display = cartService.value === 'Delivery' ? '' : 'none';
  };
  cartService.addEventListener('change', toggleLocationField);
  toggleLocationField();

  const hideToast = () => {
    if (!cartToast) return;
    cartToast.hidden = true;
    window.clearTimeout(toastTimer);
  };

  const showToast = (message) => {
    if (!cartToast || !cartToastText) return;
    cartToastText.textContent = message;
    cartToast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { cartToast.hidden = true; }, 2600);
  };

  const bumpCartTriggers = () => {
    if (prefersReducedMotion) return;
    document.querySelectorAll('[data-open-cart]').forEach((btn) => {
      btn.classList.remove('cart-bump');
      void btn.offsetWidth;
      btn.classList.add('cart-bump');
    });
  };

  const syncAddButtons = () => {
    document.querySelectorAll('.add-order-btn').forEach((btn) => {
      const existing = cart.find((item) => item.id === btn.dataset.id);
      btn.textContent = existing ? `Add to Order (${existing.qty})` : 'Add to Order';
    });
  };

  const renderCart = () => {
    const { count, total } = getTotals();

    document.querySelectorAll('.cart-count').forEach((el) => { el.textContent = String(count); });
    document.querySelectorAll('.cart-total-display').forEach((el) => { el.textContent = formatZMW(total); });

    const isEmpty = cart.length === 0;
    cartEmptyState.hidden = !isEmpty;
    cartClearWrap.hidden = isEmpty;
    cartDetails.hidden = isEmpty;
    cartSubmitBtn.disabled = isEmpty;
    if (!isEmpty && cartFeedback) cartFeedback.hidden = true;

    cartItemsList.innerHTML = '';
    cart.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'cart-item';

      const top = document.createElement('div');
      top.className = 'cart-item-top';

      const info = document.createElement('div');
      const nameEl = document.createElement('span');
      nameEl.className = 'cart-item-name';
      nameEl.textContent = item.name;
      const unitEl = document.createElement('span');
      unitEl.className = 'cart-item-unit';
      unitEl.textContent = `${formatZMW(item.price)} each`;
      info.append(nameEl, unitEl);

      const lineTotal = document.createElement('strong');
      lineTotal.className = 'cart-item-line-total';
      lineTotal.textContent = formatZMW(item.price * item.qty);
      top.append(info, lineTotal);

      const controls = document.createElement('div');
      controls.className = 'cart-item-controls';

      const stepper = document.createElement('div');
      stepper.className = 'qty-stepper';

      const decBtn = document.createElement('button');
      decBtn.type = 'button';
      decBtn.className = 'qty-btn';
      decBtn.dataset.action = 'dec';
      decBtn.dataset.id = item.id;
      decBtn.setAttribute('aria-label', `Decrease quantity of ${item.name}`);
      decBtn.textContent = '−';

      const qtyVal = document.createElement('span');
      qtyVal.className = 'qty-value';
      qtyVal.textContent = String(item.qty);

      const incBtn = document.createElement('button');
      incBtn.type = 'button';
      incBtn.className = 'qty-btn';
      incBtn.dataset.action = 'inc';
      incBtn.dataset.id = item.id;
      incBtn.setAttribute('aria-label', `Increase quantity of ${item.name}`);
      incBtn.textContent = '+';

      stepper.append(decBtn, qtyVal, incBtn);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'cart-link-btn';
      removeBtn.dataset.action = 'remove';
      removeBtn.dataset.id = item.id;
      removeBtn.setAttribute('aria-label', `Remove ${item.name}`);
      removeBtn.textContent = 'Remove';

      controls.append(stepper, removeBtn);
      li.append(top, controls);
      cartItemsList.appendChild(li);
    });

    syncAddButtons();
  };

  const setCartOpen = (open, trigger = null) => {
    if (open) {
      closeMobileMenu();
      lastTrigger = trigger || document.activeElement;
      hideToast();
    }

    cartDrawer.classList.toggle('open', open);
    cartBackdrop.classList.toggle('open', open);
    cartDrawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('cart-open', open);

    document.querySelectorAll('[data-open-cart]').forEach((btn) => {
      if (btn.hasAttribute('aria-expanded')) btn.setAttribute('aria-expanded', String(open));
    });

    if (open) {
      window.setTimeout(() => cartCloseBtn.focus(), 60);
    } else if (lastTrigger && typeof lastTrigger.focus === 'function' && lastTrigger.offsetParent !== null) {
      lastTrigger.focus();
      lastTrigger = null;
    } else {
      lastTrigger = null;
    }
  };

  // Event delegation so dynamically loaded Supabase cards work immediately
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.add-order-btn');
    if (!btn) return;

    const id = btn.dataset.id;
    const name = btn.dataset.item;
    const price = Number(btn.dataset.price) || 0;

    const existing = cart.find((item) => item.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ id, name, price, qty: 1 });

    saveCart();
    renderCart();
    bumpCartTriggers();
    showToast(`Added "${name}"`);
  });

  // Sync cart prices/titles & remove sold-out dishes whenever live menu finishes loading
  window.addEventListener('menuLoaded', (e) => {
    const liveItems = Array.isArray(e.detail) ? e.detail : [];
    const byId = new Map(liveItems.map((item) => [item.id, item]));
    const beforeCount = cart.length;

    cart = cart
      .filter((item) => byId.has(item.id))
      .map((item) => {
        const live = byId.get(item.id);
        return {
          ...item,
          name: live.title,
          price: Number(live.price) || 0,
        };
      });

    saveCart();
    renderCart();

    if (beforeCount > 0 && cart.length < beforeCount) {
      showToast('Some unavailable items were removed from your cart.');
    }
  });

  cartItemsList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const index = cart.findIndex((item) => item.id === btn.dataset.id);
    if (index === -1) return;

    if (btn.dataset.action === 'inc') cart[index].qty += 1;
    else if (btn.dataset.action === 'dec') {
      cart[index].qty -= 1;
      if (cart[index].qty <= 0) cart.splice(index, 1);
    } else if (btn.dataset.action === 'remove') {
      cart.splice(index, 1);
    }

    saveCart();
    renderCart();
  });

  cartClearBtn.addEventListener('click', () => {
    cart = [];
    saveCart();
    renderCart();
  });

  document.querySelectorAll('[data-open-cart]').forEach((btn) => {
    btn.addEventListener('click', () => setCartOpen(true, btn));
  });

  cartCloseBtn.addEventListener('click', () => setCartOpen(false));
  cartBackdrop.addEventListener('click', () => setCartOpen(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cartDrawer.classList.contains('open')) setCartOpen(false);
  });

  cartForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!cart.length) {
      cartFeedback.textContent = 'Add at least one dish before sending your order.';
      cartFeedback.hidden = false;
      return;
    }

    const name = document.getElementById('cartName').value.trim();
    const phone = document.getElementById('cartPhone').value.trim();
    const service = cartService.value;
    const location = document.getElementById('cartLocation').value.trim();
    const notes = document.getElementById('cartNotes').value.trim();
    const { count, total } = getTotals();

    const lines = cart.map(
      (item) => `- ${item.qty}x ${item.name} (${formatZMW(item.price * item.qty)})`
    );
    const extraLines = [];
    if (service === 'Delivery' && location) extraLines.push(`Location: ${location}`);
    if (notes) extraLines.push(`Notes: ${notes}`);
    const feeLine = service === 'Delivery' ? '\n(Delivery fee to be confirmed.)' : '';

    const text = encodeURIComponent(
      `Hello Sunrise Haven Lodges,\n\nI would like to place a food order:\n${lines.join('\n')}\n\nItems: ${count}\nEstimated Total: ${formatZMW(total)}${feeLine}\n\nName: ${name}\nPhone: ${phone}\nService: ${service}${extraLines.length ? `\n${extraLines.join('\n')}` : ''}`
    );

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank', 'noopener');
  });

  renderCart();
}
// 11. Footer social media icons (index.html, dining.html, gallery.html)
const SOCIAL_LINKS = {
  facebook: 'https://web.facebook.com/p/Sunrise-Haven-Lodges-100083175408634/?_rdc=1&_rdr#', 
  instagram: 'https://www.instagram.com/explore/locations/106503775332842/sunrise-haven-lodges/',
  whatsapp: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hello Sunrise Haven Lodges, I would like to get in touch.'
  )}`,
  email: 'mailto:sunrisehavenlodges@gmail.com',
};

const footerInner = document.querySelector('.site-footer .footer-inner');
if (footerInner && !footerInner.querySelector('.footer-socials')) {
  const SOCIAL_ITEMS = [
    {
      name: 'Facebook',
      label: 'Sunrise Haven Lodges on Facebook',
      href: SOCIAL_LINKS.facebook,
      external: true,
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
      </svg>`,
    },
    {
      name: 'Instagram',
      label: 'Sunrise Haven Lodges on Instagram',
      href: SOCIAL_LINKS.instagram,
      external: true,
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>`,
    },
    {
      name: 'WhatsApp',
      label: 'Chat with Sunrise Haven Lodges on WhatsApp',
      href: SOCIAL_LINKS.whatsapp,
      external: true,
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.82 14.07c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.93-4.38-.14-.2-1.17-1.56-1.17-2.98 0-1.42.74-2.12 1.01-2.41.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.75 1.24 1.61 2 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
      </svg>`,
    },
    {
      name: 'Email',
      label: 'Email Sunrise Haven Lodges',
      href: SOCIAL_LINKS.email,
      external: false,
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-10 6L2 7" />
      </svg>`,
    },
  ];

  const socials = document.createElement('div');
  socials.className = 'footer-socials';
  socials.setAttribute('aria-label', 'Social media and contact links');

  SOCIAL_ITEMS.forEach((item) => {
    const link = document.createElement('a');
    link.className = 'footer-social-link';
    link.href = item.href;
    link.title = item.name;
    link.setAttribute('aria-label', item.label);

    if (item.external) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }

    link.innerHTML = item.icon;
    socials.appendChild(link);
  });

  footerInner.appendChild(socials);
}
