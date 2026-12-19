// Configurações da landing. Edite aqui, sem mexer no resto do código.
window.PONTO_AGIL_CONFIG = {
  // Endereço completo que recebe os leads (POST, JSON), ex.: https://SEU-CRM/crm/leads
  // Deixe vazio até ter o CRM: enquanto estiver vazio, o lead não é guardado; o formulário abre o WhatsApp com os dados.
  // ATENÇÃO: se o CRM exigir token/chave de API, NÃO coloque a chave aqui (qualquer pessoa vê o código
  // do site). Nesse caso, aponte para um pequeno serviço no servidor que recebe o lead e repassa ao CRM.
  LEAD_ENDPOINT: "",

  // Dados enviados ao CRM (campos de POST /crm/leads). Veja docs/CRM-INTEGRACAO.md.
  // Campo com valor vazio não é enviado.
  CRM: {
    TIPO: "LEAD",
    IDIOMA_PADRAO: "pt-BR",
    // UUID da "fonte" cadastrada no CRM para cada canal (é assim que o CRM identifica a origem).
    FONTE_IDS: { instagram: "", facebook: "", google: "", site: "", calculadora: "" },
    FUNIL_ATUAL_ID: "",     // UUID do funil/etapa em que o lead entra
    RESPONSAVEL_ID: "",     // UUID do usuário responsável
    USUARIO_ID: "",         // UUID do usuário "dono" do cadastro
    TAG_IDS: [],            // UUIDs de tags (opcional)
    PUBLICO: null           // true/false, se o CRM usar esse campo (null = não enviar)
  },

  // WhatsApp comercial (DDI + DDD + número, só dígitos).
  WHATSAPP_NUMERO: "5511994453204",
  WHATSAPP_MENSAGEM: "Olá! Vim pelo site e quero saber mais sobre o Ponto Ágil.",

  // Medição de visitas e pedidos de demonstração. Deixe vazio até ter os IDs: vazio = nada é carregado nem medido.
  // Ao preencher, atualize a Política de Privacidade (cookies e medição).
  GA4_ID: "",         // Google Analytics 4, ex.: G-ABC123XYZ9
  META_PIXEL_ID: "",  // Pixel da Meta (Facebook/Instagram), só números

  // Calculadora de escalas (aplicação separada).
  CALCULADORA_URL: "https://calculadora.pontoagil.com.br/"
};
