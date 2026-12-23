const CONFIG = {
  whatsappNumber: "5491158266751",
  phoneNumber: "5491158266751",
  whatsappGreeting: "Hola, vengo de ZuniKeller.",
  apiUrl: "https://motozuni.com/api/motos",
  fallbackUrl: "./motos.json",
};

// La API en vivo no siempre trae precio: lo completamos a mano por urlSlug
// para que el precio se muestre siempre, venga la data de la API o del fallback.
const PRICES = {
  "crono-110-eco": 1400000,
  "crono-110-full": 1550000,
  "crono-125-tuning": 1550000,
  "miracle-150": 2500000,
  "stratus-150": 1800000,
  "stratus-150-full": 2100000,
  "sygnus-150": 2300000,
  "miracle-200": 2900000,
  "quasar-250": 5000000,
  "exotic-150": 2500000,
};

// Modelos que la API ya trae (foto, specs) pero que todavía no tienen
// ficha de detalle propia en el sitio: se muestran sin link a modelos/<slug>.
const NO_DETAIL_PAGE = new Set(["exotic-150"]);

document.addEventListener("DOMContentLoaded", () => {
  setActiveNavLink();
  setupHeaderAutoHide();
  smoothScrollOnArrival();
  setupMobileMenu();
  setupSubmenus();
  setupHeroVideo();
  setupLinesAccordion();
  setupProductToggles();
  wireFixedActions();

  const catalogRoot = document.getElementById("catalogList");
  if (catalogRoot) {
    initCatalog(catalogRoot);
  }

  const heroCarousel = document.getElementById("heroCarousel");
  if (heroCarousel) {
    initHeroCarousel(heroCarousel);
  }

  const leadForm = document.getElementById("leadForm");
  if (leadForm) {
    initLeadForm(leadForm);
  }

  const branchSearch = document.getElementById("branchSearch");
  if (branchSearch) {
    initBranchSearch(branchSearch);
  }

  const modelGallery = document.querySelector(".model-gallery");
  if (modelGallery) {
    initModelGallery(modelGallery);
  }
});

// Solo en celular (misma medida que el menú hamburguesa): el header queda
// arriba al empezar, se esconde al bajar y vuelve al subir. Al saltar a un
// #ancla hacia abajo se esconde solo y la sección queda pegada arriba.
// En escritorio queda siempre visible y --header-h corre los saltos a #anclas
// para que no queden tapados.
function setupHeaderAutoHide() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const mobile = window.matchMedia("(max-width: 980px)");
  const trackHeight = () => document.documentElement.style.setProperty("--header-h", `${header.offsetHeight}px`);
  trackHeight();
  if ("ResizeObserver" in window) new ResizeObserver(trackHeight).observe(header);
  else window.addEventListener("resize", trackHeight);
  const menu = document.getElementById("mainMenu");
  const THRESHOLD = 6;
  let lastY = window.scrollY;
  let ticking = false;

  const setHidden = (hidden) => header.classList.toggle("is-hidden", hidden);

  const update = () => {
    ticking = false;
    const y = Math.max(window.scrollY, 0);
    header.classList.toggle("is-scrolled", y > 0);
    if (!mobile.matches || (menu && menu.classList.contains("is-open"))) {
      setHidden(false);
    } else if (y <= header.offsetHeight) {
      setHidden(false);
    } else if (y > lastY + THRESHOLD) {
      setHidden(true);
    } else if (y < lastY - THRESHOLD) {
      setHidden(false);
    } else {
      return; // movimiento mínimo: no actualizamos lastY para acumular
    }
    lastY = y;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });

  // Si alguien navega con teclado y el foco entra al header, que se vea.
  header.addEventListener("focusin", () => setHidden(false));

  mobile.addEventListener("change", () => { if (!mobile.matches) setHidden(false); });

  // Al cargar con un #ancla (p. ej. desde una ficha) arranca escondido.
  if (mobile.matches && window.scrollY > header.offsetHeight) setHidden(true);
  header.classList.toggle("is-scrolled", window.scrollY > 0);
}

// Links del tipo /contacto#ir-formulario: la página abre arriba (el navegador
// no salta porque no existe un id "ir-formulario") y después baja con scroll
// suave hasta #formulario. Al final la dirección queda como /contacto#formulario.
function smoothScrollOnArrival() {
  const match = window.location.hash.match(/^#ir-([\w-]+)$/);
  if (!match) return;
  const target = document.getElementById(match[1]);
  if (!target) return;
  history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${match[1]}`);
  setTimeout(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, 350);
}

function initModelGallery(gallery) {
  const mainImg = gallery.querySelector(".model-gallery-main img");
  const thumbs = Array.from(gallery.querySelectorAll(".model-gallery-thumbs img"));
  if (!mainImg || !thumbs.length) return;

  // La foto principal cuenta como slide 0; cada thumbnail es slide 1..n.
  const slides = [{ src: mainImg.src, alt: mainImg.alt }, ...thumbs.map((t) => ({ src: t.src, alt: t.alt }))];
  let current = 0;

  function paint(index) {
    current = ((index % slides.length) + slides.length) % slides.length;
    const slide = slides[current];
    mainImg.src = slide.src;
    mainImg.alt = slide.alt;
    thumbs.forEach((t, i) => t.classList.toggle("active", i === current - 1));
  }

  thumbs.forEach((thumb, i) => {
    thumb.addEventListener("click", () => paint(i + 1));
  });

  gallery.querySelectorAll("[data-gallery-dir]").forEach((btn) => {
    btn.addEventListener("click", () => paint(current + Number(btn.dataset.galleryDir)));
  });
}

function initBranchSearch(input) {
  const grid = document.getElementById("branchGrid");
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll(".branch-card"));
  const emptyMessage = document.getElementById("branchEmpty");

  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    let visibleCount = 0;
    cards.forEach((card) => {
      const matches = !query || (card.dataset.search || "").includes(query);
      card.style.display = matches ? "" : "none";
      if (matches) visibleCount += 1;
    });
    if (emptyMessage) {
      emptyMessage.style.display = visibleCount === 0 ? "" : "none";
    }
  });
}

function initLeadForm(form) {
  // Si llega desde una ficha (/credito?modelo=crono-110-eco), el modelo ya viene elegido.
  const slug = new URLSearchParams(window.location.search).get("modelo");
  const preset = slug && form.modelo && form.modelo.querySelector(`option[data-slug="${CSS.escape(slug)}"]`);
  if (preset) preset.selected = true;

  // Lista propia de modelos en Crédito y Contacto (ver enhanceModelSelect).
  const modelList = form.modelo && form.modelo.dataset.enhance === "list" ? enhanceModelSelect(form.modelo) : null;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (modelList && !form.modelo.value) {
      modelList.showError("Elegí un modelo para seguir.");
      return;
    }

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (!CONFIG.whatsappNumber) {
      return;
    }

    const intro = form.dataset.intro || CONFIG.whatsappGreeting;
    const message = [
      intro,
      `Nombre: ${form.nombre.value.trim()} ${form.apellido.value.trim()}`,
      `Teléfono: ${form.telefono.value.trim()}`,
      `Localidad: ${form.localidad.value.trim()}`,
      `Modelo de interés: ${form.modelo.value}`,
    ].join("\n");

    window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank");
    form.reset();
    if (modelList) modelList.refresh();
  });
}

// Íconos de línea para la lista de modelos (trazo, toman el color del texto).
// Cada uno dibuja la silueta típica: cub (cuadro bajo y escudo), naked (tanque
// y motor a la vista), scooter (ruedas chicas y piso plano) y on-off (ruedas
// grandes, suspensión alta y guardabarros elevado).
const LINE_ICONS = {
  cub: '<circle cx="10" cy="23" r="5.2"/><circle cx="38" cy="23" r="5.2"/><path fill="currentColor" stroke="none" d="M4.5 17.5C5 14 7.5 12.5 11 12.5h11.5c1.6 0 2.4 1.2 1.8 2.6L23.6 17c-3.2.2-5.4 1.6-6.8 4H12c-2.2-1.9-4.6-3-7.5-3.5z"/><path fill="currentColor" stroke="none" d="M27.4 21.5c-.6-4.3 1-8 4.2-10.6l1.7 1.1c-2.6 2.6-3.7 5.6-3.3 9.5z"/><path d="M16.5 21.5h11"/><path d="M32.5 10.5L38 23"/><path d="M29.5 8h6"/>',
  naked: '<circle cx="10" cy="23" r="5.2"/><circle cx="38" cy="23" r="5.2"/><path fill="currentColor" stroke="none" d="M16.5 13.5c1.4-3 4.2-4.6 8.2-4.6l4.3.8c.9 1.7.5 3.5-1 4.8H17.5z"/><path fill="currentColor" stroke="none" d="M6.5 12.5c.6-1 1.8-1.4 3.6-1.4h7.6l-.8 2.4H7.5z"/><path fill="currentColor" stroke="none" d="M18.5 16h8.5l-1.2 6h-6.2z"/><path d="M10 23l5.5-9"/><path d="M10 23h9"/><path d="M31.5 9.5L38 23"/><circle fill="currentColor" stroke="none" cx="33.6" cy="11.4" r="2.3"/><path d="M28.5 6.5l5 1"/>',
  scooter: '<circle cx="11" cy="24" r="4.4"/><circle cx="37" cy="24" r="4.4"/><path fill="currentColor" stroke="none" d="M3.8 21.5c-.2-5.6 3-9 8.6-9.3H20c2 0 3.2 1.2 3.2 3.2v6.1z"/><path fill="currentColor" stroke="none" d="M7.6 11.2c.6-1.6 2.2-2.4 4.6-2.4h7.6c.9.4 1 1.6.3 2.4z"/><path fill="currentColor" stroke="none" d="M22.5 19.8h8.2v1.9h-8.2z"/><path fill="currentColor" stroke="none" d="M28.8 21.6c-.3-5.2 1.2-9.6 4.6-13l1.8 1c-2.6 3.3-3.6 7.2-3.4 12z"/><path d="M34.3 9.5l2.7 14.5"/><path d="M31.5 6.8h6"/>',
  onoff: '<circle cx="9" cy="22" r="6"/><circle cx="39" cy="22" r="6"/><circle cx="9" cy="22" r="7.4" stroke-width="1.2" stroke-dasharray="1.6 1.4"/><circle cx="39" cy="22" r="7.4" stroke-width="1.2" stroke-dasharray="1.6 1.4"/><path fill="currentColor" stroke="none" d="M7.5 9.6l14.2-1.7.9 1.6L8.3 11.4z"/><path fill="currentColor" stroke="none" d="M20.8 8.2l8-1.6 1.3 2.6-6.6 2.3z"/><path fill="currentColor" stroke="none" d="M17 14h8l-1.2 5.2h-5.6z"/><path d="M9 22l5.5-10.5 4 2.5"/><path d="M31 4.5L39 22"/><path fill="currentColor" stroke="none" d="M32 10.4l9.2 1.6-.4 1.6-9.2-1.4z"/><path d="M28 3.6l6 1"/>',
  none: '<circle cx="24" cy="15" r="10"/><path d="M20.5 12a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3"/><path d="M24 20.5v.5"/>',
};
const LINE_ICON_BY_GROUP = { cub: "cub", naked: "naked", scooter: "scooter", "on-off": "onoff" };
const lineIcon = (key) =>
  `<svg class="ml-img" viewBox="0 0 48 30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINE_ICONS[key] || LINE_ICONS.none}</svg>`;

// Convierte un <select> en una lista propia agrupada por línea (con ícono de
// la línea). El <select> original queda oculto y sigue guardando el valor, así
// el envío por WhatsApp no cambia. En celular la lista se abre como hoja inferior.
function enhanceModelSelect(select) {
  const field = select.closest(".form-field");
  const label = field && field.querySelector(`label[for="${select.id}"]`);
  const uid = `ml-${select.id}`;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const placeholder = (select.querySelector('option[value=""]') || {}).textContent || "Elegí un modelo";

  const optionHtml = (opt, iconKey) => {
    const slug = opt.dataset.slug || "";
    const name = opt.textContent.replace(/^Keller\s+/, "");
    const media = lineIcon(iconKey);
    return `<li class="ml-opt" role="option" id="${uid}-${slug || "otro"}" data-v="${esc(opt.value)}" aria-selected="false">
      ${media}<span class="ml-name">${esc(name)}</span>
      <svg class="ml-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></li>`;
  };

  let listHtml = "";
  [...select.children].forEach((node) => {
    if (node.tagName === "OPTGROUP") {
      const iconKey = LINE_ICON_BY_GROUP[node.label.toLowerCase()] || "none";
      listHtml += `<li class="ml-group" role="presentation">${esc(node.label)}</li>` + [...node.children].map((o) => optionHtml(o, iconKey)).join("");
    } else if (node.value) {
      listHtml += `<li class="ml-group" role="presentation">¿Dudás?</li>` + optionHtml(node, "none");
    }
  });

  const labelId = label ? (label.id || (label.id = `${uid}-label`)) : "";
  const wrap = document.createElement("div");
  wrap.className = "ml";
  wrap.innerHTML = `
    <button type="button" class="ml-btn" id="${uid}-btn" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="${labelId} ${uid}-btn">
      <span class="ml-value is-placeholder">${esc(placeholder)}</span>
      <svg class="ml-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <div class="ml-backdrop" hidden></div>
    <div class="ml-pop" hidden>
      <div class="ml-head"><b>${esc(label ? label.textContent : placeholder)}</b><button type="button" class="ml-close" aria-label="Cerrar">×</button></div>
      <ul class="ml-list" role="listbox" tabindex="-1" ${labelId ? `aria-labelledby="${labelId}"` : ""}>${listHtml}</ul>
      <div class="ml-foot"><button type="button" class="ml-done">Listo</button></div>
    </div>
    <p class="ml-error" aria-live="polite"></p>`;

  select.hidden = true;
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");
  select.after(wrap);

  const btn = wrap.querySelector(".ml-btn");
  const value = wrap.querySelector(".ml-value");
  const pop = wrap.querySelector(".ml-pop");
  const backdrop = wrap.querySelector(".ml-backdrop");
  const list = wrap.querySelector(".ml-list");
  const error = wrap.querySelector(".ml-error");
  const opts = [...list.querySelectorAll(".ml-opt")];
  let active = -1;
  let typed = "";
  let typedTimer = 0;

  const setActive = (i) => {
    opts.forEach((o) => o.classList.remove("is-active"));
    active = Math.max(0, Math.min(i, opts.length - 1));
    opts[active].classList.add("is-active");
    list.setAttribute("aria-activedescendant", opts[active].id);
    opts[active].scrollIntoView({ block: "nearest" });
  };

  const refresh = () => {
    const v = select.value;
    opts.forEach((o) => o.setAttribute("aria-selected", String(o.dataset.v === v)));
    value.textContent = v || placeholder;
    value.classList.toggle("is-placeholder", !v);
  };

  const clearError = () => {
    error.textContent = "";
    btn.classList.remove("is-invalid");
  };

  const open = () => {
    if (!pop.hidden) return;
    pop.hidden = false;
    backdrop.hidden = false;
    wrap.classList.add("is-open");
    document.body.classList.add("model-list-open");
    // En escritorio, si abajo no entra la lista (p. ej. formulario al final
    // de la página), se abre hacia arriba.
    wrap.classList.remove("opens-up");
    if (window.innerWidth > 600) {
      const r = btn.getBoundingClientRect();
      const below = window.innerHeight - r.bottom;
      if (below < pop.offsetHeight + 16 && r.top > below) wrap.classList.add("opens-up");
    }
    btn.setAttribute("aria-expanded", "true");
    const current = opts.findIndex((o) => o.dataset.v === select.value);
    setActive(current >= 0 ? current : 0);
    list.focus({ preventScroll: true });
  };

  const close = (refocus = true) => {
    if (pop.hidden) return;
    pop.hidden = true;
    backdrop.hidden = true;
    wrap.classList.remove("is-open");
    document.body.classList.remove("model-list-open");
    btn.setAttribute("aria-expanded", "false");
    if (refocus) btn.focus({ preventScroll: true });
  };

  const choose = (i) => {
    select.value = opts[i].dataset.v;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    refresh();
    clearError();
    close();
  };

  btn.addEventListener("click", () => (pop.hidden ? open() : close()));
  btn.addEventListener("keydown", (e) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      open();
    }
  });
  if (label) label.addEventListener("click", (e) => { e.preventDefault(); btn.focus(); });
  backdrop.addEventListener("click", () => close());
  wrap.querySelector(".ml-close").addEventListener("click", () => close());
  wrap.querySelector(".ml-done").addEventListener("click", () => close());
  document.addEventListener("pointerdown", (e) => {
    if (!pop.hidden && !wrap.contains(e.target)) close(false);
  });

  opts.forEach((o, i) => {
    o.addEventListener("pointermove", () => { if (active !== i) setActive(i); });
    o.addEventListener("click", () => choose(i));
  });

  list.addEventListener("keydown", (e) => {
    const k = e.key;
    if (k === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (k === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (k === "Home") { e.preventDefault(); setActive(0); }
    else if (k === "End") { e.preventDefault(); setActive(opts.length - 1); }
    else if (k === "Enter" || k === " ") { e.preventDefault(); choose(active); }
    else if (k === "Escape") { e.preventDefault(); close(); }
    else if (k === "Tab") { close(false); }
    else if (k.length === 1 && /\S/.test(k)) {
      // Salta al modelo que empieza con lo que se escribe (p. ej. "sy" → Sygnus).
      clearTimeout(typedTimer);
      typed += k.toLowerCase();
      typedTimer = setTimeout(() => { typed = ""; }, 600);
      const start = typed.length === 1 ? active + 1 : active;
      const order = [...opts.slice(start), ...opts.slice(0, start)];
      const hit = order.find((o) => o.querySelector(".ml-name").textContent.toLowerCase().startsWith(typed));
      if (hit) setActive(opts.indexOf(hit));
    }
  });

  if (select.form) select.form.addEventListener("reset", () => setTimeout(() => { refresh(); clearError(); }));
  refresh();

  return {
    refresh,
    showError(message) {
      error.textContent = message;
      btn.classList.add("is-invalid");
      btn.focus();
    },
  };
}

async function loadFeaturedMotos() {
  let motos;
  try {
    motos = await fetchMotos(CONFIG.apiUrl);
  } catch (err) {
    motos = await fetchMotos(CONFIG.fallbackUrl);
  }
  return motos
    .filter((m) => (m.brand || "").trim().toLowerCase() === "keller")
    .map((m) => {
      const urlSlug = m.urlSlug || slugify(`${m.model || ""} ${m.version || ""}`);
      return { ...m, price: m.price || PRICES[urlSlug] };
    });
}

// Preferimos siempre una foto de costado (perfil): la API puede traer las
// imágenes en cualquier orden y una foto de frente se ve rota en el hero y
// en las cards, que están recortadas para una moto vista de perfil.
function pickPreferredImage(images) {
  if (!Array.isArray(images) || !images.length) return null;
  const priority = ["PDER", "PIZQ", "SPDER"];
  for (const pos of priority) {
    const match = images.find((img) => (img.position || "").toUpperCase() === pos);
    if (match) return match;
  }
  return images[0];
}

function initHeroCarousel(container) {
  const eyebrowEl = container.querySelector(".hero-eyebrow");
  const titleEl = container.querySelector(".hero-text .hero-title");
  const subEl = container.querySelector(".hero-sub");
  const imageEl = container.querySelector(".hero-image");
  const dotsWrap = container.querySelector(".hero-dots");
  const arrowsWrap = container.querySelector(".hero-arrows");

  if (arrowsWrap) {
    arrowsWrap.style.visibility = "hidden";
  }

  let slides = [];
  let current = 0;
  let timer = null;

  function paint(index) {
    const slide = slides[index];
    if (!slide) return;
    current = index;
    container.classList.add("hero-fade");
    setTimeout(() => {
      eyebrowEl.textContent = slide.eyebrow;
      titleEl.textContent = slide.title;
      subEl.textContent = slide.sub;
      if (slide.image) {
        imageEl.src = slide.image;
        imageEl.alt = slide.title;
        imageEl.hidden = false;
      } else {
        imageEl.hidden = true;
      }
      container.classList.remove("hero-fade");
    }, 220);

    dotsWrap.querySelectorAll("button").forEach((btn, i) => {
      btn.classList.toggle("active", i === index);
    });
  }

  function goTo(index) {
    const next = ((index % slides.length) + slides.length) % slides.length;
    paint(next);
    resetTimer();
  }

  function resetTimer() {
    if (timer) clearInterval(timer);
    if (slides.length > 1) {
      timer = setInterval(() => goTo(current + 1), 6000);
    }
  }

  loadFeaturedMotos()
    .then((motos) => {
      if (!motos.length) return;

      slides = motos.slice(0, 5).map((m) => {
        const primary = pickPreferredImage(m.images);
        return {
          eyebrow: `Modelo destacado · ${m.segment || m.type || "Keller"}`,
          title: `Keller ${m.model || ""} ${m.version || ""}`.trim(),
          sub: m.shortDescription || "",
          image: primary ? primary.url : "",
        };
      });

      dotsWrap.innerHTML = slides
        .map((_, i) => `<button aria-label="Ver modelo ${i + 1}"></button>`)
        .join("");
      dotsWrap.querySelectorAll("button").forEach((btn, i) => {
        btn.addEventListener("click", () => goTo(i));
      });

      if (slides.length > 1 && arrowsWrap) {
        arrowsWrap.querySelectorAll(".hero-arrow").forEach((btn) => {
          btn.addEventListener("click", () => goTo(current + Number(btn.dataset.dir)));
        });
        arrowsWrap.style.visibility = "visible";
      }

      paint(0);
      resetTimer();

      container.addEventListener("mouseenter", () => timer && clearInterval(timer));
      container.addEventListener("mouseleave", resetTimer);
    })
    .catch(() => {
      // Se conserva el contenido estático por defecto del hero.
    });
}

function setupProductToggles() {
  // El detalle usa hidden="until-found": queda oculto, pero la búsqueda del
  // navegador (Ctrl+F) y los enlaces de Google que resaltan texto lo abren solos.
  const syncButton = (extra) => {
    const btn = extra.previousElementSibling;
    if (!btn || !btn.classList.contains("product-toggle")) return;
    const open = !extra.hasAttribute("hidden");
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "Mostrar menos" : "Mostrar más";
  };

  // Delegado en document para cubrir tarjetas estáticas y las que renderiza el catálogo.
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".product-toggle");
    if (!btn) return;
    const extra = btn.nextElementSibling;
    if (!extra || !extra.classList.contains("product-extra")) return;
    if (extra.hasAttribute("hidden")) {
      extra.removeAttribute("hidden");
    } else {
      extra.setAttribute("hidden", "until-found");
    }
    syncButton(extra);
  });

  // El navegador quita el hidden al encontrar texto adentro: actualizamos el botón.
  document.addEventListener(
    "beforematch",
    (e) => {
      if (e.target.classList && e.target.classList.contains("product-extra")) {
        setTimeout(() => syncButton(e.target), 0);
      }
    },
    true
  );
}

function setupLinesAccordion() {
  const root = document.getElementById("linesAccordion");
  if (!root) return;
  const panels = [...root.querySelectorAll(".line-panel")];
  const hoverQuery = window.matchMedia("(hover: hover) and (min-width: 861px)");

  const activate = (panel) => {
    panels.forEach((p) => p.classList.toggle("is-active", p === panel));
  };

  panels.forEach((panel) => {
    panel.addEventListener("mouseenter", () => {
      if (hoverQuery.matches) activate(panel);
    });
    panel.addEventListener("focusin", () => {
      if (hoverQuery.matches) activate(panel);
    });
    // En móvil los paneles están siempre abiertos: el toque navega directo.
  });
}

function setupHeroVideo() {
  const video = document.querySelector(".hero-video-media");
  if (!video) return;

  const mobileQuery = window.matchMedia("(max-width: 767px)");
  let currentKey = "";

  const applySource = () => {
    const key = mobileQuery.matches ? "mobile" : "desktop";
    if (key === currentKey) return;
    currentKey = key;
    // Póster según orientación: vertical en celular para que no se vea
    // recortado mientras carga el video.
    const poster = key === "mobile" ? video.dataset.posterMobile : video.dataset.posterDesktop;
    if (poster) video.poster = poster;
    const src = key === "mobile" ? video.dataset.srcMobile : video.dataset.srcDesktop;
    if (!src) return;
    video.src = src;
    video.load();
    const playPromise = video.play();
    if (playPromise && playPromise.catch) {
      playPromise.catch(() => {
        // Autoplay bloqueado: queda el poster como fondo.
      });
    }
  };

  applySource();
  mobileQuery.addEventListener("change", applySource);
}

function setupMobileMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("mainMenu");
  if (!toggle || !menu) return;

  // Fondo oscuro detrás del menú abierto: enfoca la atención y evita tocar
  // sin querer un botón de la página al intentar cerrar.
  const backdrop = document.createElement("div");
  backdrop.className = "menu-backdrop";
  backdrop.hidden = true;
  document.body.appendChild(backdrop);

  const setOpen = (open) => {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    backdrop.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    // Al cerrar el menú también se pliega el submenú de Modelos.
    if (!open) {
      menu.querySelectorAll(".menu-item.is-open").forEach((item) => {
        item.classList.remove("is-open");
        const sub = item.querySelector(".submenu-toggle");
        if (sub) sub.setAttribute("aria-expanded", "false");
      });
    }
  };

  toggle.addEventListener("click", () => setOpen(!menu.classList.contains("is-open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("click", (e) => {
    if (menu.classList.contains("is-open") && !menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) setOpen(false);
  });

  // Deslizar hacia arriba (sobre el menú o el fondo oscuro) lo cierra.
  // El menú acompaña al dedo y, si no se desliza lo suficiente, vuelve a su lugar.
  const CLOSE_DISTANCE = 60;
  let startX = 0;
  let startY = 0;
  let dragging = false;

  const onStart = (e) => {
    if (!menu.classList.contains("is-open") || e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    dragging = false;
  };

  const onMove = (e) => {
    if (!menu.classList.contains("is-open")) return;
    const dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;
    if (!dragging && dy < -10 && Math.abs(dy) > Math.abs(dx)) dragging = true;
    if (!dragging) return;
    e.preventDefault();
    menu.style.transition = "none";
    menu.style.transform = `translateY(${Math.min(0, dy)}px)`;
    menu.style.opacity = String(Math.max(0.4, 1 + dy / 300));
  };

  const onEnd = (e) => {
    if (!dragging) return;
    const dy = (e.changedTouches[0] || {}).clientY - startY;
    dragging = false;
    menu.style.transition = "transform 0.2s ease, opacity 0.2s ease";
    if (dy < -CLOSE_DISTANCE) {
      menu.style.transform = "translateY(-40px)";
      menu.style.opacity = "0";
      setTimeout(() => {
        setOpen(false);
        menu.style.transition = menu.style.transform = menu.style.opacity = "";
      }, 180);
    } else {
      menu.style.transform = menu.style.opacity = "";
      setTimeout(() => { menu.style.transition = ""; }, 200);
    }
  };

  [menu, backdrop].forEach((el) => {
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
  });
}

// Submenú "Modelos": en escritorio se abre al pasar el mouse (CSS) o con la
// flecha; en celular la flecha lo despliega dentro del menú hamburguesa.
function setupSubmenus() {
  const items = [...document.querySelectorAll(".menu-item.has-submenu")];
  if (!items.length) return;

  const setOpen = (item, open) => {
    item.classList.toggle("is-open", open);
    const toggle = item.querySelector(".submenu-toggle");
    if (toggle) toggle.setAttribute("aria-expanded", String(open));
  };

  items.forEach((item) => {
    const toggle = item.querySelector(".submenu-toggle");
    if (!toggle) return;
    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(item, !item.classList.contains("is-open"));
    });
    // Si el foco sale del submenú con Tab, se cierra.
    item.addEventListener("focusout", (e) => {
      if (window.innerWidth > 980 && !item.contains(e.relatedTarget)) setOpen(item, false);
    });
  });

  document.addEventListener("click", (e) => {
    items.forEach((item) => {
      if (window.innerWidth > 980 && !item.contains(e.target)) setOpen(item, false);
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    items.forEach((item) => {
      if (item.classList.contains("is-open")) {
        setOpen(item, false);
        const toggle = item.querySelector(".submenu-toggle");
        if (toggle && item.contains(document.activeElement)) toggle.focus();
      }
    });
  });
}

function setActiveNavLink() {
  // URLs limpias: /modelos, /modelos/crono-110-eco, /sucursales, /credito...
  // Se compara la primera parte de la ruta para que las fichas marquen "Modelos".
  const section = "/" + (window.location.pathname.replace(/\.html$/, "").split("/").filter(Boolean)[0] || "");
  const links = [...document.querySelectorAll(".menu a[href]")];
  const activeLink = links.find((a) => a.getAttribute("href").split(/[?#]/)[0] === section);
  if (activeLink) {
    activeLink.classList.add("active");
  }
}

function wireFixedActions() {
  const waLinks = document.querySelectorAll("[data-whatsapp-link]");
  const callLinks = document.querySelectorAll("[data-call-link]");

  waLinks.forEach((link) => {
    const detail = link.dataset.whatsappMessage || "";
    const message = detail ? `${CONFIG.whatsappGreeting} ${detail}` : CONFIG.whatsappGreeting;
    if (CONFIG.whatsappNumber) {
      const text = message ? `?text=${encodeURIComponent(message)}` : "";
      link.href = `https://wa.me/${CONFIG.whatsappNumber}${text}`;
      link.classList.remove("is-disabled");
    } else {
      link.href = "#";
      link.classList.add("is-disabled");
      link.title = "Cargá el número de WhatsApp en app.js (CONFIG.whatsappNumber)";
    }
  });

  callLinks.forEach((link) => {
    if (CONFIG.phoneNumber) {
      link.href = `tel:+${CONFIG.phoneNumber}`;
      link.classList.remove("is-disabled");
    } else {
      link.href = "#";
      link.classList.add("is-disabled");
      link.title = "Cargá el número de teléfono en app.js (CONFIG.phoneNumber)";
    }
  });
}

async function fetchMotos(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Respuesta no válida del servidor");
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Formato de datos inesperado");
  }
  return data;
}

// El catálogo ya viene pre-renderizado en el HTML (ver modelos.html) para que
// exista contenido real aunque el fetch a la API falle o Google no ejecute JS.
// Esta función solo agrega interactividad (filtro) y, si puede, refresca los
// datos en segundo plano — nunca borra el contenido bueno ante un error.
function initCatalog(root) {
  const segmentButtons = [...root.querySelectorAll(".catalog-segments button")];
  const countLabel = root.querySelector(".catalog-count");
  const list = root.querySelector(".catalog-list");
  let currentMotos = [];
  let currentSegment = "Todos";

  const requested = new URLSearchParams(window.location.search).get("linea");
  if (requested && segmentButtons.some((b) => b.dataset.segment === requested)) {
    currentSegment = requested;
  }

  const titleEl = document.querySelector(".catalog-title");

  function markActive(segment) {
    segmentButtons.forEach((b) => {
      const on = b.dataset.segment === segment;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
    });
    if (titleEl) {
      const btn = segmentButtons.find((b) => b.dataset.segment === segment);
      titleEl.textContent =
        segment === "Todos" || !btn
          ? titleEl.dataset.default || "Catálogo de motos Keller"
          : `Catálogo de línea ${btn.textContent.trim()}`;
    }
  }

  function paint(segment) {
    currentSegment = segment;
    markActive(segment);
    if (!currentMotos.length) return;
    const filtered = segment === "Todos" ? currentMotos : currentMotos.filter((m) => m.segment === segment);
    if (countLabel) {
      countLabel.textContent = `${filtered.length} modelo${filtered.length === 1 ? "" : "s"} Keller`;
    }
    renderMotos(list, filtered);
  }

  markActive(currentSegment);
  segmentButtons.forEach((b) => b.addEventListener("click", () => paint(b.dataset.segment)));

  loadFeaturedMotos()
    .then((motos) => {
      if (!motos.length) return;
      currentMotos = motos;
      paint(currentSegment);
    })
    .catch(() => {
      // Fetch y fallback local fallaron: se conserva el catálogo ya escrito en el HTML.
    });
}

function renderMotos(list, motos) {
  list.innerHTML = "";
  motos.forEach((moto) => list.appendChild(buildMotoCard(moto)));
  wireFixedActions();
}

function slugify(value) {
  return (value || "")
    .toString()
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatPrice(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return "";
  return `$${num.toLocaleString("es-AR")}`;
}

function buildMotoCard(moto) {
  const title = `Keller ${moto.model || ""} ${moto.version || ""}`.trim();
  const primaryImage = pickPreferredImage(moto.images);
  const image = primaryImage ? primaryImage.url : "";
  const altText = primaryImage?.altText || title;
  // La API en vivo no siempre trae urlSlug: lo derivamos de model+version
  // para que coincida con las carpetas modelos/<slug>/ (URL limpia, sin index.html).
  const urlSlug = moto.urlSlug || slugify(`${moto.model || ""} ${moto.version || ""}`);
  const hasDetailPage = Boolean(urlSlug) && !NO_DETAIL_PAGE.has(urlSlug);
  const detailUrl = hasDetailPage ? `/modelos/${urlSlug}` : "";
  const priceLabel = formatPrice(moto.price);
  const mediaContent = image ? `<img src="${image}" alt="${altText}" loading="lazy">` : '<div class="product-media-placeholder">Sin imagen</div>';

  const card = document.createElement("article");
  card.className = "product-card";

  card.innerHTML = `
    ${hasDetailPage
      ? `<a class="product-media" href="${detailUrl}">${mediaContent}<span class="product-badge">${moto.segment || moto.type || ""}</span></a>`
      : `<div class="product-media">${mediaContent}<span class="product-badge">${moto.segment || moto.type || ""}</span></div>`}
    <div class="product-body">
      <h3>${hasDetailPage ? `<a href="${detailUrl}">${title}</a>` : title}</h3>
      <button type="button" class="product-toggle" aria-expanded="false">Mostrar más</button>
      <div class="product-extra" hidden="until-found">
        ${priceLabel ? `<p class="product-price"><span class="price-value">${priceLabel}</span><span class="price-label">Precio de lista</span></p>` : ""}
        <p class="product-desc">${moto.shortDescription || ""}</p>
        <div class="meta">
          <span><strong>Motor:</strong> ${moto.engine || "-"} (${String(moto.displacement || "-").replace(/(\d)\.(\d)/, "$1,$2")})</span>
          <span><strong>Combustible:</strong> ${moto.fuelType || "-"}${moto.fuelTank ? ` · ${moto.fuelTank} L` : ""}</span>
          <span><strong>Autonomía:</strong> ${moto.autonomy || "-"}</span>
          <span><strong>Peso:</strong> ${moto.weight ? `${moto.weight} kg` : "-"}</span>
        </div>
        ${hasDetailPage ? `<a class="product-link" href="${detailUrl}">Ver ficha técnica completa</a>` : ""}
      </div>
    </div>
  `;

  return card;
}
