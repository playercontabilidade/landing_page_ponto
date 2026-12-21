// Formulários de contato (início e chamada final), interesse em plano, WhatsApp e link da calculadora.
(function () {
  const cfg = window.PONTO_AGIL_CONFIG || {};
  const Leads = window.Leads;

  /* ---------- WhatsApp ---------- */
  const zap = "https://wa.me/" + (cfg.WHATSAPP_NUMERO || "") + "?text=" + encodeURIComponent(cfg.WHATSAPP_MENSAGEM || "");
  ["whats", "whatsFinal"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.setAttribute("href", zap);
  });

  /* ---------- Calculadora: leva o visitante e a campanha na URL ---------- */
  // O app da calculadora fica em outro domínio e não enxerga o localStorage daqui:
  // o visitorId e o canal seguem na URL (pa_vid, pa_canal) para não duplicar o cadastro.
  (function () {
    const links = document.querySelectorAll("[data-calculadora]");
    if (!links.length || !cfg.CALCULADORA_URL) return;
    const u = new URL(cfg.CALCULADORA_URL);
    const camp = Leads.parametrosDeCampanha();
    Object.keys(camp).forEach(function (k) { u.searchParams.set(k, camp[k]); });
    u.searchParams.set("pa_canal", Leads.canal);
    u.searchParams.set("pa_vid", Leads.visitorId);
    links.forEach(function (el) { el.setAttribute("href", u.toString()); });
  })();

  /* ---------- Formulários (o mesmo modelo no início e na chamada final) ---------- */
  let interesse = "";
  let nomeAtual = "";
  const montagens = [];

  function modelo(m) {
    return '<div class="form-bloco">' +
      '<h2 class="form-titulo">' + m.dataset.titulo + "</h2>" +
      '<p class="form-sub">' + m.dataset.sub + "</p>" +
      '<form class="form" novalidate>' +
        '<label class="campo"><span>Nome completo</span><input name="nome" type="text" autocomplete="name" required></label><p class="campo__erro" data-erro="nome"></p>' +
        '<label class="campo"><span>E-mail</span><input name="email" type="email" autocomplete="email" required></label><p class="campo__erro" data-erro="email"></p>' +
        '<label class="campo"><span>Telefone / WhatsApp com DDD</span><input name="telefone" type="tel" inputmode="numeric" pattern="[0-9]*" autocomplete="tel-national" placeholder="DDD + número" required></label><p class="campo__erro" data-erro="telefone"></p>' +
        '<label class="campo"><span>Nome da empresa</span><input name="empresa" type="text" autocomplete="organization" required></label><p class="campo__erro" data-erro="empresa"></p>' +
        '<p class="interesse" hidden></p>' +
        '<label class="aceite"><input type="checkbox" name="aceite"><span>Concordo em ser contatado sobre o Ponto Ágil, conforme a <a href="privacidade.html" target="_blank" rel="noopener">Política de Privacidade</a>.</span></label><p class="campo__erro" data-erro="aceite"></p>' +
        '<p class="form__erro" role="alert"></p>' +
        '<button class="btn btn--bloco" type="submit">' + m.dataset.botao + "</button>" +
      "</form>" +
      '<p class="seguro"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Seus dados estão protegidos. Sem spam.</p>' +
    "</div>" +
    '<div class="confirmacao" hidden>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff"/></svg>' +
      '<h3 class="confirmacao__titulo">Recebemos seus dados</h3>' +
      "<p>Nosso time entra em contato em breve. Se preferir falar agora, chame no WhatsApp.</p>" +
      '<a class="btn" href="' + zap + '" target="_blank" rel="noopener">Falar agora no WhatsApp</a>' +
      '<button type="button" class="btn btn--claro" data-novo>Enviar outro contato</button>' +
    "</div>";
  }

  function erroCampo(form, nome, msg) {
    const el = form.querySelector('[data-erro="' + nome + '"]');
    if (el) el.textContent = msg || "";
    const campo = form.elements[nome];
    if (campo && campo.closest(".campo")) campo.closest(".campo").classList.toggle("invalido", !!msg);
  }

  function validar(form, v) {
    let ok = true;
    const regras = {
      nome: v.nome.length < 3 ? "Informe seu nome." : "",
      email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email) ? "" : "Informe um e-mail válido.",
      telefone: v.telefone.replace(/\D/g, "").length < 10 ? "Informe um telefone com DDD." : "",
      empresa: v.empresa.length < 2 ? "Informe a empresa." : "",
      aceite: form.elements.aceite.checked ? "" : "Confirme o aceite para continuar."
    };
    Object.keys(regras).forEach(function (k) {
      erroCampo(form, k, regras[k]);
      if (regras[k]) ok = false;
    });
    return ok;
  }

  function mostrarConfirmacao() {
    const nome = (nomeAtual || (Leads.contato && Leads.contato.nome) || "").split(" ")[0];
    montagens.forEach(function (m) {
      m.querySelector(".confirmacao__titulo").textContent = "Recebemos seus dados" + (nome ? ", " + nome : "");
      m.querySelector(".form-bloco").hidden = true;
      m.querySelector(".confirmacao").hidden = false;
    });
  }

  function mostrarInteresse() {
    montagens.forEach(function (m) {
      const el = m.querySelector(".interesse");
      el.textContent = interesse ? "Seu interesse: " + interesse : "";
      el.hidden = !interesse;
    });
  }

  document.querySelectorAll("[data-form]").forEach(function (m) {
    m.innerHTML = modelo(m);
    montagens.push(m);
    const form = m.querySelector("form");
    const erroGeral = m.querySelector(".form__erro");
    const botao = m.querySelector("button[type=submit]");

    // Permite enviar outro contato ou outro interesse no mesmo navegador.
    m.querySelector("[data-novo]").addEventListener("click", function () {
      m.querySelector(".confirmacao").hidden = true;
      m.querySelector(".form-bloco").hidden = false;
      form.elements.nome.focus();
    });

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      erroGeral.textContent = "";
      const v = {
        nome: form.elements.nome.value.trim(),
        email: form.elements.email.value.trim(),
        telefone: form.elements.telefone.value.trim(),
        empresa: form.elements.empresa.value.trim()
      };
      if (!validar(form, v)) return;
      nomeAtual = v.nome;
      if (interesse) v.interesse = interesse;

      botao.disabled = true;
      const rotulo = botao.textContent;
      botao.textContent = "Enviando…";
      let r;
      if (cfg.LEADS_API_URL || cfg.LEAD_ENDPOINT) {
        r = await Leads.registrar(v, "landing");
      } else {
        // Sem CRM configurado ainda: o lead não se perde, vai para o WhatsApp do comercial já preenchido.
        const msg = "Olá! Quero falar com o comercial do Ponto Ágil.\nNome: " + v.nome + "\nEmpresa: " + v.empresa +
          "\nE-mail: " + v.email + "\nTelefone: " + v.telefone + (interesse ? "\nInteresse: " + interesse : "");
        const link = "https://wa.me/" + (cfg.WHATSAPP_NUMERO || "") + "?text=" + encodeURIComponent(msg);
        montagens.forEach(function (x) { x.querySelector(".confirmacao .btn").setAttribute("href", link); });
        window.open(link, "_blank", "noopener");
        r = { ok: true, semCrm: true };
      }
      botao.disabled = false;
      botao.textContent = rotulo;

      if (r.ok) mostrarConfirmacao();
      else erroGeral.textContent = r.erro;
    });
  });

  // Telefone: aceita só números (digitados, colados ou preenchidos pelo navegador), no máximo DDD + 9 dígitos.
  document.addEventListener("input", function (e) {
    const el = e.target;
    if (!el || el.name !== "telefone") return;
    let n = el.value.replace(/\D/g, "");
    if (n.length > 11 && n.indexOf("55") === 0) n = n.slice(2); // tira o +55 de números colados
    n = n.slice(0, 11);
    if (n !== el.value) el.value = n;
  });

  // Quem já enviou antes volta com os dados preenchidos (guardados só neste navegador).
  if (Leads.contato) {
    montagens.forEach(function (m) {
      const f = m.querySelector("form");
      ["nome", "email", "telefone", "empresa"].forEach(function (k) {
        if (Leads.contato[k]) f.elements[k].value = Leads.contato[k];
      });
    });
  }

  /* ---------- Botões dos planos: guardam o interesse e levam ao formulário final ---------- */
  document.addEventListener("click", function (e) {
    const a = e.target.closest("[data-interesse]");
    if (!a) return;
    interesse = a.getAttribute("data-interesse");
    mostrarInteresse();
  });

  /* ---------- Botões que levam a um formulário: focam o primeiro campo ---------- */
  document.addEventListener("click", function (e) {
    const a = e.target.closest('a[href="#contato"]');
    if (!a) return;
    const alvo = document.querySelector(a.getAttribute("href") + " input[name=nome]");
    setTimeout(function () { if (alvo && alvo.offsetParent) alvo.focus({ preventScroll: true }); }, 600);
  });
})();
