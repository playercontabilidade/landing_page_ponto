// Acabamento visual: entrada suave dos blocos ao rolar e sombra no topo. Sem ele, a página aparece inteira.
(function () {
  const reduzir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const topo = document.querySelector(".topo");
  if (topo) {
    const marca = function () { topo.classList.toggle("topo--sombra", window.scrollY > 8); };
    window.addEventListener("scroll", marca, { passive: true });
    marca();
  }

  // WhatsApp flutuante: aparece depois do início e some quando o formulário final está na tela
  const zap = document.getElementById("whats");
  const inicio = document.querySelector(".hero");
  const fim = document.querySelector(".final");
  if (zap && inicio && fim && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-whats");
    const vistos = { inicio: true, fim: false };
    const atualiza = function () { zap.classList.toggle("whats--visivel", !vistos.inicio && !vistos.fim); };
    const obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) { vistos[i.target === inicio ? "inicio" : "fim"] = i.isIntersecting; });
      atualiza();
    });
    obs.observe(inicio);
    obs.observe(fim);
  }

  if (reduzir || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js");

  const alvos = document.querySelectorAll(
    ".secao__cab, .vitrine, .comp, .recursos > .cartao, .novidade__card, .suporte__lista li, " +
    ".faixas, .plano, .planos__medida, .faq details, .final__texto, .final .cartao-form"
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

// Hero: a foto se move levemente acompanhando o mouse (só com mouse e sem "reduzir movimento")
(function () {
  const area = document.querySelector(".vitrine");
  const foto = document.querySelector(".vitrine__foto");
  if (!area || !foto) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
  let quadro = 0;
  area.addEventListener("mousemove", function (e) {
    const r = area.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;   // -0,5 a 0,5
    const y = (e.clientY - r.top) / r.height - 0.5;
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(function () {
      foto.style.transform = "translate(" + (x * 14).toFixed(1) + "px," + (y * 10).toFixed(1) + "px) rotateY(" + (x * 5).toFixed(2) + "deg) rotateX(" + (-y * 4).toFixed(2) + "deg)";
    });
  });
  area.addEventListener("mouseleave", function () {
    cancelAnimationFrame(quadro);
    foto.style.transform = "";
  });
})();
