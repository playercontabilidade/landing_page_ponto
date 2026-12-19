/* Ponto Ágil – Landing: mini exemplo de escala (ilustrativo, sem dados reais).
   Códigos como na calculadora: M manhã, T tarde, N noite, F folga, D descanso (12x36). */
(function () {
  var DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  var NOMES = ["A", "B", "C"];
  var REGIMES = {
    "5x2": { linhas: ["MMMMMFF", "FFTTTTT", "TTTFFTT"], texto: "5x2: 5 dias de trabalho e 2 de folga por semana." },
    "6x1": { linhas: ["MMMMMMF", "FTTTTTT", "TTFTTTT"], texto: "6x1: 6 dias de trabalho e 1 de folga por semana." },
    "12x36": { linhas: ["MDMDMDM", "DMDMDMD", "NDNDNDN"], texto: "12x36: 12 horas de trabalho e 36 de descanso, em dias alternados." }
  };
  var raiz = document.querySelector("[data-escala]");
  if (!raiz) return;
  var grade = raiz.querySelector("[data-grade]");
  var resumo = raiz.querySelector("[data-resumo]");
  var abas = raiz.querySelectorAll("[data-regime]");

  function celula(txt, cls) {
    var e = document.createElement("span");
    e.className = cls;
    e.textContent = txt;
    return e;
  }

  function desenhar(chave) {
    var r = REGIMES[chave];
    grade.textContent = "";
    grade.appendChild(celula("", "g g--cab"));
    DIAS.forEach(function (d) { grade.appendChild(celula(d, "g g--cab")); });
    r.linhas.forEach(function (linha, i) {
      var nome = celula("", "g g--nome");
      var rot = celula("Colab. ", "n-rot");
      nome.appendChild(rot);
      nome.appendChild(document.createTextNode(NOMES[i]));
      grade.appendChild(nome);
      linha.split("").forEach(function (c) { grade.appendChild(celula(c, "g c c--" + c)); });
    });
    grade.appendChild(celula("Cobertura", "g g--nome g--cob"));
    for (var d = 0; d < 7; d++) {
      var n = 0;
      r.linhas.forEach(function (linha) { if (linha.charAt(d) !== "F" && linha.charAt(d) !== "D") n++; });
      grade.appendChild(celula(n + "/3", "g g--cob"));
    }
    resumo.textContent = r.texto;
    Array.prototype.forEach.call(abas, function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-regime") === chave ? "true" : "false");
    });
  }

  Array.prototype.forEach.call(abas, function (b) {
    b.addEventListener("click", function () { desenhar(b.getAttribute("data-regime")); });
  });
  desenhar("5x2");
})();
