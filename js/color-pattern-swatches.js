(function () {
  "use strict";

  const leopard = /ლეოპარდ|leopard/i;
  const zebra = /ზებრა|zebra/i;
  const leopardPaint = [
    "radial-gradient(ellipse 5% 4% at 18% 22%, #171717 0 58%, transparent 78%)",
    "radial-gradient(ellipse 4% 3% at 47% 28%, #171717 0 58%, transparent 78%)",
    "radial-gradient(ellipse 4% 5% at 82% 45%, #171717 0 58%, transparent 78%)",
    "radial-gradient(ellipse 5% 4% at 29% 57%, #171717 0 58%, transparent 78%)",
    "radial-gradient(ellipse 4% 4% at 61% 59%, #171717 0 58%, transparent 78%)",
    "radial-gradient(ellipse 4% 3% at 17% 80%, #171717 0 58%, transparent 78%)",
    "radial-gradient(ellipse 5% 4% at 49% 86%, #171717 0 58%, transparent 78%)",
    "radial-gradient(ellipse 4% 3% at 88% 78%, #171717 0 58%, transparent 78%)",
    "radial-gradient(ellipse 18% 15% at 12% 17%, #f5f3ef 0 23%, #171717 30% 58%, #b7aba0 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 16% 13% at 41% 13%, #f5f3ef 0 23%, #171717 30% 58%, #b7aba0 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 17% 14% at 72% 16%, #f5f3ef 0 23%, #171717 30% 58%, #b7aba0 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 14% 12% at 91% 35%, #f5f3ef 0 23%, #171717 30% 58%, #b7aba0 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 16% 14% at 24% 42%, #f5f3ef 0 23%, #171717 30% 58%, #b7aba0 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 14% 12% at 55% 39%, #f5f3ef 0 23%, #171717 30% 58%, #b7aba0 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 16% 13% at 78% 55%, #f5f3ef 0 23%, #171717 30% 58%, #b7aba0 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 15% 13% at 10% 70%, #f5f3ef 0 23%, #171717 30% 58%, #b7aba0 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 18% 14% at 39% 72%, #f5f3ef 0 23%, #171717 30% 58%, #b7aba0 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 16% 12% at 61% 85%, #f5f3ef 0 23%, #171717 30% 58%, #b7aba0 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 15% 13% at 90% 84%, #f5f3ef 0 23%, #171717 30% 58%, #b7aba0 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 14% 11% at 48% 58%, #f5f3ef 0 23%, #171717 30% 58%, #b7aba0 64% 73%, transparent 80%)",
    "#f5f3ef",
  ].join(", ");
  const zebraPaint = "repeating-linear-gradient(135deg, #f7f5f2 0 22%, #171717 22% 38%, #f7f5f2 38% 58%)";
  const namedColors = [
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
    [/charcoal|graphite|გრაფიტისფ/, "#3b3b3b"], [/beige|cream|sand|კრემ|ბეჟ|ქვიშისფ/, "#d9c3a3"],
    [/black|შავ/, "#171717"], [/white|თეთრ/, "#f7f5f2"], [/blue|ლურჯ/, "#3284c7"],
    [/green|მწვან/, "#3e8b58"], [/red|წითელ/, "#c74c4c"], [/pink|ვარდისფ/, "#df8fa7"],
    [/brown|ყავისფ/, "#80543e"], [/gray|grey|ნაცრისფ/, "#8a8a8a"], [/yellow|ყვითელ/, "#e5bc42"],
    [/purple|violet|lavender|ლავანდ|იისფ|იასამნისფ|მეწამ/, "#8b68ad"],
    [/bordeaux|burgundy|ბორდო/, "#6f1937"], [/terracotta|ტერაკოტ/, "#b96b4d"],
  ];

  function namedColorPaint(name) {
    const normalized = String(name || "").trim().toLowerCase();
    return namedColors.find(([pattern]) => pattern.test(normalized))?.[1]
      || (window.CSS?.supports?.("color", normalized) ? normalized : "");
  }

  function decorateSwatch(element) {
    const name = element.getAttribute("data-tooltip") || element.getAttribute("title") || "";
    const paint = leopard.test(name) ? leopardPaint : zebra.test(name) ? zebraPaint : namedColorPaint(name);
    if (!paint) return;
    element.style.setProperty("--swatch", paint, "important");
    const inner = element.querySelector(".sibling__link, .swatch__link, input + label");
    if (inner) inner.style.setProperty("--swatch", paint, "important");
  }

  function decorateTree(root) {
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
    if (root.nodeType === Node.ELEMENT_NODE && root.matches("tooltip-component[data-tooltip]")) decorateSwatch(root);
    root.querySelectorAll?.("tooltip-component[data-tooltip]").forEach(decorateSwatch);
  }

  function initialize() {
    decorateTree(document);
    if (!document.body || !window.MutationObserver) return;
    const observer = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach(decorateTree));
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize, { once: true });
  else initialize();
})();
