// Planos: escolha da faixa de colaboradores e cartões com os preços.
(function () {
  const dados = window.PONTO_AGIL_DADOS;
  const reais = function (v) { return "R$ " + v.toFixed(2).replace(".", ","); };
  const esc = function (t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  let atual = 0;
  const elFaixas = document.getElementById("faixas");
  const elPlanos = document.getElementById("planosLista");

  function desenharFaixas() {
    elFaixas.innerHTML = dados.faixas.map(function (f, i) {
      return '<button type="button" class="faixa" data-i="' + i + '" aria-pressed="' + (i === atual) + '">' + esc(f.faixa) + " colaboradores</button>";
    }).join("");
  }

  function lista(itens) { return itens.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join(""); }

  // Cada plano mostra só o que é novo em relação ao anterior; o restante fica em "Ver mais".
  function corpoDoPlano(p, indice) {
    if (indice === 0) return '<div class="plano__corpo"><ul class="plano__itens">' + lista(p.itens) + "</ul></div>";
    const anterior = dados.planos[indice - 1];
    const novos = p.itens.filter(function (i) { return anterior.itens.indexOf(i) < 0; });
    const resto = novos.slice(4);
    return '<div class="plano__corpo"><p class="plano__lead">Tudo do plano ' + anterior.nome + ", mais:</p>" +
      '<ul class="plano__itens">' + lista(novos.slice(0, 4)) + "</ul>" +
      (resto.length ? '<details class="plano__mais"><summary>Ver mais ' + resto.length + " recursos</summary><ul>" + lista(resto) + "</ul></details>" : "") +
      "</div>";
  }

  function desenharPlanos() {
    const f = dados.faixas[atual];
    elPlanos.innerHTML = dados.planos.map(function (p, indice) {
      return '<article class="plano' + (p.destaque ? " plano--destaque" : "") + '">' +
        (p.destaque ? '<span class="plano__selo">Recomendado</span>' : "") +
        "<h3>" + p.nome + "</h3>" +
        '<p class="plano__faixa">' + esc(f.faixa) + " colaboradores</p>" +
        '<p class="plano__preco"><strong>' + reais(f[p.chave]) + "</strong><span>/mês</span></p>" +
        corpoDoPlano(p, indice) +
        '<a class="btn btn--bloco" href="#contato" data-interesse="Plano ' + p.nome + " · " + esc(f.faixa) + ' colaboradores">Quero este plano</a></article>';
    }).join("") +
      '<p class="planos__medida">Mais de 100 colaboradores ou algo personalizado? ' +
      '<a href="#contato" data-interesse="Proposta sob medida (mais de 100 colaboradores ou plano personalizado)">Peça uma proposta sob medida</a>.</p>';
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
