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

  function decorateSwatch(element) {
    const name = element.getAttribute("data-tooltip") || element.getAttribute("title") || "";
    const paint = leopard.test(name) ? leopardPaint : zebra.test(name) ? zebraPaint : "";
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
