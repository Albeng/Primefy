"use strict";

// 1. Edit product details here. Prices are in pesos.
// Keep each handle and numeric size ID unique so saved links and bags stay valid.
const products = [
  {
    handle: "primefy-speed-tee",
    title: "Speed Logo Tee",
    category: "Tops",
    color: "Washed Black",
    price: 890,
    image: "./assets/style-0.jpg",
    description:
      "A wide drop shoulder and a broken-in black wash. The cream Primefy print runs across the chest, with a heavy ribbed collar up top.",
    sizes: {
      S: 100,
      M: 101,
      L: 102,
      XL: 103,
      XXL: 104,
    },
  },
  {
    handle: "primefy-campus-zip",
    title: "Campus Zip Hoodie",
    category: "Tops",
    color: "Heather Grey",
    price: 1890,
    image: "./assets/style-1.jpg",
    description:
      "A roomy zip-up with a split pouch pocket and a small embroidered wordmark. Wear it open over a tee or zip it all the way up.",
    sizes: {
      S: 200,
      M: 201,
      L: 202,
      XL: 203,
      XXL: 204,
    },
  },
  {
    handle: "primefy-field-shorts",
    title: "Field Cargo Shorts",
    category: "Bottoms",
    color: "Olive",
    price: 1390,
    image: "./assets/style-2.jpg",
    description:
      "Wide through the leg with a knee-length cut. Two pleated cargo pockets sit low on the sides, leaving extra room for your phone and keys.",
    sizes: {
      S: 300,
      M: 301,
      L: 302,
      XL: 303,
      XXL: 304,
    },
  },
  {
    handle: "primefy-club-cap",
    title: "Club Cap",
    category: "Accessories",
    color: "Navy",
    price: 690,
    image: "./assets/style-3.jpg",
    description:
      "A washed six-panel cap with a curved brim. The cream P sits high on the crown, with an adjustable strap at the back.",
    sizes: {
      "One size": 400,
    },
  },
  {
    handle: "primefy-studio-tee",
    title: "Studio Box Tee",
    category: "Tops",
    color: "Bone",
    price: 790,
    image: "./assets/style-4.jpg",
    description:
      "A boxy ivory tee with a small black Primefy mark. The wide sleeves sit just above the elbow.",
    sizes: {
      S: 500,
      M: 501,
      L: 502,
      XL: 503,
      XXL: 504,
    },
  },
  {
    handle: "primefy-loose-denim",
    title: "Loose Fit Jeans",
    category: "Bottoms",
    color: "Mid Blue",
    price: 1990,
    image: "./assets/style-5.jpg",
    description:
      "A faded blue wash with soft contrast along the seams. Cut loose from the hip down, with extra length to stack over sneakers. Waist sizes are in inches.",
    sizes: {
      28: 600,
      30: 601,
      32: 602,
      34: 603,
      36: 604,
    },
  },
  {
    handle: "primefy-sling",
    title: "Crescent Sling Bag",
    category: "Accessories",
    color: "Black",
    price: 990,
    image: "./assets/style-6.jpg",
    description:
      "A crescent shape that fits close to the body. Adjust the webbing strap for shoulder or crossbody wear. The zip opens across the top.",
    sizes: {
      "One size": 700,
    },
  },
  {
    handle: "primefy-race-crew",
    title: "Speed Crewneck",
    category: "Tops",
    color: "Brick Red",
    price: 1590,
    image: "./assets/style-7.jpg",
    description:
      "A faded brick red sweatshirt with raglan sleeves and our cream racing print. Ribbed cuffs and hem hold the loose shape in place.",
    sizes: {
      S: 800,
      M: 801,
      L: 802,
      XL: 803,
      XXL: 804,
    },
  },
];

// 2. Shared helpers. The page and row layouts are templates in index.html.
document.documentElement.classList.replace("no-js", "js");
const main = document.querySelector("#main");
const bag = document.querySelector("#bag");
const search = document.querySelector("#search");
const params = new URLSearchParams(location.search);
const byHandle = new Map(products.map((product) => [product.handle, product]));
const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: document.body.dataset.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const money = (amount) => currency.format(amount);
const productLink = (product) => "./index.html?page=" + encodeURIComponent(product.handle);
function cloneTemplate(selector) {
  return document.querySelector(selector).content.firstElementChild.cloneNode(true);
}
function emptyState(message) {
  const row = cloneTemplate("#empty-state");
  row.querySelector("[data-message]").textContent = message;
  return row;
}

function productCard(product) {
  const card = cloneTemplate("#product-card");
  card.dataset.product = product.handle;
  card.querySelector(".card-link").href = productLink(product);
  const image = card.querySelector("img");
  image.src = product.image;
  image.alt = product.title;
  card.querySelector("h3").textContent = product.title;
  card.querySelector(".price").textContent = money(product.price);
  card.querySelector("[data-wish]").dataset.wish = product.handle;
  return card;
}

function productRow(product, removable = false) {
  const row = cloneTemplate("#product-row");
  row.querySelectorAll("a").forEach((link) => (link.href = productLink(product)));
  row.querySelector("img").src = product.image;
  row.querySelector("[data-name]").textContent = product.title;
  row.querySelector("[data-price]").textContent = money(product.price);
  if (removable) {
    const button = row.querySelector("[data-unsave]");
    button.dataset.unsave = product.handle;
    button.hidden = false;
  }
  return row;
}

// 3. Home page, collections and product details
function renderHome() {
  const arrivals = main.querySelector("[data-arrivals]");
  arrivals.replaceChildren(...products.slice(0, Number(arrivals.dataset.arrivals)).map(productCard));
  const picks = main.querySelector("[data-picks]");
  const featured = picks.dataset.picks
    .split(/\s+/)
    .map((handle) => byHandle.get(handle))
    .filter(Boolean);
  picks.replaceChildren(...featured.map(productCard));
}

function renderCollection(page, category) {
  const grid = main.querySelector(".grid");
  const form = main.querySelector(".sort-form");
  const picker = form.elements.sort_by;
  main.querySelector("h1").textContent = category || "Shop All";
  form.elements.page.value = page;
  const order = params.get("sort_by");
  if ([...picker.options].some((option) => option.value === order)) picker.value = order;
  const items = products.filter((product) => !category || product.category === category);
  if (picker.value !== "featured") {
    const direction = picker.value.endsWith("descending") ? -1 : 1;
    const sortByName = picker.value.startsWith("title");
    items.sort((a, b) => direction * (sortByName ? a.title.localeCompare(b.title) : a.price - b.price));
  }
  grid.replaceChildren(...items.map(productCard));
  picker.addEventListener("change", () => form.requestSubmit());
}

function renderProduct(product) {
  const photo = main.querySelector("[data-main-photo]");
  photo.src = product.image;
  photo.alt = product.title;
  main.querySelector("h1").textContent = product.title;
  main.querySelector("[data-price-label]").textContent = money(product.price);
  main.querySelector("[data-color]").textContent = product.color;
  main.querySelector("[data-description]").textContent = product.description;
  main.querySelector("[data-wish]").dataset.wish = product.handle;
  const sizes = main.querySelector(".variants");
  const selected =
    Object.values(product.sizes).find((id) => String(id) === params.get("variant")) ??
    Object.values(product.sizes)[0];
  for (const [name, id] of Object.entries(product.sizes)) {
    const option = cloneTemplate("#size-option");
    const input = option.querySelector("input");
    input.value = id;
    input.checked = id === selected;
    option.querySelector("span").textContent = name;
    sizes.append(option);
  }
  sizes.addEventListener("change", (event) => {
    if (location.protocol === "file:") return;
    const url = new URL(location.href);
    url.searchParams.set("variant", event.target.value);
    history.replaceState(null, "", url);
  });
  main.querySelector(".buy").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const id = data.get("id");
    const quantity = Number(data.get("quantity"));
    const error = form.querySelector(".error");
    error.textContent = "";
    if (!Object.values(product.sizes).includes(Number(id))) {
      error.textContent = "Select a size.";
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity + quantityFor(id) > 99) {
      error.textContent = "Choose up to 99 per size in this demo.";
      return;
    }
    setQuantity(id, quantityFor(id) + quantity);
    openPanel("bag");
  });
}

// 4. Search both the collection page and the quick suggestions.
function findProducts(query) {
  const words = query.trim().toLowerCase().split(/\s+/);
  return products.filter((product) => {
    const text = [product.title, product.category, product.color, product.description, product.handle]
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
function renderSearch() {
  const query = params.get("q") || "";
  main.querySelector("[name=q]").value = query;
  const results = main.querySelector("[data-results]");
  results.hidden = !query.trim();
  if (results.hidden) return;
  results.querySelector("h2").textContent = "Results for “" + query + "”";
  const matches = findProducts(query);
  const grid = results.querySelector(".grid");
  if (matches.length) grid.replaceChildren(...matches.map(productCard));
  else grid.replaceChildren(emptyState("No matches. Try another search."));
}
search.querySelector("[name=q]").addEventListener("input", (event) => {
  const query = event.target.value.trim();
  search.querySelector("[data-start]").hidden = Boolean(query);
  const suggestions = search.querySelector("[data-suggestions]");
  suggestions.replaceChildren();
  if (!query) return;
  const matches = findProducts(query).slice(0, 6);
  if (matches.length) suggestions.replaceChildren(...matches.map((product) => productRow(product)));
  else suggestions.append(emptyState("No matches for “" + query + "”."));
});

function renderPage() {
  const page = params.get("page") || (params.has("q") ? "search" : "home");
  if (page === "home") return renderHome();
  const product = byHandle.get(page);
  const category = products.find((item) => page === "all/" + item.category.toLowerCase())?.category;
  let layout = "missing";
  if (product) layout = "product";
  else if (category || page === "all") layout = "all";
  else if (page === "search" || page === "bag") layout = page;
  main.replaceChildren(cloneTemplate('template[data-page="' + layout + '"]'));
  if (layout === "product") renderProduct(product);
  if (layout === "all") renderCollection(page, category);
  if (layout === "search") renderSearch();
  document.title = main.querySelector("h1").textContent + " — Primefy demo";
}

// 5. Save selections in this browser. No data is sent to a server.
const wishKey = "primefy.standalone.wishlist.v1." + document.body.dataset.currency;
const bagKey = "primefy.standalone.bag.1";
function readSaved(key, fallback = {}) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be disabled. The current page still works in memory.
  }
}
let wishes = readSaved(wishKey);
let quantities = readSaved(bagKey);

function renderWishlist() {
  const favorites = Object.keys(wishes)
    .reverse()
    .map((handle) => byHandle.get(handle))
    .filter(Boolean);
  document.querySelectorAll("[data-wish]").forEach((button) => {
    const product = byHandle.get(button.dataset.wish);
    const active = Object.hasOwn(wishes, product.handle);
    button.setAttribute("aria-pressed", String(active));
    button.setAttribute("aria-label", (active ? "Unsave " : "Save ") + product.title);
  });
  document.querySelector(".saved-toggle").classList.toggle("active", favorites.length > 0);
  const list = document.querySelector("[data-wishes]");
  if (favorites.length) list.replaceChildren(...favorites.map((product) => productRow(product, true)));
  else list.replaceChildren(emptyState("Your wishlist is empty."));
}
function toggleWish(handle) {
  if (!byHandle.has(handle)) return;
  if (Object.hasOwn(wishes, handle)) delete wishes[handle];
  else wishes[handle] = true;
  save(wishKey, wishes);
  renderWishlist();
}

// 6. Shopping bag and bag review
function quantityFor(id) {
  const value = quantities[id];
  return Number.isInteger(value) && value > 0 && value <= 99 ? value : 0;
}
function setQuantity(id, count) {
  if (count <= 0) delete quantities[id];
  else quantities[id] = Math.min(count, 99);
  save(bagKey, quantities);
  renderBag();
}
function bagLines() {
  const lines = [];
  for (const product of products) {
    for (const [size, id] of Object.entries(product.sizes)) {
      const count = quantityFor(id);
      if (count) lines.push({ product, size, id, count, total: product.price * count });
    }
  }
  return lines;
}
function bagRow(line, review = false) {
  const { product, size, id, count, total } = line;
  const row = cloneTemplate(review ? "#review-line" : "#bag-row");
  row.querySelector("img").src = product.image;
  row.querySelector("[data-name]").textContent = product.title;
  row.querySelector("[data-size]").textContent = review ? size + " × " + count : size;
  row.querySelector("[data-price]").textContent = money(total);
  if (review) return row;
  row.dataset.row = id;
  row.querySelectorAll("a").forEach((link) => (link.href = productLink(product) + "&variant=" + id));
  row.querySelector("[data-quantity]").textContent = count;
  const plus = row.querySelector('[data-delta="1"]');
  plus.disabled = count >= 99;
  plus.setAttribute("aria-label", "Increase " + product.title + " quantity");
  row
    .querySelector('[data-delta="-1"]')
    .setAttribute("aria-label", "Decrease " + product.title + " quantity");
  return row;
}
function renderBag() {
  const lines = bagLines();
  const count = lines.reduce((sum, line) => sum + line.count, 0);
  const total = lines.reduce((sum, line) => sum + line.total, 0);
  document.querySelectorAll("[data-count]").forEach((el) => (el.textContent = count));
  document
    .querySelector(".bag-toggle")
    .setAttribute("aria-label", "Shopping bag, " + count + (count === 1 ? " item" : " items"));
  const container = bag.querySelector("[data-bag-items]");
  bag.querySelector("[data-bag-total]").hidden = !count;
  bag.querySelector("[data-subtotal]").textContent = money(total);
  if (count) container.replaceChildren(...lines.map((line) => bagRow(line)));
  else container.replaceChildren(emptyState("Your shopping bag is empty."));
  const page = main.querySelector("[data-cart-content]");
  if (!page) return;
  if (!count) {
    page.replaceChildren(emptyState("Your bag is empty."));
    return;
  }
  const review = cloneTemplate("#bag-review");
  review.querySelector("[data-review-lines]").replaceChildren(...lines.map((line) => bagRow(line, true)));
  review.querySelector("[data-total]").textContent = money(total);
  page.replaceChildren(review);
}

// 7. Shared controls, drawer navigation and page startup
function openPanel(id) {
  const panel = document.getElementById(id);
  if (!panel) return;
  document.querySelectorAll("dialog[open]").forEach((other) => {
    if (other !== panel) other.close();
  });
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  if (panel === search) search.querySelector("[name=q]").focus();
}
document.addEventListener("click", (event) => {
  const target = event.target.closest("button,a,dialog");
  if (!target) return;
  if (target.matches("dialog")) {
    const box = target.getBoundingClientRect();
    if (
      event.target === target &&
      (event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom)
    )
      target.close();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const data = target.dataset;
  if (data.open) {
    event.preventDefault();
    openPanel(data.open);
  } else if (target.matches("[data-close],a")) target.closest("dialog")?.close();
  else if (data.wish || data.unsave) toggleWish(data.wish || data.unsave);
  else if (data.step) {
    const field = target.closest(".qty").querySelector("input");
    field.value = Math.min(99, Math.max(1, (parseInt(field.value, 10) || 1) + Number(data.step)));
  } else if (data.delta) {
    const id = target.closest("[data-row]").dataset.row;
    const delta = Number(data.delta);
    setQuantity(id, delta === 0 ? 0 : quantityFor(id) + delta);
    const row = bag.querySelector('[data-row="' + id + '"]');
    const next =
      row?.querySelector('[data-delta="' + delta + '"]:enabled') ||
      row?.querySelector("button:enabled") ||
      bag.querySelector("[data-close]");
    next.focus({ preventScroll: true });
  }
});
function refreshSelections() {
  wishes = readSaved(wishKey, wishes);
  quantities = readSaved(bagKey, quantities);
  renderWishlist();
  renderBag();
}
window.addEventListener("storage", refreshSelections);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) refreshSelections();
});
renderPage();
renderWishlist();
renderBag();
