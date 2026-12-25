// Sample catalog, page navigation, search, and local bag data.
(() => {
  const products = JSON.parse(document.getElementById("catalog").textContent);
  const params = new URLSearchParams(location.search);
  const page = params.get("page") || (params.get("q") ? "search" : "home");
  const main = document.getElementById("main");
  const current = products.find((p) => p.handle === page);
  const find = (term) =>
    products.filter((p) =>
      term
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((t) =>
          (
            p.title +
            " " +
            p.category +
            " " +
            p.color +
            " " +
            p.description.replace(/<[^>]+>/g, " ") +
            " " +
            p.handle
          )
            .toLowerCase()
            .includes(t),
        ),
    );
  const format = (n) => "₱" + (n / 100).toLocaleString("en-PH");
  if (page !== "home") {
    const template =
      Array.from(document.querySelectorAll("template[data-page]")).find((t) => t.dataset.page === page) ||
      document.querySelector('template[data-page="missing"]');
    main.replaceChildren(template.content.cloneNode(true));
    document.title = (main.querySelector("h1")?.textContent || "Shop") + " — Primefy demo";
  }
  if (current && current.variants.some((v) => String(v.id) === params.get("variant"))) {
    main.querySelector('[name="id"][value="' + params.get("variant") + '"]').checked = true;
  }
  document
    .querySelectorAll('.utilities [data-open="search"]')
    .forEach((el) => (el.href = "./index.html?page=search"));
  const sort = main.querySelector(".sort-form");
  if (sort) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = "page";
    input.value = page;
    sort.prepend(input);
    const picker = sort.querySelector("select");
    const order = params.get("sort_by") || "featured";
    if ([...picker.options].some((o) => o.value === order)) picker.value = order;
    const grid = main.querySelector(".grid");
    const cardData = (el) => products.find((p) => p.handle === el.dataset.product);
    if (order !== "featured")
      [...grid.children]
        .sort((a, b) => {
          const aa = cardData(a),
            bb = cardData(b);
          return (
            (order.startsWith("title") ? aa.title.localeCompare(bb.title) : aa.price - bb.price) *
            (order.endsWith("descending") ? -1 : 1)
          );
        })
        .forEach((el) => grid.append(el));
  }
  if (page === "search" && params.get("q")) {
    const q = params.get("q");
    main.querySelector("[name=q]").value = q;
    const results = main.querySelector("[data-results]");
    const title = document.createElement("h2");
    title.textContent = "Results for “" + q + "”";
    results.append(title);
    const cards = document
      .querySelector('template[data-page="all"]')
      .content.querySelector(".grid")
      .cloneNode(true);
    const hits = find(q).map((p) => p.handle);
    Array.from(cards.children).forEach((el) => {
      if (!hits.includes(el.dataset.product)) el.remove();
    });
    results.append(cards);
    if (!hits.length)
      cards.innerHTML =
        '<p class="empty">No matches. Try another search or <a class="under" href="./index.html?page=all">shop all</a>.</p>';
  }
  const key = "primefy.standalone.bag.1";
  let contents = {};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved === "object") contents = saved;
  } catch {}
  window.addEventListener("pageshow", (e) => {
    if (e.persisted)
      try {
        contents = JSON.parse(localStorage.getItem(key)) || {};
      } catch {}
  });
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(contents));
    } catch {}
  };
  const cart = () => {
    const items = [];
    for (const p of products)
      for (const v of p.variants) {
        const count = Number(contents[v.id]);
        if (Number.isSafeInteger(count) && count > 0 && count <= 99)
          items.push({
            id: v.id,
            handle: p.handle,
            product_title: p.title,
            variant_title: v.title,
            quantity: count,
            final_line_price: p.price * count,
            image: p.image,
            url: p.url + "&variant=" + v.id,
          });
      }
    return {
      item_count: items.reduce((n, p) => n + p.quantity, 0),
      total_price: items.reduce((n, p) => n + p.final_line_price, 0),
      items,
    };
  };
  const add = (data) => {
    const id = Number(data.get("id")),
      quantity = Number(data.get("quantity"));
    if (!products.some((p) => p.variants.some((v) => v.id === id))) throw Error("Select a size.");
    if (!Number.isSafeInteger(quantity) || quantity < 1 || (contents[id] || 0) + quantity > 99)
      throw Error("Choose up to 99 per size in this preview.");
    contents[id] = (contents[id] || 0) + quantity;
    save();
  };
  const change = (line, count) => {
    if (count > 99) throw Error("Choose up to 99 per size in this preview.");
    const id = cart().items[line - 1].id;
    if (count > 0) contents[id] = count;
    else delete contents[id];
    save();
    return cart();
  };
  const summary = (c) =>
    c.items
      .map(
        (p) =>
          '<div class="line"><img src="' +
          p.image +
          '" alt=""><div>' +
          p.product_title +
          "<p>" +
          p.variant_title +
          " × " +
          p.quantity +
          "</p></div><div>" +
          format(p.final_line_price) +
          "</div></div>",
      )
      .join("") +
    '<p style="margin:24px 0"><strong>Subtotal &nbsp; ' +
    format(c.total_price) +
    "</strong></p>";
  function syncCartPage(c) {
    const el = main.querySelector("[data-cart-content]");
    if (el)
      el.innerHTML = c.item_count
        ? summary(c) +
          '<button class="btn" data-open="bag">Edit bag</button><p class="muted" style="margin-top:18px">Sample items only. This demo doesn’t take orders or payments.</p>'
        : '<p>Your bag is empty.</p><a class="btn" href="./index.html?page=all">Shop all</a>';
  }
  window.addEventListener("storage", (e) => {
    if (e.key === key || !e.key) {
      try {
        contents = JSON.parse(e.newValue || "{}") || {};
      } catch {
        contents = {};
      }
    }
  });
  window.PrimefyPreview = { find, cart, add, change, syncCartPage };
})();
