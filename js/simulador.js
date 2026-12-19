// Simulador "quanto o improviso custa": estimativa ilustrativa feita no navegador, nada é enviado.
(function () {
  const raiz = document.querySelector("[data-sim]");
  if (!raiz) return;
  const $ = function (id) { return document.getElementById(id); };
  const colab = $("sim-colab"), hora = $("sim-hora"), min = $("sim-min");
  const total = raiz.querySelector("[data-sim-total]"), ano = raiz.querySelector("[data-sim-ano]");
  const brl = function (n) { return "R$ " + Math.round(n).toLocaleString("pt-BR"); };
  function calcula() {
    const mes = Number(colab.value) * Number(hora.value) * (Number(min.value) / 60) * 22;
    $("sim-colab-v").textContent = colab.value;
    $("sim-hora-v").textContent = "R$ " + hora.value;
    $("sim-min-v").textContent = min.value + " min";
    total.textContent = brl(mes);
    ano.textContent = "Cerca de " + brl(mes * 12) + " por ano em horas sem controle.";
  }
  [colab, hora, min].forEach(function (el) { el.addEventListener("input", calcula); });
  calcula();
})();
