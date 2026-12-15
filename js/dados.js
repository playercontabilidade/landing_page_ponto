// Planos e preços da landing (valores mensais, conforme a tabela de recursos dos planos).
window.PONTO_AGIL_DADOS = (function () {
  const essencial = [
    "Conformidade com legislação trabalhista",
    "Registro offline",
    "Cerca virtual",
    "Suporte",
    "Bloqueio de dispositivos para batidas"
  ];
  const profissional = essencial.concat([
    "Gestão de férias",
    "Reconhecimento facial",
    "Banco de horas",
    "Programação de escalas",
    "Exportação de ponto para a Domínio",
    "Intranet",
    "Biblioteca de mídia"
  ]);
  const completo = profissional.concat([
    "Benefícios",
    "Relatório de clima organizacional",
    "Relatório de turnover",
    "Relatório de absenteísmo",
    "Ciclo de avaliação de desempenho",
    "Ouvidoria",
    "Transferência de colaboradores entre CNPJs"
  ]);

  return {
    faixas: [
      { faixa: "1 a 10", essencial: 103.39, profissional: 160.89, completo: 229.89 },
      { faixa: "11 a 25", essencial: 149.39, profissional: 229.89, completo: 333.39 },
      { faixa: "26 a 50", essencial: 218.39, profissional: 321.89, completo: 471.39 },
      { faixa: "51 a 100", essencial: 298.89, profissional: 436.89, completo: 632.39 }
    ],
    planos: [
      { chave: "essencial", nome: "Essencial", itens: essencial },
      { chave: "profissional", nome: "Profissional", itens: profissional, destaque: true },
      { chave: "completo", nome: "Completo", itens: completo }
    ]
  };
})();
