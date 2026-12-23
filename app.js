// =============================================================
// SÉRA LUXURY HAIR — 3D Salon, Flipbook, Booking, Payments,
// Deliveries, Admin Dashboard & Mobile Barcode Scanner Engine
// =============================================================

(function () {
  "use strict";

  const STORAGE_KEYS = {
    PRODUCTS: "sera_products_v2",
    SALES: "sera_sales_v2",
    APPOINTMENTS: "sera_appointments_v2"
  };

  function loadState(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return JSON.parse(JSON.stringify(fallback));
  }

  function saveState(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  const products = loadState(STORAGE_KEYS.PRODUCTS, window.SERA_PRODUCTS || []);
  const sales = loadState(STORAGE_KEYS.SALES, window.SERA_INITIAL_SALES || []);
  const appointments = loadState(STORAGE_KEYS.APPOINTMENTS, window.SERA_INITIAL_APPOINTMENTS || []);
  const magazinePages = window.SERA_MAGAZINE_PAGES || [];

  const formatFCFA = (amount) =>
    amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";

  const nowFormatted = () => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} à ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  // -----------------------------------------------------------
  // 1. CINEMATIC SILK & SPARKLE PRELOADER
  // -----------------------------------------------------------
  function initPreloader() {
    const preloader = document.getElementById("preloader");
    const canvas = document.getElementById("silk-canvas");
    const skipBtn = document.getElementById("skip-preloader");
    if (!preloader || !canvas) return;

    const ctx = canvas.getContext("2d");
    let animId = null;
    let dismissed = false;

    const sparkles = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.4,
      speed: 0.0004 + Math.random() * 0.001,
      phase: Math.random() * Math.PI * 2
    }));

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    function renderSilk() {
      if (dismissed) return;
      t += 0.015;
      const w = canvas.width;
      const h = canvas.height;

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#a80f4e");
      grad.addColorStop(0.45, "#df2972");
      grad.addColorStop(0.75, "#f05596");
      grad.addColorStop(1, "#9c0d49");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        const offset = i * 0.9;
        ctx.moveTo(0, h * (0.2 + i * 0.14));
        for (let x = 0; x <= w; x += 28) {
          const y =
            h * (0.18 + i * 0.13) +
            Math.sin(x * 0.0038 + t * (1.1 + i * 0.15) + offset) * 72 +
            Math.cos(x * 0.002 - t * 0.7 + offset) * 35;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();

        const ribbonGrad = ctx.createLinearGradient(0, 0, w, h);
        ribbonGrad.addColorStop(0, `rgba(255, 206, 228, ${0.07 + (i % 2) * 0.05})`);
        ribbonGrad.addColorStop(0.5, `rgba(255, 255, 255, ${0.11 + (i % 3) * 0.03})`);
        ribbonGrad.addColorStop(1, "rgba(150, 10, 68, 0.08)");
        ctx.fillStyle = ribbonGrad;
        ctx.fill();
      }

      // Twinkling diamond sparkles
      sparkles.forEach((s) => {
        s.y -= s.speed;
        if (s.y < -0.02) s.y = 1.02;
        const alpha = 0.25 + 0.75 * Math.abs(Math.sin(t * 2.4 + s.phase));
        const px = s.x * w;
        const py = s.y * h;
        ctx.fillStyle = `rgba(255, 244, 250, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      animId = requestAnimationFrame(renderSilk);
    }

    renderSilk();

    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      preloader.classList.add("is-done");
      setTimeout(() => {
        if (animId) cancelAnimationFrame(animId);
        preloader.remove();
      }, 950);
    }

    skipBtn?.addEventListener("click", dismiss);
    setTimeout(dismiss, 3600);
  }

  // -----------------------------------------------------------
  // 1B. AMBIENT SPARKLE PARTICLES ("Un peu de pétillant")
  // -----------------------------------------------------------
  function initAmbientSparkles() {
    const canvas = document.getElementById("sparkle-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const stars = Array.from({ length: 34 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: 1.5 + Math.random() * 3.2,
      vy: 0.18 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2
    }));

    let t = 0;
    function drawStar(x, y, r, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = `rgba(232, 50, 124, ${alpha * 0.45})`;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 0.25, r * 0.25, r, 0);
        ctx.quadraticCurveTo(r * 0.25, -r * 0.25, 0, 0);
      }
      ctx.fill();
      ctx.restore();
    }

    function loop() {
      t += 0.025;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        s.y -= s.vy;
        if (s.y < -10) {
          s.y = canvas.height + 10;
          s.x = Math.random() * canvas.width;
        }
        const twinkle = 0.2 + 0.8 * Math.abs(Math.sin(t + s.phase));
        drawStar(s.x, s.y, s.size * 2.1, twinkle);
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  // -----------------------------------------------------------
  // 2. LIVE COUNTDOWN & HERO TILT
  // -----------------------------------------------------------
  function initCountdown() {
    const el = document.getElementById("countdown");
    if (!el) return;
    let remaining = 1 * 86400 + 7 * 3600 + 27 * 60 + 24;
    const tick = () => {
      if (remaining > 0) remaining -= 1;
      const d = Math.floor(remaining / 86400);
      const h = Math.floor((remaining % 86400) / 3600);
      const m = Math.floor((remaining % 3600) / 60);
      const s = remaining % 60;
      const pad = (n) => String(n).padStart(2, "0");
      el.textContent = `${d}j ${pad(h)}:${pad(m)}:${pad(s)}`;
    };
    tick();
    setInterval(tick, 1000);
  }

  function initHeroTilt() {
    const wrap = document.querySelector("[data-tilt-hero]");
    const frame = wrap?.querySelector(".hero-arch-frame");
    if (!wrap || !frame) return;
    wrap.addEventListener("mousemove", (e) => {
      const rect = wrap.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      frame.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 12}deg) translateZ(10px)`;
    });
    wrap.addEventListener("mouseleave", () => {
      frame.style.transform = "rotateY(0deg) rotateX(0deg) translateZ(0px)";
    });
  }

  // -----------------------------------------------------------
  // 3. LE SALON 3D — TRUE 3D CYLINDRICAL CAROUSEL
  // -----------------------------------------------------------
  function initSalon3D() {
    const stage = document.getElementById("salon-stage");
    const ring = document.getElementById("salon-ring");
    const prevBtn = document.getElementById("salon-prev");
    const nextBtn = document.getElementById("salon-next");
    const activeCat = document.getElementById("salon-active-cat");
    const activeName = document.getElementById("salon-active-name");
    const activePrice = document.getElementById("salon-active-price");
    const activeOpen = document.getElementById("salon-active-open");

    if (!stage || !ring || !products.length) return;

    const count = products.length;
    const stepAngle = 360 / count;
    const cards = [];

    products.forEach((p, idx) => {
      const card = document.createElement("div");
      card.className = "salon-card";
      card.innerHTML = `
        <div class="salon-card-inner">
          <img src="${p.image}" alt="${p.name}" class="salon-card-img" loading="eager" />
          <div class="salon-card-sheen"></div>
          <div class="salon-card-overlay">
            <span class="salon-card-pill">${p.category}</span>
            <div class="salon-card-caption">
              <p class="salon-card-name">${p.name}</p>
              <span class="salon-card-price">${formatFCFA(p.salePrice)}</span>
            </div>
          </div>
        </div>
      `;
      ring.appendChild(card);
      cards.push({ el: card, product: p, baseAngle: idx * stepAngle });
    });

    let currentAngle = 0;
    let velocity = 0;
    let isDragging = false;
    let lastPointerX = 0;
    let dragDistance = 0;
    let autoSpinPausedUntil = 0;
    let activeProduct = products[0];

    const getRadius = () => (window.innerWidth < 600 ? 275 : window.innerWidth < 960 ? 370 : 445);

    function updateSalonFrame() {
      const now = performance.now();
      if (!isDragging) {
        currentAngle += velocity;
        velocity *= 0.935;
        if (Math.abs(velocity) < 0.015 && now > autoSpinPausedUntil) {
          currentAngle -= 0.14;
        }
      }

      const radius = getRadius();
      let frontBest = -2;
      let frontProduct = products[0];

      for (const item of cards) {
        const totalDeg = item.baseAngle + currentAngle;
        const rad = (totalDeg * Math.PI) / 180;
        const depth = Math.cos(rad);
        const scale = 0.78 + ((depth + 1) / 2) * 0.28;
        const brightness = 0.62 + ((depth + 1) / 2) * 0.42;
        const blur = depth < -0.15 ? Math.min(2.2, (-depth - 0.15) * 2.4) : 0;
        const opacity = 0.48 + ((depth + 1) / 2) * 0.52;

        item.el.style.transform = `rotateY(${totalDeg}deg) translateZ(${radius}px) scale(${scale.toFixed(3)})`;
        item.el.style.zIndex = String(Math.round((depth + 1) * 100));
        item.el.style.opacity = opacity.toFixed(3);
        item.el.style.filter = `brightness(${brightness.toFixed(2)}) blur(${blur.toFixed(2)}px)`;

        if (depth > frontBest) {
          frontBest = depth;
          frontProduct = item.product;
        }
      }

      if (frontProduct !== activeProduct) {
        activeProduct = frontProduct;
        if (activeCat) activeCat.textContent = activeProduct.category;
        if (activeName) activeName.textContent = activeProduct.name;
        if (activePrice) activePrice.textContent = formatFCFA(activeProduct.salePrice);
      }

      requestAnimationFrame(updateSalonFrame);
    }

    stage.addEventListener("pointerdown", (e) => {
      isDragging = true;
      stage.classList.add("is-dragging");
      lastPointerX = e.clientX;
      dragDistance = 0;
      velocity = 0;
      stage.setPointerCapture(e.pointerId);
    });

    stage.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      dragDistance += Math.abs(dx);
      const deltaAngle = dx * 0.32;
      currentAngle += deltaAngle;
      velocity = deltaAngle * 0.78;
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      stage.classList.remove("is-dragging");
      autoSpinPausedUntil = performance.now() + 3200;
    };

    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    cards.forEach((item) => {
      item.el.addEventListener("click", () => {
        if (dragDistance > 10) return;
        const normalized = (((item.baseAngle + currentAngle) % 360) + 540) % 360 - 180;
        if (Math.abs(normalized) < 22) {
          openProductModal(item.product);
        } else {
          velocity = -normalized * 0.08;
          autoSpinPausedUntil = performance.now() + 3500;
        }
      });
    });

    prevBtn?.addEventListener("click", () => {
      velocity += stepAngle * 0.075;
      autoSpinPausedUntil = performance.now() + 3500;
    });

    nextBtn?.addEventListener("click", () => {
      velocity -= stepAngle * 0.075;
      autoSpinPausedUntil = performance.now() + 3500;
    });

    activeOpen?.addEventListener("click", () => openProductModal(activeProduct));
    requestAnimationFrame(updateSalonFrame);
  }

  // -----------------------------------------------------------
  // 4. BOUTIQUE GRID
  // -----------------------------------------------------------
  let currentFilter = "all";
  let searchQuery = "";

  function renderProductGrid() {
    const grid = document.getElementById("product-grid");
    if (!grid) return;

    const filtered = products.filter((p) => {
      const matchFilter =
        currentFilter === "all" ||
        (currentFilter === "vente-privee" && p.badge === "VENTE PRIVÉE") ||
        p.category === currentFilter ||
        p.texture === currentFilter;

      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q) ||
        p.texture.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);

      return matchFilter && matchSearch;
    });

    if (!filtered.length) {
      grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--ink-muted);padding:40px 0;">Aucune pièce ne correspond à votre recherche.</p>`;
      return;
    }

    grid.innerHTML = filtered
      .map((p) => {
        const soldOut = p.stock <= 0;
        const badgeText = soldOut ? "VENDUE" : p.badge;
        return `
      <article class="product-card" data-product-id="${p.id}">
        <div class="product-visual-wrap">
          <div class="product-arch">
            <img src="${p.image}" alt="${p.name}" class="product-img" loading="lazy" />
            <div class="product-glare"></div>
            ${badgeText ? `<span class="card-badge ${soldOut ? "sold-out" : ""}">${badgeText}</span>` : ""}
            ${!soldOut ? `<button class="quick-add-btn" type="button" data-quick-add="${p.id}" aria-label="Ajouter ${p.name} au panier">+</button>` : ""}
          </div>
        </div>
        <div class="product-meta">
          <p class="product-cat">${p.category} · ${p.sku}</p>
          <h3 class="product-title">${p.name}</h3>
          <p class="product-price">${formatFCFA(p.price)}</p>
          <p class="product-sale-line">${formatFCFA(p.salePrice)} pendant la vente privée</p>
        </div>
      </article>
    `;
      })
      .join("");

    grid.querySelectorAll(".product-card").forEach((card) => {
      const product = products.find((p) => p.id === card.dataset.productId);
      const arch = card.querySelector(".product-arch");
      const glare = card.querySelector(".product-glare");

      card.addEventListener("mousemove", (e) => {
        if (!arch) return;
        const rect = arch.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        arch.style.transform = `rotateY(${(px - 0.5) * 14}deg) rotateX(${-(py - 0.5) * 12}deg) translateY(-4px)`;
        if (glare) {
          glare.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.42), transparent 58%)`;
        }
      });

      card.addEventListener("mouseleave", () => {
        if (arch) arch.style.transform = "rotateY(0deg) rotateX(0deg) translateY(0)";
      });

      card.addEventListener("click", (e) => {
        const quickBtn = e.target.closest("[data-quick-add]");
        if (quickBtn) {
          e.stopPropagation();
          if (product) addToCart(product, product.defaultLength);
          return;
        }
        if (product) openProductModal(product);
      });
    });
  }

  function initFilters() {
    const pills = document.getElementById("filter-pills");
    const searchInput = document.getElementById("search-input");
    pills?.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      pills.querySelectorAll(".filter-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter || "all";
      renderProductGrid();
    });
    searchInput?.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderProductGrid();
    });
  }

  // -----------------------------------------------------------
  // 5. PRISE DE RENDEZ-VOUS SALON VIP
  // -----------------------------------------------------------
  function initBooking() {
    const form = document.getElementById("booking-form");
    const serviceContainer = document.getElementById("service-options");
    const slotContainer = document.getElementById("time-slots");
    const dateInput = document.getElementById("booking-date");
    const confirmation = document.getElementById("booking-confirmation");
    if (!form) return;

    // Default tomorrow's date
    if (dateInput) {
      const tomorrow = new Date(Date.now() + 86400000);
      dateInput.value = tomorrow.toISOString().split("T")[0];
    }

    let selectedService = "Pose Lace HD & Coiffage VIP";
    let selectedServicePrice = 25000;
    let selectedTime = "10:00";

    serviceContainer?.addEventListener("click", (e) => {
      const tile = e.target.closest(".service-tile");
      if (!tile) return;
      serviceContainer.querySelectorAll(".service-tile").forEach((t) => t.classList.remove("active"));
      tile.classList.add("active");
      selectedService = tile.dataset.service;
      selectedServicePrice = Number(tile.dataset.price || 0);
    });

    slotContainer?.addEventListener("click", (e) => {
      const pill = e.target.closest(".slot-pill");
      if (!pill) return;
      slotContainer.querySelectorAll(".slot-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      selectedTime = pill.dataset.time;
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const clientName = document.getElementById("booking-name").value.trim();
      const phone = document.getElementById("booking-phone").value.trim();
      const date = dateInput.value;
      const notes = document.getElementById("booking-notes").value.trim();
      if (!clientName || !phone || !date) return;

      const rdv = {
        id: "RDV-" + Math.floor(310 + Math.random() * 680),
        clientName,
        phone,
        service: selectedService,
        price: selectedServicePrice,
        date,
        time: selectedTime,
        notes: notes || "Aucune note particulière.",
        status: "Confirmé"
      };

      appointments.unshift(rdv);
      saveState(STORAGE_KEYS.APPOINTMENTS, appointments);
      refreshAdminViews();

      confirmation.innerHTML = `<strong>Rendez-vous confirmé (${rdv.id}) !</strong><br />Merci ${clientName}, nous vous attendons le <strong>${date} à ${selectedTime}</strong> pour : <em>${selectedService}</em>.`;
      confirmation.hidden = false;
      form.reset();
      if (dateInput) dateInput.value = date;
      showToast("Rendez-vous enregistré dans l'agenda Maison Séra !");
    });
  }

  // -----------------------------------------------------------
  // 6. LE MAGAZINE SÉRA — 3D FLIPBOOK
  // -----------------------------------------------------------
  function initMagazine() {
    const book = document.getElementById("flipbook");
    const prevBtn = document.getElementById("mag-prev");
    const nextBtn = document.getElementById("mag-next");
    const counter = document.getElementById("mag-counter");
    if (!book || !magazinePages.length) return;

    let currentPage = 0;
    const total = magazinePages.length;
    const pageEls = [];

    magazinePages.forEach((pg, idx) => {
      const el = document.createElement("div");
      el.className = "mag-page";
      el.style.zIndex = String(total - idx);
      const isCover = pg.type === "cover";
      el.innerHTML = `
        <div class="mag-face mag-face-front">
          <img src="${pg.image}" alt="${pg.title}" class="mag-photo" loading="lazy" />
          <div class="mag-overlay">
            <div class="mag-top-row">
              <span>${isCover ? pg.issue : `PAGE 0${idx + 1}`}</span>
              <span>${isCover ? pg.season : "MAISON SÉRA"}</span>
            </div>
            ${isCover ? `<div class="mag-cover-title"><h3>${pg.title}</h3><span>${pg.subtitle}</span></div>` : ""}
            <div class="mag-bottom">
              ${!isCover ? `<p style="font-size:0.62rem;letter-spacing:0.2em;text-transform:uppercase;margin-bottom:4px;opacity:0.85;">${pg.kicker}</p>` : ""}
              <h4>${isCover ? pg.headline : pg.title}</h4>
              <p>${isCover ? pg.collections : pg.copy}</p>
              <button class="mag-open-product" type="button" data-mag-product="${pg.productId}">Voir la pièce</button>
            </div>
          </div>
        </div>
        <div class="mag-face mag-face-back">
          <div>
            <p style="font-size:0.65rem;letter-spacing:0.26em;text-transform:uppercase;font-family:var(--font-sans);font-style:normal;margin-bottom:10px;">MAISON SÉRA</p>
            <p>« L'art du cheveu, taillé comme un diamant. »</p>
          </div>
        </div>
      `;

      el.addEventListener("click", (e) => {
        const prodBtn = e.target.closest("[data-mag-product]");
        if (prodBtn) {
          e.stopPropagation();
          const prod = products.find((p) => p.id === prodBtn.dataset.magProduct);
          if (prod) openProductModal(prod);
          return;
        }
        if (idx === currentPage && currentPage < total - 1) goToPage(currentPage + 1);
        else if (idx < currentPage) goToPage(idx);
      });

      book.appendChild(el);
      pageEls.push(el);
    });

    function goToPage(target) {
      currentPage = Math.max(0, Math.min(total - 1, target));
      pageEls.forEach((el, idx) => {
        if (idx < currentPage) {
          el.classList.add("is-flipped");
          el.style.zIndex = String(idx + 1);
        } else {
          el.classList.remove("is-flipped");
          el.style.zIndex = String(total - idx);
        }
      });
      if (counter) counter.textContent = `${currentPage + 1} / ${total}`;
    }

    prevBtn?.addEventListener("click", () => goToPage(currentPage - 1));
    nextBtn?.addEventListener("click", () => goToPage(currentPage + 1));
    goToPage(0);
  }

  // -----------------------------------------------------------
  // 7. QUICK-VIEW MODAL, CART & CHECKOUT (PAIEMENTS + LIVRAISONS)
  // -----------------------------------------------------------
  let modalProduct = null;
  let selectedLength = "20\"";
  const cart = [];
  let selectedDelivery = "Retrait en Boutique";
  let selectedDeliveryFee = 0;
  let selectedPayment = "Airtel Money / Moov / Wave";

  function openProductModal(product) {
    const overlay = document.getElementById("product-modal");
    if (!overlay || !product) return;
    modalProduct = product;
    selectedLength = product.defaultLength;

    document.getElementById("modal-img").src = product.image;
    document.getElementById("modal-img").alt = product.name;
    document.getElementById("modal-cat").textContent = product.category;
    document.getElementById("modal-title").textContent = product.name;
    document.getElementById("modal-sku").textContent = `Code-barres : ${product.sku} · Stock : ${product.stock}`;
    document.getElementById("modal-price").textContent = formatFCFA(product.salePrice);
    document.getElementById("modal-sale-note").textContent = `Prix normal : ${formatFCFA(product.price)}`;
    document.getElementById("modal-desc").textContent = product.description;
    document.getElementById("modal-texture").textContent = product.texture;
    document.getElementById("modal-density").textContent = product.density;
    document.getElementById("modal-lace").textContent = product.lace;

    const badge = document.getElementById("modal-badge");
    badge.textContent = product.stock <= 0 ? "VENDUE" : product.badge || "";
    badge.hidden = !badge.textContent;

    const addBtn = document.getElementById("modal-add-btn");
    addBtn.disabled = product.stock <= 0;
    addBtn.textContent = product.stock <= 0 ? "PIÈCE ÉPUISÉE" : "AJOUTER À MON ÉCRIN";

    const lenContainer = document.getElementById("length-options");
    lenContainer.innerHTML = product.lengths
      .map((l) => `<button class="length-pill ${l === selectedLength ? "active" : ""}" type="button" data-length="${l}">${l}</button>`)
      .join("");

    lenContainer.querySelectorAll(".length-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        lenContainer.querySelectorAll(".length-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        selectedLength = btn.dataset.length;
      });
    });

    overlay.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeProductModal() {
    const overlay = document.getElementById("product-modal");
    if (overlay) overlay.hidden = true;
    document.body.style.overflow = "";
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }

  function addToCart(product, length) {
    if (product.stock <= 0) {
      showToast("Cette pièce vient d'être vendue.");
      return;
    }
    const existing = cart.find((i) => i.product.id === product.id && i.length === length);
    if (existing) existing.qty += 1;
    else cart.push({ product, length, qty: 1 });
    renderCart();
    showToast(`« ${product.name} » (${length}) ajoutée à votre écrin.`);
  }

  function getCartSubtotal() {
    return cart.reduce((acc, i) => acc + i.product.salePrice * i.qty, 0);
  }

  function renderCart() {
    const list = document.getElementById("cart-items");
    const badge = document.getElementById("cart-badge");
    const subtotalEl = document.getElementById("cart-subtotal");
    if (!list || !badge || !subtotalEl) return;

    const totalCount = cart.reduce((acc, i) => acc + i.qty, 0);
    badge.textContent = String(totalCount);
    badge.hidden = totalCount === 0;

    if (!cart.length) {
      list.innerHTML = `<p class="cart-empty">Votre écrin est encore vide.<br />Explorez le Salon 3D pour choisir votre pièce.</p>`;
      subtotalEl.textContent = "0 FCFA";
      return;
    }

    subtotalEl.textContent = formatFCFA(getCartSubtotal());
    list.innerHTML = cart
      .map(
        (item, idx) => `
      <div class="cart-item">
        <img src="${item.product.image}" alt="${item.product.name}" class="cart-thumb" />
        <div>
          <h4 class="cart-item-title">${item.product.name}</h4>
          <p class="cart-item-sub">${item.length} · ${formatFCFA(item.product.salePrice)}</p>
          <div class="qty-controls">
            <button type="button" data-qty-dec="${idx}">−</button>
            <span>${item.qty}</span>
            <button type="button" data-qty-inc="${idx}">+</button>
          </div>
        </div>
        <button class="cart-remove" type="button" data-remove="${idx}">Retirer</button>
      </div>
    `
      )
      .join("");

    list.querySelectorAll("[data-qty-dec]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.qtyDec);
        cart[i].qty -= 1;
        if (cart[i].qty <= 0) cart.splice(i, 1);
        renderCart();
      })
    );
    list.querySelectorAll("[data-qty-inc]").forEach((btn) =>
      btn.addEventListener("click", () => {
        cart[Number(btn.dataset.qtyInc)].qty += 1;
        renderCart();
      })
    );
    list.querySelectorAll("[data-remove]").forEach((btn) =>
      btn.addEventListener("click", () => {
        cart.splice(Number(btn.dataset.remove), 1);
        renderCart();
      })
    );
  }

  function updateCheckoutTotals() {
    const sub = getCartSubtotal();
    document.getElementById("co-items-total").textContent = formatFCFA(sub);
    document.getElementById("co-delivery-fee").textContent = selectedDeliveryFee === 0 ? "Offert" : formatFCFA(selectedDeliveryFee);
    document.getElementById("co-grand-total").textContent = formatFCFA(sub + selectedDeliveryFee);
  }

  function initCheckout() {
    const modal = document.getElementById("checkout-modal");
    const form = document.getElementById("checkout-form");
    const deliveryBox = document.getElementById("delivery-options");
    const paymentBox = document.getElementById("payment-options");

    deliveryBox?.addEventListener("click", (e) => {
      const card = e.target.closest(".option-card");
      if (!card) return;
      deliveryBox.querySelectorAll(".option-card").forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      selectedDelivery = card.dataset.delivery;
      selectedDeliveryFee = Number(card.dataset.fee || 0);
      updateCheckoutTotals();
    });

    paymentBox?.addEventListener("click", (e) => {
      const card = e.target.closest(".option-card");
      if (!card) return;
      paymentBox.querySelectorAll(".option-card").forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      selectedPayment = card.dataset.payment;
    });

    document.getElementById("checkout-close")?.addEventListener("click", () => {
      modal.hidden = true;
      document.body.style.overflow = "";
    });

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!cart.length) return;

      const buyerName = document.getElementById("co-name").value.trim();
      const buyerPhone = document.getElementById("co-phone").value.trim();
      const address = document.getElementById("co-address").value.trim();
      const orderNum = "CMD-" + Math.floor(8500 + Math.random() * 1400);

      cart.forEach((item) => {
        for (let q = 0; q < item.qty; q++) {
          sales.unshift({
            id: orderNum,
            sku: item.product.sku,
            productId: item.product.id,
            productName: item.product.name,
            length: item.length,
            buyerName,
            buyerPhone,
            price: item.product.salePrice,
            paymentMethod: selectedPayment,
            deliveryMethod: selectedDelivery,
            deliveryAddress: address,
            deliveryStatus: "En préparation",
            soldAt: nowFormatted(),
            source: "Boutique en ligne"
          });
          const prod = products.find((p) => p.id === item.product.id);
          if (prod && prod.stock > 0) prod.stock -= 1;
        }
      });

      saveState(STORAGE_KEYS.SALES, sales);
      saveState(STORAGE_KEYS.PRODUCTS, products);
      cart.length = 0;
      renderCart();
      renderProductGrid();
      refreshAdminViews();

      form.reset();
      modal.hidden = true;
      document.body.style.overflow = "";
      showToast(`Commande ${orderNum} validée ! Enregistrée dans l'Espace Gérante.`);
    });
  }

  // -----------------------------------------------------------
  // 8. ESPACE ADMINISTRATEUR & MODE SCANNER TÉLÉPHONE
  // -----------------------------------------------------------
  let html5QrInstance = null;
  let adminUnlocked = false;

  function stopCameraScanner() {
    const startBtn = document.getElementById("start-camera-btn");
    const stopBtn = document.getElementById("stop-camera-btn");
    if (html5QrInstance) {
      html5QrInstance
        .stop()
        .catch(() => {})
        .finally(() => {
          html5QrInstance = null;
          if (startBtn) startBtn.hidden = false;
          if (stopBtn) stopBtn.hidden = true;
        });
    } else {
      if (startBtn) startBtn.hidden = false;
      if (stopBtn) stopBtn.hidden = true;
    }
  }

  function handleBarcodeScan(rawCode) {
    const code = String(rawCode || "").trim().toUpperCase();
    const panel = document.getElementById("scan-result-panel");
    if (!panel || !code) return;

    const product = products.find((p) => p.sku.toUpperCase() === code || p.id.toUpperCase() === code);
    if (!product) {
      panel.innerHTML = `
        <div class="scan-empty-state">
          <span class="scan-sparkle">✕</span>
          <h4>Code inconnu : ${code}</h4>
          <p>Aucune perruque ne correspond à ce code-barres dans le catalogue Maison Séra.</p>
        </div>
      `;
      return;
    }

    const matchingSales = sales.filter((s) => s.sku.toUpperCase() === product.sku.toUpperCase());
    const isSoldOut = product.stock <= 0;

    const historyHTML = matchingSales.length
      ? `<div class="scan-history-box">
          <h5>Historique des ventes pour ce code-barres (${matchingSales.length})</h5>
          ${matchingSales
            .map(
              (s) => `
            <div class="scan-sale-record">
              <strong>Vendue à : ${s.buyerName}</strong> (${s.buyerPhone || "Client boutique"})<br />
              Prix : <strong>${formatFCFA(s.price)}</strong> · ${s.paymentMethod}<br />
              <span style="color:var(--ink-muted);font-size:0.75rem;">${s.soldAt} · ${s.deliveryMethod} (${s.deliveryStatus})</span>
            </div>
          `
            )
            .join("")}
        </div>`
      : `<div class="scan-history-box">
          <h5>Historique</h5>
          <p style="margin:0;color:var(--ink-muted);">Aucune vente enregistrée pour ce modèle pour le moment.</p>
        </div>`;

    panel.innerHTML = `
      <div class="scan-product-head">
        <img src="${product.image}" alt="${product.name}" class="scan-product-thumb" />
        <div>
          <span class="scan-status-pill ${isSoldOut ? "sold" : "in-stock"}">
            ${isSoldOut ? "VENDUE / ÉPUISÉE" : `EN STOCK (${product.stock})`}
          </span>
          <h4 style="margin:0 0 4px;font-family:var(--font-serif);font-size:1.4rem;">${product.name}</h4>
          <p style="margin:0;font-size:0.78rem;color:var(--ink-muted);">
            Code-barres : <strong>${product.sku}</strong> · ${formatFCFA(product.salePrice)}
          </p>
        </div>
      </div>

      ${historyHTML}

      <form id="scan-mark-sold-form" class="scan-sell-form">
        <strong style="font-size:0.84rem;color:var(--ink);">Qualifier cette pièce comme VENDUE :</strong>
        <input id="scan-buyer-name" type="text" class="luxury-input" placeholder="Nom de l'acheteuse (ex : Nadine Mba)" required />
        <div class="form-row-2">
          <input id="scan-buyer-phone" type="tel" class="luxury-input" placeholder="Téléphone (optionnel)" />
          <input id="scan-sale-price" type="number" class="luxury-input" value="${product.salePrice}" required />
        </div>
        <select id="scan-payment-method" class="luxury-input">
          <option value="Espèces Boutique">Espèces Boutique</option>
          <option value="Airtel Money / Moov / Wave">Airtel Money / Moov / Wave</option>
          <option value="Carte Bancaire">Carte Bancaire</option>
        </select>
        <button type="submit" class="btn btn-primary full-width">VALIDER COMME VENDUE</button>
      </form>
    `;

    document.getElementById("scan-mark-sold-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const buyerName = document.getElementById("scan-buyer-name").value.trim();
      const buyerPhone = document.getElementById("scan-buyer-phone").value.trim() || "En boutique";
      const price = Number(document.getElementById("scan-sale-price").value || product.salePrice);
      const paymentMethod = document.getElementById("scan-payment-method").value;

      sales.unshift({
        id: "SCN-" + Math.floor(1000 + Math.random() * 8999),
        sku: product.sku,
        productId: product.id,
        productName: product.name,
        length: product.defaultLength,
        buyerName,
        buyerPhone,
        price,
        paymentMethod,
        deliveryMethod: "Remise en main propre",
        deliveryAddress: "Showroom Maison Séra",
        deliveryStatus: "Livrée",
        soldAt: nowFormatted(),
        source: "Scanner Téléphone"
      });

      if (product.stock > 0) product.stock -= 1;
      saveState(STORAGE_KEYS.SALES, sales);
      saveState(STORAGE_KEYS.PRODUCTS, products);

      renderProductGrid();
      refreshAdminViews();
      handleBarcodeScan(product.sku);
      showToast(`Vente enregistrée : ${product.name} vendue à ${buyerName} !`);
    });
  }

  function refreshAdminViews() {
    // KPIs
    const totalRev = sales.reduce((acc, s) => acc + Number(s.price || 0), 0);
    const totalStock = products.reduce((acc, p) => acc + Math.max(0, Number(p.stock || 0)), 0);
    const revEl = document.getElementById("kpi-revenue");
    const soldEl = document.getElementById("kpi-sold");
    const rdvEl = document.getElementById("kpi-rdv");
    const stockEl = document.getElementById("kpi-stock");
    if (revEl) revEl.textContent = formatFCFA(totalRev);
    if (soldEl) soldEl.textContent = String(sales.length);
    if (rdvEl) rdvEl.textContent = String(appointments.length);
    if (stockEl) stockEl.textContent = String(totalStock);

    // Quick test SKU chips
    const chips = document.getElementById("quick-sku-chips");
    if (chips) {
      chips.innerHTML = products
        .slice(0, 6)
        .map((p) => `<button type="button" class="sku-chip" data-test-sku="${p.sku}">${p.sku}</button>`)
        .join("");
      chips.querySelectorAll("[data-test-sku]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sku = btn.dataset.testSku;
          const inp = document.getElementById("manual-sku-input");
          if (inp) inp.value = sku;
          handleBarcodeScan(sku);
        });
      });
    }

    // Sales Table
    const tbody = document.getElementById("admin-sales-tbody");
    if (tbody) {
      tbody.innerHTML = sales
        .map(
          (s, idx) => `
        <tr>
          <td><strong>${s.id}</strong><br /><span style="font-size:0.72rem;color:var(--ink-muted);">${s.soldAt}</span></td>
          <td><strong>${s.productName}</strong><br /><span style="font-size:0.72rem;color:var(--accent);">${s.sku} · ${s.length}</span></td>
          <td>${s.buyerName}<br /><span style="font-size:0.72rem;color:var(--ink-muted);">${s.buyerPhone}</span></td>
          <td><strong>${formatFCFA(s.price)}</strong></td>
          <td>${s.paymentMethod}<br /><span style="font-size:0.7rem;color:var(--ink-muted);">${s.source}</span></td>
          <td>${s.deliveryMethod}<br /><span style="font-size:0.7rem;color:var(--ink-muted);">${s.deliveryAddress}</span></td>
          <td>
            <select class="status-select" data-sale-status="${idx}">
              <option value="En préparation" ${s.deliveryStatus === "En préparation" ? "selected" : ""}>En préparation</option>
              <option value="En cours de livraison" ${s.deliveryStatus === "En cours de livraison" ? "selected" : ""}>En livraison</option>
              <option value="Livrée" ${s.deliveryStatus === "Livrée" ? "selected" : ""}>Livrée ✓</option>
            </select>
          </td>
        </tr>
      `
        )
        .join("");

      tbody.querySelectorAll("[data-sale-status]").forEach((sel) => {
        sel.addEventListener("change", () => {
          sales[Number(sel.dataset.saleStatus)].deliveryStatus = sel.value;
          saveState(STORAGE_KEYS.SALES, sales);
          showToast("Statut de livraison mis à jour.");
        });
      });
    }

    // Stock & Barcode labels
    const stockGrid = document.getElementById("admin-stock-grid");
    if (stockGrid) {
      stockGrid.innerHTML = products
        .map(
          (p) => `
        <div class="barcode-card">
          <div class="barcode-card-top">
            <img src="${p.image}" alt="${p.name}" class="barcode-thumb" />
            <div>
              <strong style="font-family:var(--font-serif);font-size:1.05rem;">${p.name}</strong>
              <p style="margin:2px 0 0;font-size:0.74rem;color:var(--ink-muted);">
                ${formatFCFA(p.salePrice)} · Stock : <strong>${p.stock}</strong>
              </p>
            </div>
          </div>
          <div class="barcode-svg-wrap">
            <svg class="jsbarcode-el" data-sku="${p.sku}"></svg>
          </div>
          <div class="barcode-actions">
            <button type="button" data-open-scan="${p.sku}">Scanner ce code</button>
            <button type="button" data-restock="${p.id}">+1 Stock</button>
          </div>
        </div>
      `
        )
        .join("");

      if (window.JsBarcode) {
        stockGrid.querySelectorAll(".jsbarcode-el").forEach((svg) => {
          try {
            window.JsBarcode(svg, svg.dataset.sku, {
              format: "CODE128",
              lineColor: "#1e1217",
              width: 1.4,
              height: 40,
              displayValue: true,
              fontSize: 11,
              margin: 2
            });
          } catch (_) {}
        });
      }

      stockGrid.querySelectorAll("[data-open-scan]").forEach((btn) => {
        btn.addEventListener("click", () => {
          switchAdminTab("scanner");
          handleBarcodeScan(btn.dataset.openScan);
        });
      });

      stockGrid.querySelectorAll("[data-restock]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const prod = products.find((p) => p.id === btn.dataset.restock);
          if (prod) {
            prod.stock += 1;
            saveState(STORAGE_KEYS.PRODUCTS, products);
            renderProductGrid();
            refreshAdminViews();
            showToast(`Stock réapprovisionné pour ${prod.name}.`);
          }
        });
      });
    }

    // Appointments list
    const rdvList = document.getElementById("admin-rdv-list");
    if (rdvList) {
      rdvList.innerHTML = appointments
        .map(
          (r, idx) => `
        <div class="rdv-item-card">
          <div class="rdv-item-head">
            <span class="scan-status-pill ${r.status === "Terminé" ? "sold" : "in-stock"}">${r.status}</span>
            <span style="font-size:0.76rem;color:var(--ink-muted);">${r.id} · ${r.date} à ${r.time}</span>
          </div>
          <h5>${r.clientName}</h5>
          <p style="margin:0;font-size:0.84rem;color:var(--accent);font-weight:600;">${r.service} ${r.price ? `· ${formatFCFA(r.price)}` : "· Offert"}</p>
          <p style="margin:0;font-size:0.8rem;color:var(--ink-muted);">Tél : ${r.phone} — ${r.notes}</p>
          <button type="button" class="btn btn-rose-soft" style="padding:8px 14px;font-size:0.66rem;margin-top:6px;" data-toggle-rdv="${idx}">
            ${r.status === "Confirmé" ? "Marquer comme terminé" : "Remettre en confirmé"}
          </button>
        </div>
      `
        )
        .join("");

      rdvList.querySelectorAll("[data-toggle-rdv]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const r = appointments[Number(btn.dataset.toggleRdv)];
          r.status = r.status === "Confirmé" ? "Terminé" : "Confirmé";
          saveState(STORAGE_KEYS.APPOINTMENTS, appointments);
          refreshAdminViews();
        });
      });
    }
  }

  function switchAdminTab(tabName) {
    document.querySelectorAll(".admin-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.adminTab === tabName);
    });
    document.querySelectorAll(".admin-tab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `tab-${tabName}`);
    });
    if (tabName !== "scanner") stopCameraScanner();
    if (tabName === "stock") refreshAdminViews();
  }

  function initAdmin() {
    const adminModal = document.getElementById("admin-modal");
    const loginBox = document.getElementById("admin-login");
    const dashBox = document.getElementById("admin-dashboard");

    const openAdmin = () => {
      adminModal.hidden = false;
      document.body.style.overflow = "hidden";
      if (adminUnlocked) {
        loginBox.hidden = true;
        dashBox.hidden = false;
        refreshAdminViews();
      }
    };

    const closeAdmin = () => {
      stopCameraScanner();
      adminModal.hidden = true;
      document.body.style.overflow = "";
    };

    document.getElementById("admin-toggle")?.addEventListener("click", openAdmin);
    document.getElementById("footer-admin-btn")?.addEventListener("click", openAdmin);
    document.getElementById("drawer-admin-btn")?.addEventListener("click", () => {
      document.getElementById("nav-drawer")?.classList.remove("is-open");
      document.getElementById("nav-backdrop").hidden = true;
      openAdmin();
    });
    document.getElementById("admin-close")?.addEventListener("click", closeAdmin);

    document.getElementById("admin-pin-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const pin = document.getElementById("admin-pin-input").value.trim();
      if (pin === "2026" || pin === "0000") {
        adminUnlocked = true;
        loginBox.hidden = true;
        dashBox.hidden = false;
        refreshAdminViews();
        showToast("Bienvenue dans l'Espace Gérante Maison Séra.");
      } else {
        showToast("Code PIN incorrect (code démo : 2026).");
      }
    });

    document.querySelectorAll(".admin-tab").forEach((tab) => {
      tab.addEventListener("click", () => switchAdminTab(tab.dataset.adminTab));
    });

    document.getElementById("manual-scan-btn")?.addEventListener("click", () => {
      const code = document.getElementById("manual-sku-input").value;
      handleBarcodeScan(code);
    });

    document.getElementById("start-camera-btn")?.addEventListener("click", async () => {
      const startBtn = document.getElementById("start-camera-btn");
      const stopBtn = document.getElementById("stop-camera-btn");
      if (!window.Html5Qrcode) {
        showToast("Module caméra en cours de chargement, utilisez la saisie manuelle ou réessayez.");
        return;
      }
      try {
        document.getElementById("qr-reader").innerHTML = "";
        html5QrInstance = new window.Html5Qrcode("qr-reader");
        startBtn.hidden = true;
        stopBtn.hidden = false;
        await html5QrInstance.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 240, height: 140 } },
          (decodedText) => {
            handleBarcodeScan(decodedText);
            showToast(`Code-barres détecté : ${decodedText}`);
            stopCameraScanner();
          },
          () => {}
        );
      } catch (err) {
        showToast("Caméra non autorisée sur cet appareil — utilisez la saisie ou les codes de test.");
        stopCameraScanner();
      }
    });

    document.getElementById("stop-camera-btn")?.addEventListener("click", stopCameraScanner);
  }

  // -----------------------------------------------------------
  // 9. DRAWERS & MODAL WIRING
  // -----------------------------------------------------------
  function initDrawersAndModal() {
    const navDrawer = document.getElementById("nav-drawer");
    const navBackdrop = document.getElementById("nav-backdrop");
    const cartDrawer = document.getElementById("cart-drawer");
    const cartBackdrop = document.getElementById("cart-backdrop");
    const checkoutModal = document.getElementById("checkout-modal");

    const openNav = () => { navDrawer.classList.add("is-open"); navBackdrop.hidden = false; };
    const closeNav = () => { navDrawer.classList.remove("is-open"); navBackdrop.hidden = true; };
    const openCart = () => { cartDrawer.classList.add("is-open"); cartBackdrop.hidden = false; };
    const closeCart = () => { cartDrawer.classList.remove("is-open"); cartBackdrop.hidden = true; };

    document.getElementById("menu-toggle")?.addEventListener("click", openNav);
    document.getElementById("nav-close")?.addEventListener("click", closeNav);
    navBackdrop?.addEventListener("click", closeNav);
    navDrawer?.querySelectorAll("a.drawer-link").forEach((l) => l.addEventListener("click", closeNav));

    document.getElementById("cart-toggle")?.addEventListener("click", openCart);
    document.getElementById("cart-close")?.addEventListener("click", closeCart);
    cartBackdrop?.addEventListener("click", closeCart);

    document.getElementById("modal-close")?.addEventListener("click", closeProductModal);
    document.getElementById("product-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "product-modal") closeProductModal();
    });

    document.getElementById("modal-add-btn")?.addEventListener("click", () => {
      if (!modalProduct) return;
      addToCart(modalProduct, selectedLength);
      closeProductModal();
      openCart();
    });

    document.getElementById("open-checkout-btn")?.addEventListener("click", () => {
      if (!cart.length) {
        showToast("Ajoutez d'abord une perruque à votre écrin.");
        return;
      }
      closeCart();
      updateCheckoutTotals();
      checkoutModal.hidden = false;
      document.body.style.overflow = "hidden";
    });
  }

  // -----------------------------------------------------------
  // BOOTSTRAP
  // -----------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    initPreloader();
    initAmbientSparkles();
    initCountdown();
    initHeroTilt();
    initSalon3D();
    initFilters();
    renderProductGrid();
    initBooking();
    initMagazine();
    initCheckout();
    initAdmin();
    initDrawersAndModal();
    renderCart();
  });
})();
