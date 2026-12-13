/* ==========================================================================
   قصر المندي (Qasr El Mandi) - Interactive Application Logic
   Pure Vanilla JS + localStorage Persistence
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'qasr_el_mandi_state_v1';
  const DELIVERY_FEE = 35;
  const MIN_GRAMS = 125;
  const GRAM_STEP = 25;

  const PRESET_WEIGHTS = [
    { grams: 125, label: '1/8 كيلو (125 جم) - ثُمن' },
    { grams: 250, label: '1/4 كيلو (250 جم)' },
    { grams: 500, label: '1/2 كيلو (500 جم)' },
    { grams: 1000, label: '1 كيلو (1000 جم)' }
  ];

  const CATEGORY_NAMES = {
    all: 'كل الأصناف',
    mandi: 'المندي الأصيل',
    grills: 'المشويات والكفتة',
    chops: 'الريش والطرب',
    chicken: 'الفراخ المشوية'
  };

  const MENU_DISHES = [
    {
      id: 'lamb-mandi',
      name: 'مندي لحم ضاني بلدي',
      category: 'mandi',
      pricePerKg: 880,
      image: 'images/dishes/lamb-mandi.jpg',
      badge: 'الأكثر طلباً',
      description: 'لحم ضاني بلدي مطهو ببطء في حفرة المندي بالهيل والزعفران، يقدم ساخناً مع دخان الفحم.'
    },
    {
      id: 'mixed-grill',
      name: 'مشكل كباب وكفتة مشوية',
      category: 'grills',
      pricePerKg: 820,
      image: 'images/dishes/mixed-grill.jpg',
      badge: 'شواء فحم بلدي',
      description: 'توليفة متوازنة من الكباب الضاني والكفتة المشوية المتبلة على الطريقة المصرية الأصيلة.'
    },
    {
      id: 'tarb-chops',
      name: 'طرب وريش ضاني على الفحم',
      category: 'chops',
      pricePerKg: 960,
      image: 'images/dishes/tarb-chops.jpg',
      badge: 'توصية الشيف',
      description: 'ريش ضاني فاخرة مع أصابع الطرب الملفوفة بعناية لتذوب بطعم الشواء الأصيل.'
    },
    {
      id: 'grilled-chicken',
      name: 'فراخ مشوية على الفحم',
      category: 'chicken',
      pricePerKg: 340,
      image: 'images/dishes/grilled-chicken.jpg',
      badge: 'متبلة 24 ساعة',
      description: 'دجاج طازج متبل بالليمون والبهارات الشامية والمصرية، مشوي على جمر الفحم الهادئ.'
    },
    {
      id: 'kofta-hati',
      name: 'كفتة حاتي بلدي صافي',
      category: 'grills',
      pricePerKg: 760,
      image: 'images/dishes/mixed-grill.jpg',
      badge: 'مفرومة يومياً',
      description: 'لحم كندوز وضاني بلدي مفروم مع البصل والبقدونس ومشوي على أسياخ الحاتي التقليدية.'
    },
    {
      id: 'mandi-shank',
      name: 'موزة ضاني مندي بالزعفران',
      category: 'mandi',
      pricePerKg: 940,
      image: 'images/dishes/lamb-mandi.jpg',
      badge: 'طراوة ملكية',
      description: 'موزة ضاني كاملة مدفونة على نار هادئة حتى تنفصل عن العظم بنكهة المندي المدخن.'
    }
  ];

  const OFFERS_MAP = {
    'offer-family': {
      id: 'offer-family',
      name: 'وليمة قصر المندي العائلية',
      price: 1990,
      gramsLabel: '2 كيلو لحوم + 2 أرز مندي',
      image: 'images/dishes/lamb-mandi.jpg'
    },
    'offer-quartet': {
      id: 'offer-quartet',
      name: 'تشكيلة الأربعة ثُمن الملكية',
      price: 640,
      gramsLabel: '500 جم (4 × 125 جم ثُمن)',
      image: 'images/dishes/tarb-chops.jpg'
    },
    'offer-duo': {
      id: 'offer-duo',
      name: 'بوكس الفحم والمندي الثنائي',
      price: 520,
      gramsLabel: '750 جم مشكل + أرز مندي',
      image: 'images/dishes/grilled-chicken.jpg'
    }
  };

  const TRACKER_STAGES = [
    {
      step: 1,
      title: 'تم تأكيد الطلب',
      subtitle: 'استلم المطبخ طلبك بالميزان الدقيق',
      eta: 'الوصول المتوقع: 28 دقيقة',
      icon: 'check-circle-2',
      progress: 0.08
    },
    {
      step: 2,
      title: 'في الشواية والفرن',
      subtitle: 'اللحم على جمر الفحم وحفرة المندي',
      eta: 'الوصول المتوقع: 25 دقيقة',
      icon: 'flame',
      progress: 0.28
    },
    {
      step: 3,
      title: 'التغليف الحراري',
      subtitle: 'حفظ السخونة في عبوات القصر الحرارية',
      eta: 'الوصول المتوقع: 16 دقيقة',
      icon: 'package-check',
      progress: 0.54
    },
    {
      step: 4,
      title: 'جاري التوصيل مع المندوب',
      subtitle: 'المندوب في طريقه إليك الآن',
      eta: 'الوصول المتوقع: 8 دقائق',
      icon: 'bike',
      progress: 0.80
    },
    {
      step: 5,
      title: 'وصل بالهنا والشفا',
      subtitle: 'نتمنى لك وجبة شهية من قصر المندي',
      eta: 'تم التسليم بنجاح ✓',
      icon: 'utensils-crossed',
      progress: 1.0
    }
  ];

  // -------------------- State Management --------------------
  function createDefaultState() {
    return {
      activeCategory: 'all',
      selectedGramsByDish: Object.fromEntries(MENU_DISHES.map((d) => [d.id, 125])),
      cart: [],
      accounts: [
        {
          name: 'أحمد محمود',
          phone: '1001234567',
          email: 'ahmed@qasrelmandi.eg',
          password: '1234',
          addresses: [
            {
              id: 'addr-demo-1',
              label: 'المنزل',
              governorate: 'القاهرة',
              area: 'مدينة نصر - الحي السابع',
              street: '15 شارع مكرم عبيد',
              floor: '4',
              apt: '12',
              landmark: 'أمام الحديقة الدولية'
            },
            {
              id: 'addr-demo-2',
              label: 'العمل',
              governorate: 'الجيزة',
              area: 'المهندسين',
              street: '28 شارع جامعة الدول العربية',
              floor: '6',
              apt: '602',
              landmark: 'بجوار ميدان مصطفى محمود'
            }
          ]
        }
      ],
      currentUserPhone: null,
      selectedAddressId: null,
      tracker: {
        stage: 2,
        orderId: '#QM-2048',
        destinationLabel: 'مدينة نصر - القاهرة',
        isDemo: true
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        ...base,
        ...parsed,
        selectedGramsByDish: { ...base.selectedGramsByDish, ...(parsed.selectedGramsByDish || {}) },
        tracker: { ...base.tracker, ...(parsed.tracker || {}) },
        accounts: Array.isArray(parsed.accounts) && parsed.accounts.length > 0 ? parsed.accounts : base.accounts,
        cart: Array.isArray(parsed.cart) ? parsed.cart : []
      };
    } catch (err) {
      return createDefaultState();
    }
  }

  let state = loadState();
  let regAddressLabel = 'المنزل';
  let newAddressLabel = 'المنزل';
  let pendingCheckoutAfterAuth = false;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota errors cleanly
    }
  }

  // -------------------- Helpers --------------------
  function calcWeightPrice(pricePerKg, grams) {
    return Math.round((pricePerKg / 1000) * grams);
  }

  function formatWeightLabel(grams) {
    if (grams === 125) return '125 جم - ثُمن كيلو';
    if (grams === 250) return '250 جم - رُبع كيلو';
    if (grams === 500) return '500 جم - نُصف كيلو';
    if (grams === 750) return '750 جم - كيلو إلا رُبع';
    if (grams === 1000) return '1000 جم - 1 كيلو';
    if (grams > 1000) {
      const kg = (grams / 1000).toFixed(2).replace(/\.?0+$/, '');
      return `${grams} جم (${kg} كيلو)`;
    }
    return `${grams} جم`;
  }

  function getCurrentUser() {
    if (!state.currentUserPhone) return null;
    return state.accounts.find((acc) => acc.phone === state.currentUserPhone) || null;
  }

  function getSelectedAddress(user) {
    if (!user || !user.addresses || user.addresses.length === 0) return null;
    return user.addresses.find((a) => a.id === state.selectedAddressId) || user.addresses[0];
  }

  function formatAddressLine(addr) {
    if (!addr) return '';
    const parts = [addr.governorate, addr.area, addr.street];
    if (addr.floor) parts.push(`الدور ${addr.floor}`);
    if (addr.apt) parts.push(`شقة ${addr.apt}`);
    if (addr.landmark) parts.push(`(${addr.landmark})`);
    return parts.filter(Boolean).join(' - ');
  }

  function normalizePhone(input) {
    return String(input || '').replace(/\D/g, '').replace(/^20/, '').replace(/^0/, '');
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    const isWarning = type === 'warning';
    toast.className = `toast-item pointer-events-auto flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-xl border ${
      isWarning
        ? 'bg-primary text-white border-gold'
        : 'bg-charcoal text-cream border-gold/60'
    }`;

    toast.innerHTML = `
      <span class="w-8 h-8 rounded-xl ${isWarning ? 'bg-gold text-charcoal' : 'bg-gold/20 text-gold'} flex items-center justify-center shrink-0">
        <i data-lucide="${isWarning ? 'alert-circle' : 'check-circle-2'}" class="w-4 h-4"></i>
      </span>
      <p class="text-xs sm:text-sm font-bold leading-snug">${message}</p>
    `;

    container.appendChild(toast);
    refreshIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3200);
  }

  // -------------------- Menu & Weight Ordering --------------------
  function renderCategoryTabs() {
    const buttons = document.querySelectorAll('#category-tabs [data-category]');
    buttons.forEach((btn) => {
      const active = btn.getAttribute('data-category') === state.activeCategory;
      btn.classList.toggle('active', active);
    });
  }

  function renderMenuGrid() {
    const grid = document.getElementById('menu-grid');
    if (!grid) return;

    const dishes = state.activeCategory === 'all'
      ? MENU_DISHES
      : MENU_DISHES.filter((d) => d.category === state.activeCategory);

    grid.innerHTML = dishes.map((dish) => {
      const selectedGrams = Math.max(MIN_GRAMS, state.selectedGramsByDish[dish.id] || MIN_GRAMS);
      const calculatedPrice = calcWeightPrice(dish.pricePerKg, selectedGrams);
      const isMin = selectedGrams <= MIN_GRAMS;

      const pillsHtml = PRESET_WEIGHTS.map((preset) => {
        const isActive = selectedGrams === preset.grams;
        return `
          <button
            type="button"
            data-action="select-preset"
            data-dish-id="${dish.id}"
            data-grams="${preset.grams}"
            class="weight-pill ${isActive ? 'active' : 'bg-cream/80 hover:bg-gold/20 text-charcoal border-gold/30'} border rounded-xl px-2.5 py-2 text-xs font-bold text-center cursor-pointer"
          >
            ${preset.label}
          </button>
        `;
      }).join('');

      return `
        <article class="bg-white rounded-3xl border border-gold/35 shadow-royal overflow-hidden flex flex-col justify-between transition-transform hover:-translate-y-0.5" data-dish-card="${dish.id}">
          <div>
            <!-- Dish Image -->
            <div class="relative h-56 sm:h-60 bg-primary overflow-hidden">
              <img
                src="${dish.image}"
                alt="${dish.name}"
                data-dish-name="${dish.name}"
                data-fallback-sub="${CATEGORY_NAMES[dish.category] || 'قصر المندي'}"
                onerror="window.handleImageError(this)"
                class="w-full h-full object-cover"
              />
              <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"></div>
              <span class="absolute top-3.5 right-3.5 bg-primary/95 text-gold border border-gold/50 text-xs font-black px-3 py-1 rounded-full shadow">
                ${dish.badge}
              </span>
              <span class="absolute bottom-3.5 left-3.5 bg-white/95 text-charcoal text-xs font-black px-3 py-1.5 rounded-xl shadow">
                ${dish.pricePerKg} ج.م / كجم
              </span>
            </div>

            <!-- Dish Info -->
            <div class="p-5 sm:p-6 space-y-4">
              <div>
                <div class="flex items-start justify-between gap-2">
                  <h3 class="text-lg sm:text-xl font-black text-charcoal">${dish.name}</h3>
                </div>
                <p class="font-tajawal text-xs sm:text-sm text-muted mt-1.5 leading-relaxed">${dish.description}</p>
              </div>

              <!-- Preset Weight Pills -->
              <div class="space-y-2">
                <span class="block text-xs font-extrabold text-primary">اختر الوزن الجاهز:</span>
                <div class="grid grid-cols-2 gap-2">
                  ${pillsHtml}
                </div>
              </div>

              <!-- Custom Exact Gram Stepper (+ / - 25g, min 125g) -->
              <div class="bg-cream rounded-2xl p-3 border border-gold/30 flex items-center justify-between gap-3">
                <div>
                  <span class="block text-[11px] font-bold text-muted">تعديل دقيق بالجرام (±25 جم)</span>
                  <span class="text-sm font-black text-primary" data-weight-display="${dish.id}">${formatWeightLabel(selectedGrams)}</span>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-action="step-weight"
                    data-dish-id="${dish.id}"
                    data-delta="-25"
                    ${isMin ? 'disabled' : ''}
                    aria-label="إنقاص 25 جرام"
                    class="w-9 h-9 rounded-xl border border-gold/50 bg-white hover:bg-gold hover:text-charcoal disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center font-black text-lg text-primary transition-colors cursor-pointer"
                  >-</button>

                  <span class="min-w-[54px] text-center font-black text-sm text-charcoal" dir="ltr">${selectedGrams}g</span>

                  <button
                    type="button"
                    data-action="step-weight"
                    data-dish-id="${dish.id}"
                    data-delta="25"
                    aria-label="زيادة 25 جرام"
                    class="w-9 h-9 rounded-xl border border-gold/50 bg-white hover:bg-gold hover:text-charcoal flex items-center justify-center font-black text-lg text-primary transition-colors cursor-pointer"
                  >+</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Real-Time Price & Add to Cart -->
          <div class="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-gold/20 flex items-center justify-between gap-3">
            <div>
              <span class="block text-[11px] font-bold text-muted">السعر المحسوب للوزن</span>
              <span class="text-2xl font-black text-primary" data-price-display="${dish.id}">
                ${calculatedPrice} <span class="text-xs font-bold text-charcoal">ج.م</span>
              </span>
            </div>

            <button
              type="button"
              data-action="add-to-cart"
              data-dish-id="${dish.id}"
              class="inline-flex items-center justify-center gap-2 bg-gold hover:bg-gold-hover text-charcoal font-black text-sm px-5 py-3 rounded-2xl shadow-xs hover:shadow-gold transition-all cursor-pointer"
            >
              <i data-lucide="shopping-bag" class="w-4 h-4"></i>
              <span>أضف للسلة</span>
            </button>
          </div>
        </article>
      `;
    }).join('');

    refreshIcons();
  }

  function updateDishWeight(dishId, nextGrams) {
    const clamped = Math.max(MIN_GRAMS, nextGrams);
    state.selectedGramsByDish[dishId] = clamped;
    saveState();
    renderMenuGrid();
  }

  function addDishToCart(dishId) {
    const dish = MENU_DISHES.find((d) => d.id === dishId);
    if (!dish) return;
    const grams = Math.max(MIN_GRAMS, state.selectedGramsByDish[dishId] || MIN_GRAMS);

    const existing = state.cart.find((item) => !item.isOffer && item.dishId === dishId);
    if (existing) {
      existing.grams += grams;
    } else {
      state.cart.push({
        cartId: `dish-${dishId}`,
        dishId: dish.id,
        name: dish.name,
        image: dish.image,
        pricePerKg: dish.pricePerKg,
        grams,
        isOffer: false
      });
    }

    saveState();
    renderCart(true);
    showToast(`تمت إضافة ${dish.name} (${formatWeightLabel(grams)}) إلى السلة`);
  }

  function addOfferToCart(offerId) {
    const offer = OFFERS_MAP[offerId];
    if (!offer) return;

    const existing = state.cart.find((item) => item.isOffer && item.offerId === offerId);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        cartId: `offer-${offerId}`,
        offerId: offer.id,
        name: offer.name,
        image: offer.image,
        gramsLabel: offer.gramsLabel,
        offerPrice: offer.price,
        qty: 1,
        isOffer: true
      });
    }

    saveState();
    renderCart(true);
    showToast(`تمت إضافة "${offer.name}" إلى السلة`);
  }

  // -------------------- Cart Drawer --------------------
  function renderCart(bumpBadge = false) {
    const badgeEl = document.getElementById('cart-badge');
    const headerCountEl = document.getElementById('cart-header-count');
    const itemsContainer = document.getElementById('cart-items-container');
    const subtotalEl = document.getElementById('cart-subtotal');
    const deliveryEl = document.getElementById('cart-delivery-fee');
    const totalEl = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('checkout-btn');

    const count = state.cart.length;
    if (badgeEl) {
      badgeEl.textContent = String(count);
      if (bumpBadge) {
        badgeEl.classList.remove('badge-bump');
        void badgeEl.offsetWidth;
        badgeEl.classList.add('badge-bump');
      }
    }
    if (headerCountEl) headerCountEl.textContent = String(count);

    let subtotal = 0;

    if (itemsContainer) {
      if (state.cart.length === 0) {
        itemsContainer.innerHTML = `
          <div class="bg-white rounded-3xl p-8 text-center border border-gold/25 space-y-3">
            <div class="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <i data-lucide="shopping-bag" class="w-7 h-7 text-gold"></i>
            </div>
            <h3 class="font-black text-base text-charcoal">سلتك فارغة حالياً</h3>
            <p class="font-tajawal text-xs text-muted">اختر أصناف المندي والمشويات بداية من 125 جم (ثُمن كيلو) وأضفها للسلة.</p>
          </div>
        `;
      } else {
        itemsContainer.innerHTML = state.cart.map((item) => {
          const linePrice = item.isOffer
            ? item.offerPrice * item.qty
            : calcWeightPrice(item.pricePerKg, item.grams);
          subtotal += linePrice;

          const weightSubtitle = item.isOffer
            ? `${item.gramsLabel} • الكمية: ${item.qty}`
            : formatWeightLabel(item.grams);

          const controlsHtml = item.isOffer
            ? `
              <div class="flex items-center gap-1.5">
                <button type="button" data-cart-action="offer-dec" data-cart-id="${item.cartId}" ${item.qty <= 1 ? 'disabled' : ''} class="w-7 h-7 rounded-lg border border-gold/40 bg-cream hover:bg-gold disabled:opacity-40 font-black text-sm cursor-pointer">-</button>
                <span class="text-xs font-black px-1.5">${item.qty}</span>
                <button type="button" data-cart-action="offer-inc" data-cart-id="${item.cartId}" class="w-7 h-7 rounded-lg border border-gold/40 bg-cream hover:bg-gold font-black text-sm cursor-pointer">+</button>
              </div>
            `
            : `
              <div class="flex items-center gap-1.5">
                <button type="button" data-cart-action="gram-dec" data-cart-id="${item.cartId}" ${item.grams <= MIN_GRAMS ? 'disabled' : ''} class="px-2 h-7 rounded-lg border border-gold/40 bg-cream hover:bg-gold disabled:opacity-40 font-black text-[11px] cursor-pointer">-25 جم</button>
                <span class="text-xs font-black text-primary px-1" dir="ltr">${item.grams}g</span>
                <button type="button" data-cart-action="gram-inc" data-cart-id="${item.cartId}" class="px-2 h-7 rounded-lg border border-gold/40 bg-cream hover:bg-gold font-black text-[11px] cursor-pointer">+25 جم</button>
              </div>
            `;

          return `
            <div class="bg-white rounded-2xl p-3.5 border border-gold/30 shadow-xs flex gap-3 items-start">
              <div class="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-primary">
                <img
                  src="${item.image}"
                  alt="${item.name}"
                  data-dish-name="${item.name}"
                  data-fallback-sub="قصر المندي"
                  onerror="window.handleImageError(this)"
                  class="w-full h-full object-cover"
                />
              </div>

              <div class="flex-1 min-w-0 space-y-2">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <h4 class="font-black text-sm text-charcoal leading-snug">${item.name}</h4>
                    <p class="text-[11px] font-bold text-primary mt-0.5">${weightSubtitle}</p>
                  </div>
                  <button type="button" data-cart-action="remove" data-cart-id="${item.cartId}" class="text-muted hover:text-red-600 p-1 rounded-lg transition-colors cursor-pointer" aria-label="حذف الصنف">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                  </button>
                </div>

                <div class="flex items-center justify-between gap-2 pt-1">
                  ${controlsHtml}
                  <span class="font-black text-sm text-charcoal">${linePrice} <span class="text-[11px]">ج.م</span></span>
                </div>
              </div>
            </div>
          `;
        }).join('');
      }
    }

    const delivery = state.cart.length > 0 ? DELIVERY_FEE : 0;
    const total = subtotal + delivery;

    if (subtotalEl) subtotalEl.textContent = `${subtotal} ج.م`;
    if (deliveryEl) deliveryEl.textContent = `${delivery} ج.م`;
    if (totalEl) totalEl.textContent = `${total} ج.م`;
    if (checkoutBtn) checkoutBtn.disabled = state.cart.length === 0;

    renderCartAddressSelector();
    refreshIcons();
  }

  function renderCartAddressSelector() {
    const container = document.getElementById('cart-address-section');
    if (!container) return;

    const user = getCurrentUser();
    if (!user) {
      container.innerHTML = `
        <div class="flex items-start gap-3">
          <div class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <i data-lucide="map-pin" class="w-5 h-5 text-gold"></i>
          </div>
          <div class="flex-1 space-y-2">
            <h4 class="font-black text-sm text-charcoal">عنوان التوصيل</h4>
            <p class="font-tajawal text-xs text-muted leading-relaxed">
              سجّل الدخول أو أنشئ حساباً جديداً لاختيار عنوان التوصيل ومتابعة طلبك لحظة بلحظة.
            </p>
            <button type="button" id="cart-open-auth-btn" class="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-dark text-white text-xs font-extrabold px-3.5 py-2 rounded-xl transition-colors cursor-pointer">
              <i data-lucide="user-plus" class="w-3.5 h-3.5 text-gold"></i>
              <span>تسجيل الدخول / إنشاء حساب</span>
            </button>
          </div>
        </div>
      `;
      return;
    }

    const selectedAddr = getSelectedAddress(user);
    if (selectedAddr && state.selectedAddressId !== selectedAddr.id) {
      state.selectedAddressId = selectedAddr.id;
      saveState();
    }

    const addressCards = user.addresses.map((addr) => {
      const isSelected = selectedAddr && selectedAddr.id === addr.id;
      return `
        <label class="block rounded-xl border p-2.5 cursor-pointer transition-all ${
          isSelected ? 'border-primary bg-primary/5' : 'border-gold/30 hover:border-gold'
        }">
          <div class="flex items-start gap-2.5">
            <input type="radio" name="cart-delivery-address" value="${addr.id}" ${isSelected ? 'checked' : ''} class="mt-1 accent-[#6B141A]" />
            <div class="text-xs leading-relaxed">
              <span class="inline-block bg-gold/25 text-charcoal font-black px-2 py-0.5 rounded-full text-[10px] mb-1">${addr.label}</span>
              <p class="font-bold text-charcoal">${formatAddressLine(addr)}</p>
            </div>
          </div>
        </label>
      `;
    }).join('');

    container.innerHTML = `
      <div class="flex items-center justify-between">
        <h4 class="font-black text-sm text-charcoal flex items-center gap-1.5">
          <i data-lucide="map-pin" class="w-4 h-4 text-gold"></i>
          <span>التوصيل إلى (${user.name})</span>
        </h4>
        <button type="button" id="cart-manage-addr-btn" class="text-xs font-extrabold text-primary underline cursor-pointer">
          + عنوان جديد
        </button>
      </div>
      <div class="space-y-2 max-h-44 overflow-y-auto pr-0.5">
        ${addressCards}
      </div>
    `;
  }

  function openCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-backdrop');
    if (!drawer || !backdrop) return;

    backdrop.classList.remove('hidden');
    requestAnimationFrame(() => backdrop.classList.remove('opacity-0'));
    drawer.classList.remove('cart-drawer-closed');
    drawer.classList.add('cart-drawer-open');
    drawer.setAttribute('aria-hidden', 'false');
    renderCart();
  }

  function closeCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-backdrop');
    if (!drawer || !backdrop) return;

    drawer.classList.remove('cart-drawer-open');
    drawer.classList.add('cart-drawer-closed');
    drawer.setAttribute('aria-hidden', 'true');
    backdrop.classList.add('opacity-0');
    setTimeout(() => backdrop.classList.add('hidden'), 220);
  }

  // -------------------- Live Order Tracker --------------------
  function renderTracker() {
    const stepsContainer = document.getElementById('tracker-steps');
    const summaryEl = document.getElementById('tracker-order-summary');
    const etaBadge = document.getElementById('tracker-eta-badge');
    const destLabelEl = document.getElementById('tracker-dest-label');
    const svgDestText = document.getElementById('svg-dest-text');

    const currentStage = Math.min(5, Math.max(1, state.tracker.stage || 2));
    const activeStageInfo = TRACKER_STAGES.find((s) => s.step === currentStage) || TRACKER_STAGES[1];

    if (summaryEl) {
      summaryEl.innerHTML = `${state.tracker.isDemo ? 'طلب تجريبي نشط' : 'طلبك الحالي'} رقم <span class="font-bold text-gold">${state.tracker.orderId}</span> • المرحلة الحالية: <strong class="text-white">${activeStageInfo.title}</strong>`;
    }

    if (etaBadge) {
      etaBadge.textContent = activeStageInfo.eta;
    }

    const destination = state.tracker.destinationLabel || 'موقع العميل';
    if (destLabelEl) destLabelEl.textContent = destination;
    if (svgDestText) {
      svgDestText.textContent = destination.length > 20 ? destination.slice(0, 19) + '…' : destination;
    }

    if (stepsContainer) {
      stepsContainer.innerHTML = TRACKER_STAGES.map((stage) => {
        const isDone = stage.step < currentStage;
        const isActive = stage.step === currentStage;
        const isGrillActive = isActive && stage.step === 2;

        const circleClasses = isActive
          ? `bg-gold text-charcoal border-2 border-white ${isGrillActive ? 'tracker-flame-active' : 'shadow-gold'}`
          : isDone
            ? 'bg-emerald-500 text-white border-2 border-emerald-300'
            : 'bg-primary text-white/55 border-2 border-white/20';

        const cardClasses = isActive
          ? 'bg-white/15 border-gold shadow-lg'
          : isDone
            ? 'bg-white/10 border-emerald-400/40'
            : 'bg-black/15 border-white/10 opacity-75';

        return `
          <div class="rounded-2xl p-4 border transition-all flex flex-col items-center text-center gap-3 ${cardClasses}">
            <div class="w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${circleClasses}">
              <i data-lucide="${stage.icon}" class="w-7 h-7 ${isGrillActive ? 'flame-icon-flicker' : ''}"></i>
            </div>
            <div class="space-y-1">
              <span class="inline-block text-[10px] font-black px-2 py-0.5 rounded-full ${isActive ? 'bg-gold text-charcoal' : isDone ? 'bg-emerald-500/25 text-emerald-200' : 'bg-white/10 text-white/60'}">
                المرحلة ${stage.step}
              </span>
              <h3 class="font-black text-sm text-white">${stage.title}</h3>
              <p class="font-tajawal text-[11px] text-white/75 leading-snug">${stage.subtitle}</p>
            </div>
          </div>
        `;
      }).join('');
    }

    updateSvgRouteProgress(activeStageInfo.progress, currentStage);
    refreshIcons();
  }

  function updateSvgRouteProgress(progressRatio, stageNum) {
    const progressPath = document.getElementById('route-progress-path');
    const courierMarker = document.getElementById('route-courier-marker');
    if (!progressPath || typeof progressPath.getTotalLength !== 'function') return;

    const totalLen = progressPath.getTotalLength();
    progressPath.style.strokeDasharray = `${totalLen}`;
    progressPath.style.strokeDashoffset = `${totalLen * (1 - progressRatio)}`;
    progressPath.style.transition = 'stroke-dashoffset 0.55s ease';

    if (courierMarker && typeof progressPath.getPointAtLength === 'function') {
      const point = progressPath.getPointAtLength(totalLen * progressRatio);
      courierMarker.setAttribute('transform', `translate(${point.x.toFixed(1)}, ${point.y.toFixed(1)})`);
      const emojiText = courierMarker.querySelector('text');
      if (emojiText) {
        emojiText.textContent = stageNum >= 4 ? '🛵' : stageNum === 3 ? '📦' : '🔥';
      }
    }
  }

  function advanceTrackerStage() {
    state.tracker.stage = state.tracker.stage >= 5 ? 1 : state.tracker.stage + 1;
    saveState();
    renderTracker();
    const current = TRACKER_STAGES.find((s) => s.step === state.tracker.stage);
    if (current) {
      showToast(`تحديث التتبع: ${current.title}`);
    }
  }

  // -------------------- Auth & Address Modal --------------------
  function updateAuthNavUI() {
    const user = getCurrentUser();
    const navLabel = document.getElementById('auth-nav-label');
    const mobileLabel = document.getElementById('mobile-auth-label');
    const accountTabBtn = document.getElementById('account-tab-btn');

    if (user) {
      const firstName = user.name.split(' ')[0];
      if (navLabel) navLabel.textContent = `أهلاً، ${firstName}`;
      if (mobileLabel) mobileLabel.textContent = `حسابي (${firstName})`;
      if (accountTabBtn) accountTabBtn.classList.remove('hidden');
    } else {
      if (navLabel) navLabel.textContent = 'تسجيل الدخول / حسابي';
      if (mobileLabel) mobileLabel.textContent = 'تسجيل الدخول / حسابي';
      if (accountTabBtn) accountTabBtn.classList.add('hidden');
    }
  }

  function switchAuthTab(tabName) {
    const regForm = document.getElementById('register-form');
    const loginForm = document.getElementById('login-form');
    const accountPanel = document.getElementById('account-panel');

    document.querySelectorAll('.auth-tab-btn').forEach((btn) => {
      const isMatch = btn.getAttribute('data-auth-tab') === tabName;
      btn.classList.toggle('bg-primary', isMatch);
      btn.classList.toggle('text-white', isMatch);
      btn.classList.toggle('shadow', isMatch);
      btn.classList.toggle('text-charcoal', !isMatch);
    });

    regForm?.classList.toggle('hidden', tabName !== 'register');
    loginForm?.classList.toggle('hidden', tabName !== 'login');
    accountPanel?.classList.toggle('hidden', tabName !== 'account');

    if (tabName === 'account') {
      renderAccountPanel();
    }
  }

  function renderAccountPanel() {
    const user = getCurrentUser();
    if (!user) {
      switchAuthTab('login');
      return;
    }

    const userCard = document.getElementById('account-user-card');
    const addrList = document.getElementById('account-addresses-list');

    if (userCard) {
      userCard.innerHTML = `
        <div>
          <p class="font-black text-base text-charcoal">${user.name}</p>
          <p class="text-xs font-bold text-muted" dir="ltr">+20 ${user.phone}${user.email ? ` • ${user.email}` : ''}</p>
        </div>
        <button id="logout-btn" type="button" class="text-xs font-extrabold text-primary border border-primary/35 hover:bg-primary hover:text-white px-3.5 py-2 rounded-xl transition-colors cursor-pointer">
          تسجيل الخروج
        </button>
      `;
    }

    if (addrList) {
      addrList.innerHTML = user.addresses.map((addr) => {
        const isSelected = state.selectedAddressId === addr.id;
        return `
          <div class="rounded-2xl p-3.5 border ${isSelected ? 'border-primary bg-primary/5' : 'border-gold/30 bg-white'} flex items-start justify-between gap-3">
            <div class="space-y-1 text-xs">
              <div class="flex items-center gap-2">
                <span class="bg-gold/30 text-charcoal font-black px-2.5 py-0.5 rounded-full">${addr.label}</span>
                ${isSelected ? '<span class="text-primary font-extrabold">العنوان الافتراضي</span>' : ''}
              </div>
              <p class="font-bold text-charcoal">${formatAddressLine(addr)}</p>
            </div>
            <button type="button" data-select-addr-id="${addr.id}" class="text-xs font-extrabold ${isSelected ? 'text-emerald-700' : 'text-primary underline'} shrink-0 cursor-pointer">
              ${isSelected ? 'مختار ✓' : 'اختيار للتوصيل'}
            </button>
          </div>
        `;
      }).join('');
    }
  }

  function openAuthModal(preferredTab) {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;
    const user = getCurrentUser();
    const tab = preferredTab || (user ? 'account' : 'register');
    switchAuthTab(tab);

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    modal.setAttribute('aria-hidden', 'false');
    refreshIcons();
  }

  function closeAuthModal() {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    modal.setAttribute('aria-hidden', 'true');
  }

  // -------------------- Checkout Flow --------------------
  function handleCheckout() {
    if (state.cart.length === 0) return;

    const user = getCurrentUser();
    if (!user) {
      pendingCheckoutAfterAuth = true;
      closeCartDrawer();
      openAuthModal('register');
      showToast('من فضلك سجّل الدخول أو أنشئ حسابك لإتمام الطلب', 'warning');
      return;
    }

    const addr = getSelectedAddress(user);
    if (!addr) {
      openAuthModal('account');
      showToast('يرجى إضافة عنوان توصيل أولاً', 'warning');
      return;
    }

    const orderNum = `#QM-${Math.floor(1000 + Math.random() * 9000)}`;
    state.tracker = {
      stage: 1,
      orderId: orderNum,
      destinationLabel: `${addr.area} - ${addr.governorate}`,
      isDemo: false
    };

    state.cart = [];
    saveState();
    renderCart();
    renderTracker();
    closeCartDrawer();

    const trackerEl = document.getElementById('live-tracker');
    if (trackerEl) {
      trackerEl.scrollIntoView({ behavior: 'smooth' });
    }
    showToast(`تم تأكيد طلبك ${orderNum} بنجاح! يمكنك متابعته الآن لحظة بلحظة.`);
  }

  // -------------------- Mobile Drawer --------------------
  function openMobileDrawer() {
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('mobile-drawer-backdrop');
    const btn = document.getElementById('mobile-menu-btn');
    if (!drawer || !backdrop) return;

    backdrop.classList.remove('hidden');
    requestAnimationFrame(() => backdrop.classList.remove('opacity-0'));
    drawer.classList.remove('mobile-drawer-closed');
    drawer.classList.add('mobile-drawer-open');
    drawer.setAttribute('aria-hidden', 'false');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileDrawer() {
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('mobile-drawer-backdrop');
    const btn = document.getElementById('mobile-menu-btn');
    if (!drawer || !backdrop) return;

    drawer.classList.remove('mobile-drawer-open');
    drawer.classList.add('mobile-drawer-closed');
    drawer.setAttribute('aria-hidden', 'true');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    backdrop.classList.add('opacity-0');
    setTimeout(() => backdrop.classList.add('hidden'), 220);
  }

  // -------------------- Event Bindings --------------------
  function bindEvents() {
    // Category Tabs
    document.getElementById('category-tabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category]');
      if (!btn) return;
      state.activeCategory = btn.getAttribute('data-category');
      saveState();
      renderCategoryTabs();
      renderMenuGrid();
    });

    // Menu Grid Interactions (Preset pills, +/- 25g stepper, Add to Cart)
    document.getElementById('menu-grid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;

      const action = btn.getAttribute('data-action');
      const dishId = btn.getAttribute('data-dish-id');

      if (action === 'select-preset') {
        const grams = Number(btn.getAttribute('data-grams')) || MIN_GRAMS;
        updateDishWeight(dishId, grams);
      } else if (action === 'step-weight') {
        const delta = Number(btn.getAttribute('data-delta')) || 0;
        const current = state.selectedGramsByDish[dishId] || MIN_GRAMS;
        updateDishWeight(dishId, current + delta);
      } else if (action === 'add-to-cart') {
        addDishToCart(dishId);
      }
    });

    // Signature Offers Add Buttons
    document.getElementById('offers-grid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.add-offer-btn');
      if (!btn) return;
      const offerId = btn.getAttribute('data-offer-id');
      addOfferToCart(offerId);
    });

    // Live Tracker Controls
    document.getElementById('next-stage-btn')?.addEventListener('click', advanceTrackerStage);
    document.getElementById('reset-stage-btn')?.addEventListener('click', () => {
      state.tracker.stage = 2;
      saveState();
      renderTracker();
      showToast('تم ضبط التتبع على مرحلة الشواية والفرن');
    });

    // Cart Drawer Open / Close
    document.getElementById('open-cart-btn')?.addEventListener('click', openCartDrawer);
    document.getElementById('close-cart-btn')?.addEventListener('click', closeCartDrawer);
    document.getElementById('cart-backdrop')?.addEventListener('click', closeCartDrawer);
    document.getElementById('checkout-btn')?.addEventListener('click', handleCheckout);

    // Cart Items & Address Controls
    document.getElementById('cart-items-container')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cart-action]');
      if (!btn) return;

      const action = btn.getAttribute('data-cart-action');
      const cartId = btn.getAttribute('data-cart-id');
      const idx = state.cart.findIndex((i) => i.cartId === cartId);
      if (idx === -1) return;

      const item = state.cart[idx];
      if (action === 'remove') {
        state.cart.splice(idx, 1);
      } else if (action === 'gram-inc') {
        item.grams += GRAM_STEP;
      } else if (action === 'gram-dec') {
        item.grams = Math.max(MIN_GRAMS, item.grams - GRAM_STEP);
      } else if (action === 'offer-inc') {
        item.qty += 1;
      } else if (action === 'offer-dec') {
        item.qty = Math.max(1, item.qty - 1);
      }

      saveState();
      renderCart();
    });

    document.getElementById('cart-address-section')?.addEventListener('click', (e) => {
      if (e.target.closest('#cart-open-auth-btn')) {
        closeCartDrawer();
        openAuthModal('register');
      } else if (e.target.closest('#cart-manage-addr-btn')) {
        closeCartDrawer();
        openAuthModal('account');
      }
    });

    document.getElementById('cart-address-section')?.addEventListener('change', (e) => {
      if (e.target.name === 'cart-delivery-address') {
        state.selectedAddressId = e.target.value;
        saveState();
      }
    });

    // Mobile Drawer Open / Close
    document.getElementById('mobile-menu-btn')?.addEventListener('click', openMobileDrawer);
    document.getElementById('close-mobile-menu-btn')?.addEventListener('click', closeMobileDrawer);
    document.getElementById('mobile-drawer-backdrop')?.addEventListener('click', closeMobileDrawer);
    document.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', closeMobileDrawer);
    });

    // Auth Modal Open / Close / Tabs
    document.getElementById('auth-nav-btn')?.addEventListener('click', () => openAuthModal());
    document.getElementById('mobile-auth-btn')?.addEventListener('click', () => {
      closeMobileDrawer();
      openAuthModal();
    });
    document.getElementById('close-auth-modal-btn')?.addEventListener('click', closeAuthModal);
    document.getElementById('auth-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'auth-modal') closeAuthModal();
    });

    document.getElementById('auth-tabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-auth-tab]');
      if (!btn) return;
      switchAuthTab(btn.getAttribute('data-auth-tab'));
    });

    // Registration Address Label Pills
    document.querySelectorAll('.reg-addr-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        regAddressLabel = pill.getAttribute('data-addr-label') || 'المنزل';
        document.querySelectorAll('.reg-addr-pill').forEach((p) => {
          const active = p === pill;
          p.classList.toggle('bg-gold', active);
          p.classList.toggle('border-gold', active);
          p.classList.toggle('bg-cream', !active);
          p.classList.toggle('border-gold/40', !active);
        });
      });
    });

    // New Address Label Pills
    document.querySelectorAll('.new-addr-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        newAddressLabel = pill.getAttribute('data-new-addr-label') || 'المنزل';
        document.querySelectorAll('.new-addr-pill').forEach((p) => {
          const active = p === pill;
          p.classList.toggle('bg-gold', active);
          p.classList.toggle('border-gold', active);
          p.classList.toggle('bg-cream', !active);
          p.classList.toggle('border-gold/40', !active);
        });
      });
    });

    // Registration Form Submit
    document.getElementById('register-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const phone = normalizePhone(document.getElementById('reg-phone').value);
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;

      const governorate = document.getElementById('reg-governorate').value;
      const area = document.getElementById('reg-area').value.trim();
      const street = document.getElementById('reg-street').value.trim();
      const floor = document.getElementById('reg-floor').value.trim();
      const apt = document.getElementById('reg-apt').value.trim();
      const landmark = document.getElementById('reg-landmark').value.trim();

      if (!name || phone.length < 9 || !area || !street) {
        showToast('يرجى التأكد من إدخال الاسم ورقم الموبايل والعنوان بشكل صحيح', 'warning');
        return;
      }

      const newAddress = {
        id: `addr-${Date.now()}`,
        label: regAddressLabel,
        governorate,
        area,
        street,
        floor,
        apt,
        landmark
      };

      const existingIdx = state.accounts.findIndex((a) => a.phone === phone);
      if (existingIdx !== -1) {
        state.accounts[existingIdx] = {
          ...state.accounts[existingIdx],
          name,
          email,
          password,
          addresses: [newAddress, ...state.accounts[existingIdx].addresses]
        };
      } else {
        state.accounts.push({
          name,
          phone,
          email,
          password,
          addresses: [newAddress]
        });
      }

      state.currentUserPhone = phone;
      state.selectedAddressId = newAddress.id;
      saveState();

      updateAuthNavUI();
      renderCart();
      closeAuthModal();
      showToast(`أهلاً بك يا ${name}! تم إنشاء الحساب وحفظ عنوان "${newAddress.label}"`);

      if (pendingCheckoutAfterAuth && state.cart.length > 0) {
        pendingCheckoutAfterAuth = false;
        openCartDrawer();
      }
    });

    // Demo Login Fill
    document.getElementById('fill-demo-login-btn')?.addEventListener('click', () => {
      document.getElementById('login-phone').value = '1001234567';
      document.getElementById('login-password').value = '1234';
    });

    // Login Form Submit
    document.getElementById('login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const phone = normalizePhone(document.getElementById('login-phone').value);
      const password = document.getElementById('login-password').value;
      const errEl = document.getElementById('login-error');

      const user = state.accounts.find((a) => a.phone === phone && a.password === password);
      if (!user) {
        if (errEl) {
          errEl.textContent = 'رقم الموبايل أو كلمة المرور غير صحيحة.';
          errEl.classList.remove('hidden');
        }
        return;
      }

      if (errEl) errEl.classList.add('hidden');
      state.currentUserPhone = user.phone;
      state.selectedAddressId = user.addresses[0]?.id || null;
      saveState();

      updateAuthNavUI();
      renderCart();
      closeAuthModal();
      showToast(`مرحباً بعودتك يا ${user.name}!`);

      if (pendingCheckoutAfterAuth && state.cart.length > 0) {
        pendingCheckoutAfterAuth = false;
        openCartDrawer();
      }
    });

    // Account Panel Actions (Logout & Select Default Address)
    document.getElementById('account-panel')?.addEventListener('click', (e) => {
      if (e.target.closest('#logout-btn')) {
        state.currentUserPhone = null;
        state.selectedAddressId = null;
        saveState();
        updateAuthNavUI();
        renderCart();
        switchAuthTab('login');
        showToast('تم تسجيل الخروج بنجاح');
        return;
      }

      const selectBtn = e.target.closest('[data-select-addr-id]');
      if (selectBtn) {
        state.selectedAddressId = selectBtn.getAttribute('data-select-addr-id');
        saveState();
        renderAccountPanel();
        renderCart();
        showToast('تم تحديث عنوان التوصيل المختار');
      }
    });

    // Add Additional Address Form
    document.getElementById('add-address-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = getCurrentUser();
      if (!user) return;

      const newAddr = {
        id: `addr-${Date.now()}`,
        label: newAddressLabel,
        governorate: document.getElementById('new-governorate').value,
        area: document.getElementById('new-area').value.trim(),
        street: document.getElementById('new-street').value.trim(),
        floor: document.getElementById('new-floor').value.trim(),
        apt: document.getElementById('new-apt').value.trim(),
        landmark: document.getElementById('new-landmark').value.trim()
      };

      user.addresses.unshift(newAddr);
      state.selectedAddressId = newAddr.id;
      saveState();

      e.target.reset();
      renderAccountPanel();
      renderCart();
      showToast(`تم حفظ عنوان "${newAddr.label}" بنجاح`);
    });

    // Keyboard Escape Close
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeCartDrawer();
        closeAuthModal();
        closeMobileDrawer();
      }
    });
  }

  // -------------------- Initialization --------------------
  document.addEventListener('DOMContentLoaded', () => {
    renderCategoryTabs();
    renderMenuGrid();
    renderTracker();
    renderCart();
    updateAuthNavUI();
    bindEvents();
    refreshIcons();

    // Verify any images that may have failed before script load
    document.querySelectorAll('img').forEach((img) => {
      if (img.complete && img.naturalWidth === 0) {
        window.handleImageError(img);
      }
    });
  });
})();
