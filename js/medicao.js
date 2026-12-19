/* Medição (Google Analytics 4 e Pixel da Meta). Só liga se os IDs estiverem em js/config.js. */
(function () {
  "use strict";
  var cfg = window.PONTO_AGIL_CONFIG || {};
  var ga = /^G-[A-Z0-9]{6,}$/.test(cfg.GA4_ID || "") ? cfg.GA4_ID : "";
  var px = /^\d{8,20}$/.test(cfg.META_PIXEL_ID || "") ? cfg.META_PIXEL_ID : "";
  if (!ga && !px) return;

  function carregar(src) {
    var s = document.createElement("script");
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  if (ga) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", ga);
    carregar("https://www.googletagmanager.com/gtag/js?id=" + ga);
  }

  if (px) {
    /* Código padrão do Pixel da Meta */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", px);
    window.fbq("track", "PageView");
  }

  function evento(nome, metaPadrao) {
    if (ga) window.gtag("event", nome);
    if (px) window.fbq(metaPadrao ? "track" : "trackCustom", metaPadrao || nome);
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.indexOf("wa.me") !== -1) evento("clique_whatsapp", "Contact");
    else if (a.hasAttribute("data-calculadora")) evento("clique_calculadora");
    else if (href === "#contato") evento("clique_demonstracao");
  });

  /* O evento "submit" só dispara depois da validação do navegador */
  document.addEventListener("submit", function (e) {
    if (e.target.closest && e.target.closest("[data-form]")) evento("pedido_demonstracao", "Lead");
  }, true);
})();
