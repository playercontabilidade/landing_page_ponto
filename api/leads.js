const CRM_PATH = "/integracao/crm/leads";
const LIMITS = {
  nome: 160,
  origem: 160,
  email: 254,
  telefone: 32,
  empresa: 200,
  observacoes: 5000
};

function json(res, status, body) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function allowedOrigins() {
  return (process.env.LEADS_ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

module.exports = async function leads(req, res) {
  const origin = req.headers.origin;
  const allowlist = allowedOrigins();
  let sameHost = false;
  if (origin) {
    try { sameHost = new URL(origin).host === req.headers.host; } catch (_) { sameHost = false; }
  }

  if (origin && !sameHost && !allowlist.includes(origin)) {
    return json(res, 403, { erro: "Origem não autorizada" });
  }
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return json(res, 405, { erro: "Método não permitido" });

  const baseUrl = process.env.CHAT_API_BASE_URL;
  const token = process.env.CHAT_API_TOKEN;
  if (!baseUrl || !token) {
    return json(res, 500, { erro: "Integração do CRM não configurada no servidor" });
  }

  let data = req.body;
  if (typeof data === "string") {
    try { data = JSON.parse(data); } catch (_) { data = null; }
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return json(res, 400, { erro: "Envie um objeto JSON válido" });
  }

  const errors = {};
  for (const field of Object.keys(LIMITS)) {
    if (data[field] !== undefined && typeof data[field] !== "string") {
      errors[field] = "Deve ser texto.";
    } else if (typeof data[field] === "string" && data[field].length > LIMITS[field]) {
      errors[field] = `Máximo de ${LIMITS[field]} caracteres.`;
    }
  }
  for (const field of ["nome", "origem"]) {
    if (typeof data[field] !== "string" || !data[field].trim()) {
      errors[field] = "Campo obrigatório.";
    }
  }
  if (typeof data.email === "string" && data.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = "Informe um e-mail válido.";
  }
  if (Object.keys(errors).length) return json(res, 400, { erro: "Dados inválidos", campos: errors });

  const payload = {};
  for (const field of Object.keys(LIMITS)) {
    if (typeof data[field] === "string" && data[field].trim()) payload[field] = data[field].trim();
  }

  try {
    const url = `${baseUrl.replace(/\/+$/, "")}${CRM_PATH}`;
    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Chat-Api-Token": token
      },
      body: JSON.stringify(payload)
    });
    const text = await upstream.text();
    let result;
    try { result = text ? JSON.parse(text) : {}; } catch (_) { result = {}; }

    if (!upstream.ok) {
      const status = [400, 401, 403, 409].includes(upstream.status) ? upstream.status : 502;
      return json(res, status, {
        erro: status === 502 ? "Falha ao encaminhar lead ao CRM" : (result.message || result.erro || "CRM recusou o lead"),
        ...(result.campos ? { campos: result.campos } : {})
      });
    }
    return json(res, upstream.status === 201 ? 201 : 200, result);
  } catch (_) {
    return json(res, 502, { erro: "Não foi possível conectar ao CRM" });
  }
};
