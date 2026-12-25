// Browser interactions for product options, drawers, wishlist, and bag.
(() => {
  "use strict";
  const $ = (s, parent = document) => parent.querySelector(s);
  const $$ = (s, parent = document) => Array.from(parent.querySelectorAll(s));
  const config = document.body.dataset;
  const preview = window.PrimefyPreview;
  const storage = {
    get(key) {
      try {
        return JSON.parse(localStorage.getItem(key));
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {}
    },
  };
  const esc = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const href = (value) => {
    try {
      const u = new URL(value, document.baseURI);
      return u.origin === location.origin && u.protocol === location.protocol ? esc(u.href) : "#";
    } catch {
      return "#";
    }
  };
  const money = (cents) => {
    const amount = Number(cents) / 100;
    return amount.toLocaleString(document.documentElement.lang || "en", {
      style: "currency",
      currency: config.currency,
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    });
  };
  const empty = (msg) =>
    '<div class="empty">' +
    esc(msg) +
    '<br><a class="btn" href="' +
    href(config.collection) +
    '">Shop all</a></div>';
  const bag = $("#bag"),
    saved = $("#saved"),
    search = $("#search"),
    items = $("[data-bag-items]");
  const wishesKey = "primefy.standalone.wishlist.v1." + config.currency;
  let wishes = storage.get(wishesKey) || {};
  function refreshWishes() {
    $$("[data-wish]").forEach((btn) => {
      const active = Object.hasOwn(wishes, btn.dataset.wish);
      btn.setAttribute("aria-pressed", String(active));
      btn.setAttribute("aria-label", (active ? "Unsave " : "Save ") + btn.dataset.title);
    });
    $(".saved-toggle")?.classList.toggle("active", !!Object.keys(wishes).length);
    $("[data-wishes]").innerHTML =
      Object.values(wishes)
        .reverse()
        .map((p) =>
          productRow(
            p,
            '<button type="button" class="under" data-unsave="' + esc(p.wish) + '">Remove</button>',
          ),
        )
        .join("") || empty("Your wishlist is empty.");
  }
  function productRow(p, action = "") {
    return (
      '<div class="line"><a class="thumb" tabindex="-1" aria-hidden="true" href="' +
      href(p.url) +
      '">' +
      (p.image ? '<img src="' + href(p.image) + '" alt="">' : "") +
      '</a><div><a href="' +
      href(p.url) +
      '">' +
      esc(p.title) +
      "</a><p>" +
      money(p.price) +
      "</p></div>" +
      action +
      "</div>"
    );
  }
  function changeWishes(data) {
    const id = data.wish || data.unsave;
    if (Object.hasOwn(wishes, id) || data.unsave) delete wishes[id];
    else wishes[id] = { ...data };
    storage.set(wishesKey, wishes);
    refreshWishes();
  }
  function openPanel(id) {
    const d = document.getElementById(id);
    if (!d) return;
    $$("dialog[open]").forEach((other) => {
      if (other !== d) other.close();
    });
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    if (d === search) $("input[type=search]", d).focus();
    if (d === bag) loadBag();
    if (d === saved) refreshWishes();
  }
  function badge(n) {
    $$("[data-count]").forEach((el) => (el.textContent = n));
    $(".bag-toggle")?.setAttribute("aria-label", "Shopping bag, " + n + (n === 1 ? " item" : " items"));
  }
  const controls = $("[data-bag-total]");
  function renderBag(cart) {
    badge(cart.item_count);
    controls.hidden = !cart.item_count;
    $("[data-subtotal]").textContent = money(cart.total_price);
    items.innerHTML =
      cart.items
        .map((p, i) => {
          const img = p.image;
          return (
            '<div class="line" data-row="' +
            (i + 1) +
            '" data-amount="' +
            Number(p.quantity) +
            '">' +
            '<a class="thumb" tabindex="-1" aria-hidden="true" href="' +
            href(p.url) +
            '">' +
            (img ? '<img src="' + href(img) + '" alt="">' : "") +
            "</a>" +
            '<div><a href="' +
            href(p.url) +
            '">' +
            esc(p.product_title) +
            "</a><p>" +
            esc(p.variant_title || "") +
            "</p>" +
            '<div class="qty"><button type="button" data-delta="-1" aria-label="Decrease ' +
            esc(p.product_title) +
            ' quantity">−</button><span>' +
            Number(p.quantity) +
            '</span><button type="button" data-delta="1" aria-label="Increase ' +
            esc(p.product_title) +
            ' quantity">+</button></div></div>' +
            "<div>" +
            money(p.final_line_price) +
            '<p><button type="button" class="under" data-delta="0">Remove</button></p></div></div>'
          );
        })
        .join("") || empty("Your shopping bag is empty.");
    preview?.syncCartPage(cart);
  }
  let locked = false;
  function loadBag(row, delta) {
    if (locked) return;
    locked = true;
    controls.inert = items.inert = true;
    if (!row) {
      items.textContent = "Loading your bag…";
      controls.hidden = true;
    }
    try {
      let cart;
      if (row) {
        const line = Number(row.dataset.row);
        const quantity = delta ? Math.max(0, Number(row.dataset.amount) + delta) : 0;
        cart = preview.change(line, quantity);
      } else cart = preview.cart();
      renderBag(cart);
    } catch (err) {
      items.querySelector(".error")?.remove();
      if (!row) items.innerHTML = '<a class="under" href="' + href(config.cart) + '">View full bag</a>';
      const error = document.createElement("p");
      error.className = "error";
      error.textContent = err.message;
      items.prepend(error);
    } finally {
      locked = false;
      controls.inert = items.inert = false;
    }
  }
  function add(form) {
    const submit = $("button[type=submit]", form);
    if (submit.disabled) return;
    $(".error", form).textContent = "";
    submit.disabled = true;
    try {
      const data = new FormData(form);
      preview.add(data);
      openPanel("bag");
    } catch (err) {
      $(".error", form).textContent = err.message;
    } finally {
      submit.disabled = false;
    }
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a, dialog");
    if (!t) return;
    if (t.matches("dialog")) {
      const r = t.getBoundingClientRect();
      if (
        e.target === t &&
        (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      )
        t.close();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const d = t.dataset;
    if (d.open) {
      e.preventDefault();
      openPanel(d.open);
    } else if (t.hasAttribute("data-close") || t.matches("a")) t.closest("dialog")?.close();
    else if (d.wish || d.unsave) changeWishes(d);
    else if (d.delta) loadBag(t.closest("[data-row]"), Number(d.delta));
    else if (d.photo) $("[data-main-photo]").src = d.photo;
    else if (d.step) {
      const field = $("input", t.parentElement);
      field.value = Math.min(99, Math.max(1, (parseInt(field.value, 10) || 1) + Number(d.step)));
    }
  });
  document.addEventListener("submit", (e) => {
    if (e.target.matches(".buy")) {
      e.preventDefault();
      add(e.target);
    }
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "sort_by") t.form.requestSubmit();
    if (!t.matches(".variants input")) return;
    const label = $("[data-price-label]");
    label.textContent = t.dataset.price;
    if (t.dataset.old) {
      const s = document.createElement("s");
      s.textContent = t.dataset.old;
      label.append(s);
    }
    if (t.dataset.src && $("[data-main-photo]")) $("[data-main-photo]").src = t.dataset.src;
    const u = new URL(location.href);
    u.searchParams.set("variant", t.value);
    if (location.protocol !== "file:") history.replaceState(null, "", u);
  });
  let timer,
    serial = 0;
  const suggestions = $("[data-suggestions]");
  $("input[type=search]", search)?.addEventListener("input", (e) => {
    clearTimeout(timer);
    const query = e.target.value.trim(),
      id = ++serial;
    suggestions.replaceChildren();
    $("[data-start]").hidden = !!query;
    if (!query) return;
    timer = setTimeout(() => {
      try {
        const products = preview.find(query);
        if (id !== serial) return;
        suggestions.innerHTML =
          products
            .slice(0, 6)
            .map((p) => productRow(p))
            .join("") || empty("No matches for “" + query + "”.");
      } catch {
        if (id === serial) suggestions.textContent = "Press Enter to see search results.";
      }
    }, 180);
  });
  function sync() {
    wishes = storage.get(wishesKey) || {};
    refreshWishes();
    if (preview) {
      const cart = preview.cart();
      badge(cart.item_count);
      preview.syncCartPage(cart);
    }
    if (bag.open) loadBag();
  }
  window.addEventListener("pageshow", sync);
  window.addEventListener("storage", sync);
  sync();
})();
