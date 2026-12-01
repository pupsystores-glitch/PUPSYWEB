(function () {
  "use strict";

  const leopard = /ლეოპარდ|leopard/i;
  const zebra = /ზებრა|zebra/i;
  const leopardPaint = [
    "radial-gradient(ellipse 18% 14% at 18% 22%, #171717 0 58%, transparent 78%)",
    "radial-gradient(ellipse 16% 12% at 83% 40%, #171717 0 58%, transparent 78%)",
    "radial-gradient(ellipse 18% 14% at 30% 83%, #171717 0 58%, transparent 78%)",
    "radial-gradient(ellipse 30% 24% at 20% 21%, #ffad4d 0 23%, #171717 30% 58%, #bd6d0e 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 25% 19% at 67% 22%, #ffad4d 0 23%, #171717 30% 58%, #bd6d0e 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 31% 22% at 43% 67%, #ffad4d 0 23%, #171717 30% 58%, #bd6d0e 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 22% 18% at 77% 70%, #ffad4d 0 23%, #171717 30% 58%, #bd6d0e 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 20% 16% at 17% 75%, #ffad4d 0 23%, #171717 30% 58%, #bd6d0e 64% 73%, transparent 80%)",
    "radial-gradient(ellipse 19% 15% at 49% 43%, #ffad4d 0 23%, #171717 30% 58%, #bd6d0e 64% 73%, transparent 80%)",
    "#ffad4d",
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
