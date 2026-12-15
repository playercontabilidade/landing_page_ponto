// Acabamento visual: entrada suave dos blocos ao rolar e sombra no topo. Sem ele, a página aparece inteira.
(function () {
  const reduzir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const topo = document.querySelector(".topo");
  if (topo) {
    const marca = function () { topo.classList.toggle("topo--sombra", window.scrollY > 8); };
    window.addEventListener("scroll", marca, { passive: true });
    marca();
  }

  if (reduzir || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js");

  const alvos = document.querySelectorAll(
    ".secao__cab, .numeros li, .vitrine__cartao, .bento > .cartao, " +
    ".faixas, .plano, .calc__texto, .calc__caixa, .faq details, .final__texto, .final .cartao-form"
  );
  const io = new IntersectionObserver(function (itens) {
    itens.forEach(function (i) {
      if (!i.isIntersecting) return;
      i.target.classList.add("visto");
      io.unobserve(i.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  alvos.forEach(function (el) {
    el.classList.add("reveal");
    // escalonamento leve entre irmãos (cartões de uma mesma grade)
    const pos = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.animationDelay = Math.min(pos, 5) * 70 + "ms";
    io.observe(el);
  });
})();
