// Planos: escolha da faixa de colaboradores e cartões com os preços.
(function () {
  const dados = window.PONTO_AGIL_DADOS;
  const reais = function (v) { return "R$ " + v.toFixed(2).replace(".", ","); };
  const esc = function (t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  const SOB_MEDIDA = dados.faixas.length; // índice da opção "mais de 100"
  let atual = 0;
  const elFaixas = document.getElementById("faixas");
  const elPlanos = document.getElementById("planosLista");

  function desenharFaixas() {
    const botoes = dados.faixas.map(function (f, i) { return [i, f.faixa + " colaboradores"]; });
    botoes.push([SOB_MEDIDA, "Mais de 100"]);
    elFaixas.innerHTML = botoes.map(function (b) {
      return '<button type="button" class="faixa" role="tab" data-i="' + b[0] + '" aria-selected="' + (b[0] === atual) + '">' + esc(b[1]) + "</button>";
    }).join("");
  }

  function desenharPlanos() {
    if (atual === SOB_MEDIDA) {
      elPlanos.innerHTML = '<article class="plano plano--medida"><h3>Plano sob medida para mais de 100 colaboradores</h3>' +
        "<p>Para equipes maiores, montamos uma proposta sob medida, com os recursos e o valor adequados à sua operação.</p>" +
        '<a class="btn btn--grande" href="#contato" data-interesse="Proposta sob medida (mais de 100 colaboradores)">Quero uma proposta</a></article>';
      return;
    }
    const f = dados.faixas[atual];
    elPlanos.innerHTML = dados.planos.map(function (p) {
      return '<article class="plano' + (p.destaque ? " plano--destaque" : "") + '">' +
        (p.destaque ? '<span class="plano__selo">Recomendado</span>' : "") +
        "<h3>" + p.nome + "</h3>" +
        '<p class="plano__faixa">' + esc(f.faixa) + " colaboradores</p>" +
        '<p class="plano__preco"><strong>' + reais(f[p.chave]) + "</strong><span>/mês</span></p>" +
        '<ul class="plano__itens">' + p.itens.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" +
        '<a class="btn btn--bloco" href="#contato" data-interesse="Plano ' + p.nome + " · " + esc(f.faixa) + ' colaboradores">Quero este plano</a></article>';
    }).join("") +
      '<article class="plano plano--medida"><h3>Precisa de algo personalizado?</h3>' +
      "<p>Monte o seu plano sob medida: escolha os recursos, o número de colaboradores e o formato que cabem na sua empresa.</p>" +
      '<a class="btn btn--grande" href="#contato" data-interesse="Plano personalizado (sob medida)">Quero um plano personalizado</a></article>';
  }

  elFaixas.addEventListener("click", function (e) {
    const b = e.target.closest(".faixa");
    if (!b) return;
    atual = Number(b.dataset.i);
    desenharFaixas();
    desenharPlanos();
  });
  desenharFaixas();
  desenharPlanos();
})();
