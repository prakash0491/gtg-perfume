/* ═══════════════════════════════════════════════
   GTG Perfumes — Product Component Refactor
   Modular vanilla JS with reusable components
═══════════════════════════════════════════════ */

/* ── Header Scroll Handler ───────────────────── */
const header = document.getElementById('header');
const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });

/* ── Mobile Navigation ───────────────────────── */
(function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');

  if (!hamburger || !mobileNav) return;

  hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    mobileNav.style.display = 'flex';
    requestAnimationFrame(() => mobileNav.classList.toggle('open', open));
    if (!open) {
      setTimeout(() => {
        if (!mobileNav.classList.contains('open')) mobileNav.style.display = 'none';
      }, 280);
    }
  });

  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileNav.classList.remove('open');
      setTimeout(() => (mobileNav.style.display = 'none'), 280);
    });
  });
})();

/* ── State Management ─────────────────────────── */
const ProductState = {
  subscriptionType: 'single',
  fragrance1: 'original',
  fragrance2: 'original',
  selectedPlan: 'monthly', // 'monthly' or 'onetime'

  update(key, value) {
    this[key] = value;
    this.notify();
  },

  getCartLink() {
    const type = this.subscriptionType;
    const frag = type === 'single' 
      ? this.fragrance1 
      : `${this.fragrance1}_${this.fragrance2}`;
    return `#cart?type=${type}&frag=${frag}`;
  },

  listeners: [],
  subscribe(cb) {
    this.listeners.push(cb);
    return () => this.listeners = this.listeners.filter(l => l !== cb);
  },
  notify() {
    this.listeners.forEach(cb => cb(this));
  }
};

/* ── Data: Fragrances ────────────────────────── */
const FRAGRANCES = [
  { id: 'original', name: 'Original', tag: 'Best Seller', image: 'assets/fragrance-original.png', color: 'original' },
  { id: 'lily', name: 'Lily', image: 'assets/fragrance-lily.png', color: 'lily' },
  { id: 'rose', name: 'Rose', image: 'assets/fragrance-rose.png', color: 'rose' }
];

/* ── Data: Plans ─────────────────────────────── */
const PLANS = [
  { id: 'monthly', name: 'Every 30 Days', image: 'assets/plan-every-30-days.png' },
  { id: 'onetime', name: 'One Time (Free)', image: 'assets/plan-one-time.png' }
];

/* ── Component: FragranceSelector ────────────── */
function createFragranceSelector(fragrances, groupName, selectedId, onChange) {
  return `
    <div class="fragrance-row">
      ${fragrances.map(frag => `
        <label class="frag-opt ${frag.id === selectedId ? 'selected' : ''}" data-group="${groupName}" data-frag="${frag.id}">
          <input type="radio" name="${groupName}-frag" value="${frag.id}" ${frag.id === selectedId ? 'checked' : ''} />
          ${frag.tag ? `<span class="best-seller-tag">${frag.tag}</span>` : ''}
          <div class="frag-radio-row">
            <div class="frag-radio-circle"><div class="frag-radio-dot"></div></div>
            <span class="frag-radio-name">${frag.name}</span>
          </div>
          <div class="frag-bottle-wrap">
            <div class="frag-cap"></div>
            <div class="frag-bottle-body ${frag.color}"></div>
          </div>
        </label>
      `).join('')}
    </div>
  `;
}

/* ── Component: PlanSelector ─────────────────── */
function createPlanSelector(plans, selectedId, onChange) {
  return `
    <div class="included-grid">
      ${plans.map(plan => `
        <div class="inc-card ${plan.id === selectedId ? 'selected' : ''}" data-plan="${plan.id}">
          <div class="inc-card-title">${plan.name}</div>
          <div class="inc-bottles">
            <div class="inc-bottle-wrap">
              <div class="inc-cap"></div>
              <div class="inc-bottle ${plan.id === 'monthly' ? 'lg' : 'sm'} original"></div>
            </div>
            ${plan.id === 'onetime' ? `
              <div class="inc-bottle-wrap">
                <div class="inc-cap"></div>
                <div class="inc-bottle sm lily"></div>
              </div>
              <div class="inc-bottle-wrap">
                <div class="inc-cap"></div>
                <div class="inc-bottle sm rose"></div>
              </div>
            ` : ''}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

/* ── Component: AddToCartButton ──────────────── */
function createAddToCartButton(state) {
  const btn = document.getElementById('addToCartBtn');
  if (btn) {
    btn.href = state.getCartLink();
  }
}

/* ── Component: ProductGallery ───────────────── */
(function initGallery() {
  const slides = [
    { src: 'assets/gtg-perfume-view1.png', alt: 'GTG Perfume view 1' },
    { src: 'assets/collection-img2.png', alt: 'GTG Perfume view 2' },
    { src: 'assets/double-sub.png', alt: 'GTG Perfume view 3' },
    { src: 'assets/single-sub-collapsed.png', alt: 'GTG Perfume view 4' }
  ];

  const thumbnails = [
    { src: 'assets/gtg-perfume-view1.png', alt: 'Thumb 1' },
    { src: 'assets/collection-img.png', alt: 'Thumb 2' },
    { src: 'assets/collection-img2.png', alt: 'Thumb 3' },
    { src: 'assets/double-sub.png', alt: 'Thumb 4' },
    { src: 'assets/single-sub-collapsed.png', alt: 'Thumb 5' },
    { src: 'assets/hero-bg.png', alt: 'Thumb 6' },
    { src: 'assets/stats-bg.png', alt: 'Thumb 7' },
    { src: 'assets/footer-bg.png', alt: 'Thumb 8' }
  ];

  let current = 0;
  const slideEls = document.querySelectorAll('.gallery-slide');
  const dotEls = document.querySelectorAll('.gallery-dot');
  const thumbEls = document.querySelectorAll('.gallery-thumb');

  // Populate slides
  slideEls.forEach((el, i) => {
    const img = el.querySelector('img');
    if (slides[i]) {
      img.src = slides[i].src;
      img.alt = slides[i].alt;
      img.loading = 'lazy';
    }
  });

  // Populate thumbnails
  thumbEls.forEach((el, i) => {
    const img = el.querySelector('img');
    if (thumbnails[i]) {
      img.src = thumbnails[i].src;
      img.alt = thumbnails[i].alt;
      img.loading = 'lazy';
      el._slideIndex = i < slides.length ? i : i % slides.length;
    }
  });

  function goTo(idx) {
    idx = ((idx % slides.length) + slides.length) % slides.length;
    slideEls[current]?.classList.remove('active');
    dotEls[current]?.classList.remove('active');
    thumbEls.forEach(t => t.classList.remove('active'));

    current = idx;
    slideEls[current]?.classList.add('active');
    dotEls[current]?.classList.add('active');
    thumbEls.forEach(t => {
      if (t._slideIndex === current) t.classList.add('active');
    });
  }

  document.querySelector('.gallery-arrow.prev')?.addEventListener('click', () => goTo(current - 1));
  document.querySelector('.gallery-arrow.next')?.addEventListener('click', () => goTo(current + 1));
  dotEls.forEach((d, i) => d.addEventListener('click', () => goTo(i)));
  thumbEls.forEach(t => t.addEventListener('click', () => goTo(t._slideIndex)));

  goTo(0);
})();

/* ── Component: SubscriptionSelector ──────────── */
(function initSubscriptionSelector() {
  const subscriptionList = document.querySelector('.subscription-list');

  // Handle subscription card selection
  subscriptionList?.addEventListener('click', e => {
    const card = e.target.closest('.sub-card');
    if (card && !e.target.closest('.frag-opt') && !e.target.closest('.inc-card')) {
      subscriptionList.querySelectorAll('.sub-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      ProductState.update('subscriptionType', card.dataset.type);
    }
  });

  // Handle fragrance selection
  subscriptionList?.addEventListener('click', e => {
    const fragOpt = e.target.closest('.frag-opt');
    if (fragOpt) {
      e.stopPropagation();
      const group = fragOpt.dataset.group;
      const card = fragOpt.closest('.sub-card');

      card.querySelectorAll(`.frag-opt[data-group="${group}"]`).forEach(o => o.classList.remove('selected'));
      fragOpt.classList.add('selected');

      const fragId = fragOpt.dataset.frag;
      ProductState.update(group, fragId);
    }
  });

  // Handle plan selection
  subscriptionList?.addEventListener('click', e => {
    const planCard = e.target.closest('.inc-card');
    if (planCard) {
      e.stopPropagation();
      const parent = planCard.closest('.sub-body-inner');
      parent.querySelectorAll('.inc-card').forEach(c => c.classList.remove('selected'));
      planCard.classList.add('selected');
      ProductState.update('selectedPlan', planCard.dataset.plan);
    }
  });
})();

/* ── Update Add-to-Cart on state change ──────── */
ProductState.subscribe(() => {
  createAddToCartButton(ProductState);
});
createAddToCartButton(ProductState);


/* ── Accordion ───────────────────────────────── */
document.querySelectorAll('.accordion-trigger').forEach(btn => {
  btn.addEventListener('click', () => {
    const item    = btn.closest('.accordion-item');
    const wasOpen = item.classList.contains('open');

    document.querySelectorAll('.accordion-item').forEach(i => {
      i.classList.remove('open');
      i.querySelector('.accordion-icon').textContent = '+';
    });

    if (!wasOpen) {
      item.classList.add('open');
      item.querySelector('.accordion-icon').textContent = '−';
    }
  });
});
// Init first one open
const firstAccordion = document.querySelector('.accordion-item');
if (firstAccordion) {
  firstAccordion.classList.add('open');
  firstAccordion.querySelector('.accordion-icon').textContent = '−';
}

/* ── Counter animation ───────────────────────── */
(function () {
  let fired = false;

  function runCounters() {
    if (fired) return;
    const section = document.querySelector('.stats-section');
    if (!section) return;
    const rect = section.getBoundingClientRect();
    if (rect.top < window.innerHeight - 60) {
      fired = true;
      document.querySelectorAll('.stat-number[data-target]').forEach(el => {
        const target  = parseFloat(el.dataset.target);
        const suffix  = el.dataset.suffix || '';
        const dur     = 1600; // ms
        const fps     = 60;
        const steps   = Math.round(dur / (1000 / fps));
        const isFloat = String(target).includes('.');
        let step = 0;

        const tick = setInterval(() => {
          step++;
          const progress = step / steps;
          // Ease-out
          const eased = 1 - Math.pow(1 - progress, 3);
          const val = target * eased;
          el.textContent = (isFloat ? val.toFixed(1) : Math.floor(val)) + suffix;
          if (step >= steps) {
            el.textContent = (isFloat ? target.toFixed(1) : target) + suffix;
            clearInterval(tick);
          }
        }, 1000 / fps);
      });
    }
  }

  window.addEventListener('scroll', runCounters, { passive: true });
  runCounters(); // check on load
})();

/* ── Scroll animations (IntersectionObserver) ── */
(function () {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.anim').forEach(el => el.classList.add('visible'));
    return;
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.anim').forEach(el => io.observe(el));
})();
