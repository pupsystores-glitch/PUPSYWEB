(function () {
  "use strict";

  const catalogFiles = [
    { path: "products/categories/harnesses.json", category: "წელსამაგრები" },
    { path: "products/categories/collars.json", category: "საყელური" },
    { path: "products/categories/leashes.json", category: "საბელი" },
    { path: "products/categories/accessories.json", category: "აქსესუარები" },
    { path: "products/categories/hygiene-care.json", category: "ჰიგიენა & მოვლა" },
    { path: "products/categories/toys.json", category: "სათამაშოები" },
  ];
  const baseUrl = new URL(".", document.baseURI);
  function loadVoteModule() {
    if (window.PupsyComingSoonVotes) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = new URL("js/coming-soon-votes.js?v=29", baseUrl).href;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }
  const georgianToLatin = {
    ა: "a", ბ: "b", გ: "g", დ: "d", ე: "e", ვ: "v", ზ: "z", თ: "t",
    ი: "i", კ: "k", ლ: "l", მ: "m", ნ: "n", ო: "o", პ: "p", ჟ: "zh",
    რ: "r", ს: "s", ტ: "t", უ: "u", ფ: "p", ქ: "k", ღ: "gh", ყ: "q",
    შ: "sh", ჩ: "ch", ც: "ts", ძ: "dz", წ: "ts", ჭ: "ch", ხ: "kh", ჯ: "j", ჰ: "h",
  };

  function productSlug(product) {
    const savedSlug = String(product.slug || "").trim();
    if (savedSlug) return savedSlug;
    return [...String(product.title || "").toLocaleLowerCase("ka-GE")]
      .map((character) => georgianToLatin[character] || (/[a-z0-9]/.test(character) ? character : "-"))
      .join("")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "product";
  }

  function productImages(product) {
    const images = [];
    (Array.isArray(product.photos) ? product.photos : []).forEach((source) => {
      if (source.source === "gallery" && Array.isArray(source.images)) {
        images.push(...source.images);
      } else if (source.source === "links") {
        images.push(source.link1, source.link2, source.link3, source.link4, source.link5);
      }
    });
    if (!images.length) images.push(product.image, ...(Array.isArray(product.images) ? product.images : []));
    return [...new Set(images.filter((path) => typeof path === "string" && path.trim()).map((path) => path.trim()))];
  }

  function formatPrice(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return "";
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  function colorValue(value) {
    const candidate = String(value || "").trim();
    const name = candidate.toLowerCase();
    const palette = [
      [/light\s*gray|ღია\s*ნაცრისფ/, "#c8c8c8"], [/dark\s*gray|მუქ\s*ნაცრისფ/, "#4d4d4d"],
      [/light\s*blue|ღია\s*ლურჯ/, "#73bce4"], [/dark\s*blue|navy|მუქ\s*ლურჯ/, "#1d4e89"],
      [/light\s*green|ღია\s*მწვან/, "#88bd74"], [/dark\s*green|მუქ\s*მწვან/, "#245b3b"],
      [/light\s*pink|ღია\s*ვარდისფ/, "#f2b6c5"], [/dark\s*pink|მუქ\s*ვარდისფ/, "#ad526f"],
      [/peach|ატმისფ/, "#f5b895"], [/mustard|მდოგვისფ/, "#d4a72c"], [/tan|camel|აქლემისფ/, "#c19a6b"],
      [/light\s*brown|ღია\s*ყავისფ/, "#b7a282"], [/dark\s*brown|მუქ\s*ყავისფ/, "#5b3929"],
      [/orange|ნარინჯისფ/, "#f28c28"], [/gold|ოქროსფ/, "#d4af37"],
      [/teal|turquoise|ფირუზ/, "#2a9d8f"], [/mint|პიტნისფ/, "#9bc7a5"],
      [/cyan|sky\s*blue|ცისფ/, "#68b9d4"], [/coral|მარჯნისფ/, "#ef6f61"],
      [/olive|ზეთისხილისფ/, "#7b8b3f"], [/silver|ვერცხლისფ/, "#b8b8b8"],
      [/charcoal|graphite|გრაფიტისფ/, "#3b3b3b"], [/sand|ქვიშისფ/, "#d9c3a3"],
      [/black|შავ/, "#171717"], [/white|თეთრ/, "#f7f5f2"], [/blue|ლურჯ/, "#3284c7"],
      [/green|მწვან/, "#3e8b58"], [/red|წითელ/, "#c74c4c"], [/pink|ვარდისფ/, "#df8fa7"],
      [/beige|cream|კრემ|ბეჟ/, "#d9c3a3"], [/brown|ყავისფ/, "#80543e"], [/gray|grey|ნაცრისფ/, "#8a8a8a"],
      [/yellow|ყვითელ/, "#e5bc42"], [/purple|violet|lavender|ლავანდ|იისფ|იასამნისფ|მეწამ/, "#8b68ad"], [/bordeaux|burgundy|ბორდო/, "#6f1937"],
      [/beige|cream|კრემ|ბეჟ/, "#d9c3a3"], [/terracotta|ტერაკოტ/, "#b96b4d"],
    ];
    const mapped = palette.find(([pattern]) => pattern.test(name))?.[1];
    if (mapped) return mapped;
    if (window.CSS?.supports?.("color", candidate)) return candidate;
    return "#8a8a8a";
  }

  function colorSwatchPaint(product, name) {
    const saved = product.colorSwatches?.[name];
    const values = (Array.isArray(saved) ? saved : [saved]).filter((value) => /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(String(value || "")));
    const isLeopard = /ლეოპარდ|leopard/i.test(String(name || ""));
    const colors = values.length ? values.slice(0, 6) : (isLeopard ? ["#f5f3ef", "#b7aba0", "#171717"] : [colorValue(name)]);
    if (isLeopard) {
      const [base, inner = "#b7aba0", dark = "#171717"] = colors;
      const spots = [[12, 17, 18, 15], [41, 13, 16, 13], [72, 16, 17, 14], [91, 35, 14, 12], [24, 42, 16, 14], [55, 39, 14, 12], [78, 55, 16, 13], [10, 70, 15, 13], [39, 72, 18, 14], [61, 85, 16, 12], [90, 84, 15, 13], [48, 58, 14, 11]];
      const rosettes = spots.map(([x, y, width, height]) =>
        `radial-gradient(ellipse ${width}% ${height}% at ${x}% ${y}%, ${base} 0 23%, ${dark} 30% 58%, ${inner} 64% 73%, transparent 80%)`);
      const solidSpots = [[18, 22, 5, 4], [47, 28, 4, 3], [82, 45, 4, 5], [29, 57, 5, 4], [61, 59, 4, 4], [17, 80, 4, 3], [49, 86, 5, 4], [88, 78, 4, 3]].map(([x, y, width, height]) =>
        `radial-gradient(ellipse ${width}% ${height}% at ${x}% ${y}%, ${dark} 0 58%, transparent 78%)`);
      return [...solidSpots, ...rosettes, base].join(", ");
    }
    if (/ზებრა|zebra/i.test(String(name || ""))) {
      const [white = "#f7f5f2", black = "#171717"] = colors;
      return `repeating-linear-gradient(135deg, ${white} 0 22%, ${black} 22% 38%, ${white} 38% 58%)`;
    }
    if (colors.length === 1) return colors[0];
    const step = 100 / colors.length;
    const stops = colors.map((color, index) => `${color} ${index * step}% ${(index + 1) * step}%`).join(", ");
    return `conic-gradient(${stops})`;
  }

  function renderCardColors(product) {
    const row = document.createElement("div");
    row.className = "cms-product-card__colors";
    if (product.colorsEnabled !== true) {
      row.classList.add("cms-product-card__colors--empty");
      row.setAttribute("aria-hidden", "true");
      return row;
    }
    const colors = [...new Set((Array.isArray(product.colors) ? product.colors : [])
      .map((color) => String(color || "").trim()).filter(Boolean))];
    if (!colors.length) {
      row.classList.add("cms-product-card__colors--empty");
      row.setAttribute("aria-hidden", "true");
      return row;
    }
    const primary = String(product.primaryColor || "").trim();
    const ordered = primary && colors.includes(primary)
      ? [primary, ...colors.filter((color) => color !== primary)]
      : colors;
    row.setAttribute("role", "list");
    row.setAttribute("aria-label", ordered.join(", "));
    ordered.forEach((color, index) => {
      const swatch = document.createElement("span");
      swatch.className = `cms-product-card__color${index === 0 && primary ? " is-primary" : ""}`;
      swatch.style.setProperty("--cms-swatch", colorSwatchPaint(product, color));
      swatch.title = color;
      swatch.setAttribute("aria-label", color);
      swatch.setAttribute("role", "listitem");
      row.append(swatch);
    });
    return row;
  }

  function safeImagePath(path) {
    if (!path) return "";
    try {
      const url = new URL(path, baseUrl);
      if (location.hostname !== "pupsystores-glitch.github.io" && url.pathname.startsWith("/PUPSYWEB/")) {
        url.pathname = url.pathname.slice("/PUPSYWEB".length);
      }
      return url.href;
    } catch (_) {
      return "";
    }
  }

  function renderCard(product) {
    const card = document.createElement("div");
    card.className = "cms-product-card";
    const slug = productSlug(product);
    card.dataset.productSlug = slug;
    const link = document.createElement("a");
    link.className = "cms-product-card__link";
    link.href = new URL(`product-pages/${encodeURIComponent(slug)}.html`, baseUrl).href;
    if (typeof product.productLink === "string" && product.productLink.trim()) {
      try {
        const path = product.productLink.trim().replace(/^\/(?:PUPSYWEB\/)?(?=product-pages\/)/i, "");
        const destination = new URL(path, baseUrl);
        if (["http:", "https:"].includes(destination.protocol)) link.href = destination.href;
      } catch { /* Keep the generated product page for an invalid destination. */ }
    }

    const imagePath = productImages(product)[0];
    const videoUrl = String(product.visualEditorVideoUrl || "").trim();
    if (videoUrl && /\.(mp4|webm|ogg)(?:$|[?#])/i.test(videoUrl)) {
      const video = document.createElement("video");
      video.className = "cms-product-card__image";
      video.src = videoUrl;
      video.autoplay = true;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.setAttribute("aria-label", product.title || "PUPSY პროდუქტი");
      link.append(video);
    } else {
      const image = document.createElement("img");
      image.className = "cms-product-card__image";
      if (imagePath) image.src = safeImagePath(imagePath);
      else image.hidden = true;
      image.alt = product.title || "PUPSY პროდუქტი";
      image.loading = "lazy";
      link.append(image);
    }

    if (product.comingSoonBadge === true || (product.comingSoonBadge === undefined && product.comingSoon === true)) {
      const badge = document.createElement("span");
      badge.className = "cms-product-card__badge";
      const badgeText = document.createElement("span");
      badgeText.className = "cms-product-card__badge-text";
      badgeText.lang = "ka";
      badgeText.textContent = "მალე დაგვემატება";
      badge.append(badgeText);
      badge.setAttribute("role", "status");
      card.append(badge);
    }

    const details = document.createElement("span");
    details.className = "cms-product-card__details";
    const title = document.createElement("span");
    title.className = "cms-product-card__title";
    title.textContent = product.title || "პროდუქტი";
    if (product.titleEn) {
      title.dataset.nameKa = title.textContent;
      title.dataset.nameEn = product.titleEn;
      if (document.documentElement.lang === "en") title.textContent = product.titleEn;
    }
    const price = document.createElement("span");
    price.className = "cms-product-card__price";
    const currency = document.createElement("img");
    currency.className = "lari-currency-logo cms-product-card__currency";
      currency.src = new URL("images/Lari_logo_tight.png", baseUrl).href;
    currency.alt = "";
    currency.setAttribute("aria-hidden", "true");
    currency.style.cssText = "display:block;width:.68em;height:.68em;flex:0 0 .68em;margin:0;object-fit:contain;transform:translateY(-.12em);";
    const amount = document.createElement("span");
    amount.style.cssText = "display:block;line-height:inherit;";
    amount.textContent = formatPrice(product.price);
    price.style.cssText = "display:inline-flex;align-items:center;gap:.1em;font-weight:600;line-height:1.2;vertical-align:middle;";
    price.append(currency, amount);
    details.append(title, price);
    link.append(details);
    card.append(link);
    card.append(renderCardColors(product));
    if (product.comingSoon === true) {
      window.PupsyComingSoonVotes?.mount(productSlug(product), product.title || "პროდუქტი", card, { inline: true });
    }
    return card;
  }

  async function loadCatalog() {
    const targets = document.querySelectorAll("[data-cms-products]");
    const staticProductCards = [...document.querySelectorAll(".product-item")];
    if (!targets.length && !staticProductCards.length) return;

    try {
      await loadVoteModule();
      const catalogs = await Promise.all(catalogFiles.map(async (catalog) => {
        const catalogUrl = new URL(catalog.path, baseUrl);
        catalogUrl.searchParams.set("_", String(Date.now()));
        const response = await fetch(catalogUrl, { cache: "no-store" });
        if (!response.ok) throw new Error("კატალოგის ჩატვირთვა ვერ მოხერხდა: " + catalog.category);
        const data = await response.json();
        return (Array.isArray(data.products) ? data.products : []).map((product) => ({
          ...product,
          category: catalog.category,
        }));
      }));
      const hiddenProducts = new Set([...document.querySelectorAll("meta[data-admin-hidden-product]")]
        .map((meta) => meta.getAttribute("data-admin-hidden-product"))
        .filter(Boolean));
      const products = catalogs.flat().filter(
        (product) => product.published !== false && product.title && !hiddenProducts.has(productSlug(product))
      );

      staticProductCards.forEach((card) => {
        if (card.querySelector("[data-coming-soon-voter]")) return;
        const link = card.querySelector(".product-link[href], a[data-product-link], a[href]");
        const href = link?.getAttribute("href") || link?.getAttribute("data-product-link") || "";
        const pageSlug = href.match(/(?:product-pages|products)\/([^/?#]+?)(?:\.html)?(?:[?#]|$)/i)?.[1] || "";
        const title = card.querySelector(".product-item__title")?.textContent.trim() || "პროდუქტი";
        const normalize = (value) => String(value || "").trim().toLocaleLowerCase("ka-GE").normalize("NFC");
        const product = products.find((item) => item.slug?.toLowerCase() === pageSlug.toLowerCase())
          || products.find((item) => normalize(item.title) === normalize(title));
        if (!card.hasAttribute("data-admin-coming-soon-vote") && product?.comingSoon !== true) return;
        const productId = product ? productSlug(product) : pageSlug;
        const container = card.querySelector(".product-information, .product-item__info") || card;
        if (productId) window.PupsyComingSoonVotes?.mount(productId, product?.title || title, container, { inline: true });
      });

      targets.forEach((target) => {
        const category = target.dataset.category;
        const normalize = (value) => String(value || "").trim().toLocaleLowerCase("ka-GE").normalize("NFC");
        const visibleProducts = category
          ? products.filter((product) => normalize(product.category) === normalize(category))
          : products;
        target.replaceChildren(...visibleProducts.map(renderCard));
        const section = target.closest(".cms-products");
        if (section) section.hidden = visibleProducts.length === 0;
        const empty = target.parentElement.querySelector("[data-cms-products-empty]");
        if (empty) empty.hidden = true;
      });
    } catch (error) {
      targets.forEach((target) => {
        const section = target.closest(".cms-products");
        if (section) section.hidden = true;
      });
      console.error("PUPSY product catalog:", error);
    }
  }

  document.addEventListener("pupsy:language-change", () => {
    const language = document.documentElement.lang === "en" ? "nameEn" : "nameKa";
    for (const title of document.querySelectorAll(".cms-product-card__title[data-name-en]")) {
      title.textContent = title.dataset[language];
    }
  });
  loadCatalog();
})();
