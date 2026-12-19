// Captação de leads: identifica o visitante, descobre o canal de origem
// (Instagram, Facebook, Google, site ou calculadora) e envia ao CRM uma única vez,
// no formato de POST /crm/leads (veja docs/CRM-INTEGRACAO.md).
window.Leads = (function () {
  const K_ID = "pa_visitor_id";
  const K_CONTATO = "pa_contato";
  const K_ORIGEM = "pa_origem_inicial";
  const ORIGENS = ["instagram", "facebook", "google", "site", "calculadora"];

  // localStorage pode falhar (modo privado, bloqueio): nunca derruba a página.
  const mem = {};
  function ler(chave) {
    try { return localStorage.getItem(chave); } catch (e) { return mem[chave] || null; }
  }
  function gravar(chave, valor) {
    try { localStorage.setItem(chave, valor); } catch (e) { mem[chave] = valor; }
  }

  const params = new URLSearchParams(window.location.search);

  /** Parâmetros de campanha presentes na URL (utm_*, gclid, fbclid). */
  function parametrosDeCampanha() {
    const out = {};
    params.forEach(function (valor, chave) {
      if (chave.indexOf("utm_") === 0 || chave === "gclid" || chave === "fbclid") out[chave] = valor;
    });
    return out;
  }

  /** Descobre o canal pela URL. Sem campanha, é o site institucional. */
  function detectarOrigem() {
    const fonte = (params.get("utm_source") || "").toLowerCase();
    if (fonte.indexOf("insta") !== -1 || fonte === "ig") return "instagram";
    if (fonte.indexOf("face") !== -1 || fonte === "fb" || fonte === "meta") return "facebook";
    if (fonte.indexOf("google") !== -1 || fonte === "adwords") return "google";
    if (params.has("gclid")) return "google";
    if (params.has("fbclid")) return "facebook";
    return "site";
  }

  function novoId() {
    const bytes = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(bytes);
    return Array.prototype.map.call(bytes, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }

  let visitorId = ler(K_ID);
  if (!visitorId) { visitorId = novoId(); gravar(K_ID, visitorId); }

  // Mantém o primeiro canal: quem veio de um anúncio e volta direto continua contando para a campanha.
  const detectada = detectarOrigem();
  let canal = ler(K_ORIGEM);
  if (ORIGENS.indexOf(canal) === -1) {
    canal = detectada;
    gravar(K_ORIGEM, canal);
  } else if (detectada !== "site") {
    canal = detectada;
  }

  /** Identifica um envio: mesmo e-mail e mesmo interesse = mesmo pedido (não duplica no CRM). */
  function assinaturaDe(d) { return [d && d.email || "", d && d.interesse || ""].join("|").toLowerCase(); }

  let contato = null;
  try { contato = JSON.parse(ler(K_CONTATO)); } catch (e) { contato = null; }
  if (!contato || !contato.nome || !contato.email) contato = null;


  const NOMES = { instagram: "Instagram", facebook: "Facebook", google: "Google", site: "Site institucional", calculadora: "Calculadora" };

  /** Só dígitos; tira o DDI 55 se vier junto (o CRM recebe DDD + número). */
  function telefoneLimpo(t) {
    let d = String(t || "").replace(/\D/g, "");
    if (d.length > 11 && d.indexOf("55") === 0) d = d.slice(2);
    return d;
  }

  /** Texto livre com a origem e a campanha, para o time comercial ler direto no CRM. */
  function montarObservacoes(origem, pontoConversao, interesse) {
    const partes = [
      "Origem: " + NOMES[origem],
      "Primeiro canal: " + NOMES[canal],
      "Conversão: " + ({ calculadora: "calculadora de escalas", landing: "landing page" }[pontoConversao] || "formulário do site")
    ];
    const camp = parametrosDeCampanha();
    Object.keys(camp).forEach(function (k) { if (camp[k]) partes.push(k + "=" + camp[k]); });
    if (interesse) partes.push("Interesse: " + interesse);
    partes.push("visitante=" + visitorId);
    return partes.join(" | ");
  }

  /**
   * Monta o corpo no formato de POST /crm/leads. Campos sem valor configurado (UUIDs ainda
   * não informados) são omitidos, para o CRM não rejeitar o cadastro.
   */
  function montarCorpo(dados, pontoConversao) {
    const cfg = (window.PONTO_AGIL_CONFIG || {}).CRM || {};
    const origem = pontoConversao === "calculadora" ? "calculadora" : canal;
    const corpo = {
      nome: dados.nome,
      email: dados.email,
      telefone: telefoneLimpo(dados.telefone),
      empresa: dados.empresa,
      tipo: cfg.TIPO || "LEAD",
      observacoes: montarObservacoes(origem, pontoConversao, dados.interesse),
      idiomaPadrao: cfg.IDIOMA_PADRAO || "pt-BR"
    };
    const fonte = (cfg.FONTE_IDS || {})[origem];
    if (fonte) corpo.fonteId = fonte;
    if (cfg.FUNIL_ATUAL_ID) corpo.funilAtualId = cfg.FUNIL_ATUAL_ID;
    if (cfg.RESPONSAVEL_ID) corpo.responsavelId = cfg.RESPONSAVEL_ID;
    if (cfg.USUARIO_ID) corpo.usuarioId = cfg.USUARIO_ID;
    if (cfg.TAG_IDS && cfg.TAG_IDS.length) corpo.tagIds = cfg.TAG_IDS;
    if (typeof cfg.PUBLICO === "boolean") corpo.publico = cfg.PUBLICO;
    return corpo;
  }

  let enviando = false;

  /**
   * Registra o lead. Só não reenvia o mesmo pedido (mesmo e-mail e mesmo interesse); outra pessoa ou outro
   * plano no mesmo navegador é enviado normalmente.
   * Resolve com { ok: true } ou { ok: false, erro: "mensagem para a tela" }.
   */
  async function registrar(dados, pontoConversao) {
    if (contato && assinaturaDe(contato) === assinaturaDe(dados)) return { ok: true };
    if (enviando) return { ok: false, erro: "Aguarde, enviando…" };
    enviando = true;
    try {
      const endpoint = (window.PONTO_AGIL_CONFIG || {}).LEAD_ENDPOINT;
      if (!endpoint) throw new Error("LEAD_ENDPOINT não configurado");
      const corpo = montarCorpo(dados, pontoConversao);
      const ctrl = new AbortController();
      const timer = setTimeout(function () { ctrl.abort(); }, 15000);
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(corpo),
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      gravar(K_CONTATO, JSON.stringify(dados));
      contato = dados;
      return { ok: true };
    } catch (e) {
      // O detalhe técnico não vai para a tela.
      return { ok: false, erro: "Não foi possível enviar agora. Tente novamente ou fale pelo WhatsApp." };
    } finally {
      enviando = false;
    }
  }

  return {
    registrar: registrar,
    montarCorpo: montarCorpo,
    get visitorId() { return visitorId; },
    get canal() { return canal; },
    get contato() { return contato; },
    get jaCadastrado() { return contato !== null; },
    parametrosDeCampanha: parametrosDeCampanha,
    detectarOrigem: detectarOrigem
  };
})();
