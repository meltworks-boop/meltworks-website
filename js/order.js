// Meltworks.studio — ordering
// Product pages: the "Order" button adds that product (in the chosen colour) to the
// cart and opens order.html. order.html: cart + details on one page, sent to Formspree.
(() => {
  // One list of what's live in the shop. Keep in step with the product pages.
  const CATALOG = [
    { id: "wave", name: "Wave", price: 699, img: "assets/products/wave/wave-01.jpg",
      colours: [["Blue, black stand", "linear-gradient(135deg,#1f5ae0 50%,#111 50%)"]] },
    { id: "coral-edge", name: "Reef", price: 1499, img: "assets/products/coral-edge/coral-edge-01.jpg",
      colours: [["Ivory shade, red base", "linear-gradient(135deg,#f3ead8 50%,#c8102e 50%)"], ["Ivory shade, yellow base", "linear-gradient(135deg,#f3ead8 50%,#f2c230 50%)"], ["Ivory shade, black base", "linear-gradient(135deg,#f3ead8 50%,#111 50%)"], ["Ivory shade, green base", "linear-gradient(135deg,#f3ead8 50%,#2f7d4f 50%)"]] },
    { id: "davara-tumbler", name: "Davara+Tumbler", price: 1299, edition: 25, img: "assets/products/davara-tumbler/davara-tumbler-01.webp",
      colours: [["Mustard", "#e3a21a"], ["Red", "#c8102e"], ["Blue", "#1f5ae0"], ["Green", "#2f7d4f"], ["Brass", "linear-gradient(135deg,#e2cf8a,#a8892f)"], ["Black", "#111"]] },
    { id: "coral-cave", name: "Cora", price: 1299, img: "assets/products/coral-cave/coral-cave-01.jpg",
      colours: [["Ember orange", "#e4572e"]] },
    { id: "goli-soda", name: "Goli-Soda", price: 1999, edition: 25, img: "assets/products/goli-soda/goli-soda-01.jpg",
      colours: [["Transparent", "linear-gradient(135deg,#ffffff 0%,#eef2f3 45%,#cfd9dc 100%)"]] },
    { id: "tuck", name: "Tuck", price: 999, img: "assets/products/tuck/tuck-01.jpg",
      colours: [["Red", "#c8102e"], ["Yellow", "#f5d20a"], ["Green", "#2f7d4f"], ["Blue", "#1f5ae0"], ["Teal", "#2ccfd3"], ["Orange", "#f26a1b"], ["Gold", "linear-gradient(135deg,#f1dc8f,#b8922e)"], ["White", "#f7f6f2"], ["Black", "#111"]] },
    { id: "tipsy", name: "Tipsy", price: 1099, edition: 10, img: "assets/products/tipsy/tipsy-01.jpg", unit: "set",
      colours: [["Black Matte", "#1c1c1e"], ["Black Glossy", "linear-gradient(135deg,#4a4a4f 0%,#0b0b0c 45%,#000 100%)"], ["Blue Translucent", "linear-gradient(135deg,rgba(120,170,255,.55) 0%,rgba(31,90,224,.75) 60%,rgba(20,60,170,.9) 100%)"], ["Red", "#c8102e"]] },
    { id: "jamakkalam-coaster", name: "Jamakkalam Coaster", price: 799, img: "assets/products/jamakkalam-coaster/jamakkalam-coaster-01.jpg", unit: "set",
      colours: [["Mixed set", "linear-gradient(90deg,#f5c518 25%,#1f5ae0 25% 50%,#9b1b30 50% 75%,#2f9e4f 75%)"]] },
    { id: "postal-bank", name: "Postal Bank", price: 1299, img: "assets/products/postal-bank/postal-bank-01.jpg",
      colours: [["Postal Red", "#d8151f"]] },
  ];
  const MAX_QTY = 10;
  const KEY = "mw-cart";
  const byId = Object.fromEntries(CATALOG.map((p) => [p.id, p]));
  const rupees = (n) => "₹" + n.toLocaleString("en-IN");
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v; else if (k === "text") n.textContent = v; else n.setAttribute(k, v);
    }
    kids.forEach((k) => k != null && n.append(k));
    return n;
  };

  // Cart, kept in localStorage so it survives moving between pages
  const load = () => { try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter((l) => byId[l.id]); } catch (e) { return []; } };
  let cart = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} window.dispatchEvent(new Event("mw-cart")); };
  // Same product in the same colour stacks into one line
  const add = (id, colour, qty = 1) => {
    const hit = cart.find((l) => l.id === id && l.colour === colour);
    if (hit) hit.qty = Math.min(MAX_QTY, hit.qty + qty); else cart.push({ id, colour, qty });
    save();
  };
  // Edition pieces carry a "limited edition" tag beside their name in the cart
  const edTag = (p) => (p.edition ? el("span", { class: "ed-tag", text: "limited edition" }) : null);
  const edText = (p) => (p.edition ? ` (limited edition, 1/${p.edition})` : "");
  const total = () => cart.reduce((s, l) => s + byId[l.id].price * l.qty, 0);

  /* ---------- Product page: "Order" button ---------- */
  document.querySelectorAll("[data-order]").forEach((btn) => {
    const p = byId[btn.dataset.order];
    if (!p) return;
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const picked = document.querySelector(".pdp-info .swatch.is-active")?.getAttribute("aria-label");
      const colour = p.colours.some(([c]) => c === picked) ? picked : p.colours[0][0];
      add(p.id, colour);
      location.href = btn.getAttribute("href");
    });
  });

  /* ---------- order.html ---------- */
  const page = document.querySelector("[data-order-page]");
  if (!page) return;
  const list = page.querySelector("[data-cart-lines]");
  const count = page.querySelector("[data-cart-count]");
  const totalOut = page.querySelector("[data-cart-total]");
  const more = page.querySelector("[data-add-more]");

  const render = () => {
    list.replaceChildren();
    if (!cart.length) list.append(el("li", { class: "cart-empty", text: "Nothing here yet. Tap an object below to add it." }));
    cart.forEach((l, i) => {
      const p = byId[l.id];
      const set = (fn) => () => { fn(); save(); render(); };
      // Colour can be changed right in the cart
      const sw = el("div", { class: "swatches swatches--sm", role: "group", "aria-label": `${p.name} colour` });
      p.colours.forEach(([c, bg]) => {
        const b = el("button", { type: "button", class: "swatch" + (c === l.colour ? " is-active" : ""), style: `background:${bg}`, "aria-label": c, "aria-pressed": String(c === l.colour), title: c });
        b.addEventListener("click", set(() => {
          const twin = cart.find((x) => x !== l && x.id === l.id && x.colour === c);
          if (twin) { twin.qty = Math.min(MAX_QTY, twin.qty + l.qty); cart.splice(i, 1); } else l.colour = c;
        }));
        sw.append(b);
      });
      const dec = el("button", { type: "button", "aria-label": `One less ${p.name}`, text: "−" });
      const inc = el("button", { type: "button", "aria-label": `One more ${p.name}`, text: "+" });
      inc.disabled = l.qty >= MAX_QTY;
      dec.addEventListener("click", set(() => { if (--l.qty < 1) cart.splice(i, 1); }));
      inc.addEventListener("click", set(() => { l.qty = Math.min(MAX_QTY, l.qty + 1); }));
      const rm = el("button", { type: "button", class: "order-remove", "aria-label": `Remove ${p.name}`, text: "×" });
      rm.addEventListener("click", set(() => cart.splice(i, 1)));
      list.append(el("li", { class: "cart-line" },
        el("img", { src: p.img, alt: "" }),
        el("div", { class: "cart-line-info" },
          el("div", { class: "cart-line-head" }, el("b", {}, p.name, edTag(p)), el("span", { class: "pick-colour", text: l.colour })),
          p.colours.length > 1 ? sw : null),
        el("div", { class: "stepper" }, dec, el("span", { "aria-live": "polite", text: l.qty }), inc),
        el("span", { class: "order-line-price", text: rupees(p.price * l.qty) }),
        rm));
    });
    const items = cart.reduce((s, l) => s + l.qty, 0);
    count.textContent = items ? `${items} item${items > 1 ? "s" : ""}` : "";
    totalOut.textContent = rupees(total());
  };

  // "Add another object": one tap adds it in its first colour
  CATALOG.forEach((p) => {
    const b = el("button", { type: "button", class: "more-tile", "aria-label": `Add ${p.name}` },
      el("img", { src: p.img, alt: "", loading: "lazy" }),
      el("span", { text: p.name }),
      edTag(p));
    b.addEventListener("click", () => { add(p.id, p.colours[0][0]); render(); });
    more.append(b);
  });
  render();
  // Another tab (or the back button) may have changed the cart
  window.addEventListener("pageshow", () => { cart = load(); render(); });
  window.addEventListener("storage", (e) => { if (e.key === KEY) { cart = load(); render(); } });

  const form = page.querySelector("form");
  const status = form.querySelector("[data-form-status]");
  const btn = form.querySelector("button[type=submit]");
  const say = (msg) => { status.textContent = msg; status.hidden = false; };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!cart.length) { say("Add at least one object first."); return; }
    if (form.action.includes("REPLACE_WITH_FORM_ID")) { say("Ordering isn't connected yet. Please email hello@meltworks.co.in for now."); return; }
    const data = new FormData(form);
    data.set("order", cart.map((l, i) => `${i + 1}. ${byId[l.id].name}${edText(byId[l.id])} — ${l.colour} × ${l.qty} = ${rupees(byId[l.id].price * l.qty)}`).join("\n"));
    data.set("subtotal", rupees(total()));
    data.set("shipping", "To be added when confirming");
    data.set("_subject", `New order · ${rupees(total())} + shipping`);
    // Snapshot for the thank-you screen (no confirmation email goes out on the free plan)
    const placed = cart.map((l) => ({ ...l, name: byId[l.id].name, line: byId[l.id].price * l.qty }));
    const placedTotal = total();
    btn.disabled = true; say("Sending your order…");
    try {
      const res = await fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset(); cart = []; save(); render();
      status.replaceChildren(el("div", { class: "order-receipt" },
        el("b", { text: "Thank you, your order is in." }),
        el("ul", {}, ...placed.map((l) => el("li", {}, el("span", {}, l.name, edTag(byId[l.id]), ` · ${l.colour} × ${l.qty}`), el("span", { text: rupees(l.line) })))),
        el("ul", {}, el("li", {}, el("b", { text: "Subtotal" }), el("b", { text: rupees(placedTotal) }))),
        el("small", { text: "We'll email you within a day with the total including shipping, and payment details. You may want to take a screenshot of this for your records." })));
      status.hidden = false;
    } catch (err) {
      say("Sorry, that didn't send. Please try again, or email hello@meltworks.co.in.");
    } finally { btn.disabled = false; }
  });
})();
