// Meltworks.studio — small, dependency-free interactions
(() => {
  const header = document.querySelector(".site-header");
  // Keep the sale ticker pinned right under the sticky header, whatever its height
  const setHeaderH = () => header && document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
  setHeaderH(); window.addEventListener("resize", setHeaderH);
  const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile nav
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  // Reveal on scroll
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("is-in"));
  }

  // Printed logo: skip straight to the finished shape for reduced motion
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".mw-logo").forEach((svg) => {
      if (svg.setCurrentTime) { svg.setCurrentTime(4.5); svg.pauseAnimations(); }
    });
  }

  // "Melting soon" rule (studio's call): every category shows exactly one
  // placeholder card, and "All" shows at least two. New filter chips get
  // their placeholder automatically; extras with data-cat="soon" show only in All.
  // Chips marked data-no-soon (Custom) never get one; Custom ends in a "Get yours" card.
  const soonTemplate = document.querySelector(".card--soon");
  if (soonTemplate && document.querySelector("[data-filter]")) {
    const tilts = ["-6deg;--x:-4%;--y:2%", "3.5deg;--x:5%;--y:-3%", "-2deg;--x:-2%;--y:6%", "5deg;--x:2%;--y:0%", "-4deg;--x:-5%;--y:3%"];
    const soonCards = () => [...document.querySelectorAll(".card--soon")];
    const shelf = () => soonCards().filter((c) => !c.closest("[data-solo]"));
    const addSoon = (cat) => {
      const card = soonTemplate.cloneNode(true);
      card.dataset.cat = cat;
      const tape = card.querySelector(".tape");
      if (tape) tape.setAttribute("style", "--tilt:" + tilts[soonCards().length % tilts.length]);
      shelf().at(-1).after(card);
    };
    const cats = [...document.querySelectorAll("[data-filter]:not([data-no-soon])")].map((c) => c.dataset.filter).filter((c) => c !== "all");
    cats.forEach((cat) => {
      const mine = soonCards().filter((c) => c.dataset.cat.split(" ").includes(cat));
      if (mine.length === 0) addSoon(cat);
      mine.slice(1).forEach((c) => (c.dataset.cat = "soon"));
    });
    while (shelf().length < 2) addSoon("soon");
  }

  // Shop filters (cards carry data-cat="home light ..."). data-solo blocks, like the
  // custom orders gallery, show only under their own chip and never under All.
  document.querySelectorAll("[data-filter]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const cat = chip.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((c) => c.classList.toggle("is-active", c === chip));
      // The grid knows its category, so CSS can restyle it (Nostalgia = polaroids).
      document.querySelectorAll(".grid").forEach((g) => (g.dataset.view = cat));
      document.querySelectorAll("[data-cat]").forEach((card) => {
        card.hidden = cat === "all" ? "solo" in card.dataset : !card.dataset.cat.split(" ").includes(cat);
      });
    });
  });

  // Custom orders gallery: tap a photo to see it full size
  const shots = [...document.querySelectorAll(".shot")];
  if (shots.length && window.HTMLDialogElement) {
    const box = document.createElement("dialog");
    box.className = "lightbox";
    box.setAttribute("aria-label", "Custom order photo");
    box.innerHTML = '<img alt=""><button type="button" data-go="-1" aria-label="Previous photo">‹</button><button type="button" data-go="1" aria-label="Next photo">›</button><button type="button" data-close aria-label="Close">×</button>';
    document.body.append(box);
    const big = box.querySelector("img");
    let at = 0;
    const show = (i) => {
      at = (i + shots.length) % shots.length;
      const img = shots[at].querySelector("img");
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
    };
    box.classList.toggle("is-single", shots.length < 2);
    shots.forEach((b, i) => b.addEventListener("click", () => { show(i); box.showModal(); }));
    box.addEventListener("click", (e) => {
      const go = e.target.dataset.go;
      if (go) show(at + Number(go)); else if (e.target !== big) box.close();
    });
    box.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(at - 1);
      if (e.key === "ArrowRight") show(at + 1);
    });
  }

  // Product gallery: thumbnails swap the main photo
  const galleryMain = document.querySelector("[data-gallery-main]");
  document.querySelectorAll(".gallery-thumb").forEach((t) => {
    t.addEventListener("click", () => {
      if (!galleryMain) return;
      galleryMain.src = t.dataset.src;
      galleryMain.alt = t.dataset.alt || "";
      document.querySelectorAll(".gallery-thumb").forEach((x) => x.classList.toggle("is-active", x === t));
    });
  });

  // Colour swatches on product page
  document.querySelectorAll(".pdp-info .swatch").forEach((s) => {
    s.addEventListener("click", () => {
      document.querySelectorAll(".pdp-info .swatch").forEach((x) => x.classList.toggle("is-active", x === s));
      const out = document.querySelector("[data-swatch-name]");
      if (out) out.textContent = s.getAttribute("aria-label");
    });
  });

  // Theme switch: Ember (default, dark) / Chalk (light)
  const root = document.documentElement;
  const syncTheme = () => {
    const cur = root.dataset.theme === "light" ? "light" : "dark";
    document.querySelectorAll("[data-theme-set]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeSet === cur)));
  };
  document.querySelectorAll("[data-theme-set]").forEach((b) => {
    b.addEventListener("click", () => {
      const t = b.dataset.themeSet;
      if (t === "light") root.dataset.theme = "light"; else delete root.dataset.theme;
      try { localStorage.setItem("mw-theme", t); } catch (e) {}
      syncTheme();
    });
  });
  syncTheme();

  // Contact form: send to Formspree without leaving the page
  document.querySelectorAll("[data-ajax-form]").forEach((form) => {
    const status = form.querySelector("[data-form-status]");
    const btn = form.querySelector("button[type=submit]");
    const say = (msg) => { if (status) { status.textContent = msg; status.hidden = false; } };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      btn.disabled = true;
      say("Sending…");
      try {
        const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        say("Thank you — your message is on its way. We'll reply soon.");
      } catch (err) {
        say("Sorry, that didn't send. Please try again in a moment.");
      } finally {
        btn.disabled = false;
      }
    });
  });

  // Header "Order" link: item count from the cart (js/order.js keeps it in localStorage)
  const navCount = document.querySelector("[data-nav-count]");
  const syncCount = () => {
    if (!navCount) return;
    let n = 0;
    try { n = (JSON.parse(localStorage.getItem("mw-cart")) || []).reduce((s, l) => s + (l.qty || 0), 0); } catch (e) {}
    navCount.textContent = n;
    navCount.hidden = !n;
    navCount.parentElement.setAttribute("aria-label", n ? `Order, ${n} item${n > 1 ? "s" : ""}` : "Order");
  };
  syncCount();
  window.addEventListener("storage", syncCount);
  window.addEventListener("pageshow", syncCount);
  window.addEventListener("mw-cart", syncCount);

  // Footer year
  const y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
