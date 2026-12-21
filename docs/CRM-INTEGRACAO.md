# Recebimento de leads no CRM

## Limite deste repositório

Este repositório contém somente a landing page estática. Não contém o servidor do CRM, seu esquema de banco de dados nem o Kanban. Portanto, o endpoint abaixo é o contrato de implementação para a API do CRM; o recebimento, persistência, autenticação por tenant e promoção dos cartões precisam ser implementados no repositório/serviço do CRM.

## Endpoint

```http
POST /integracao/crm/leads
Content-Type: application/json
X-Chat-Api-Token: <token ativo do tenant>
```

O CRM deve procurar o tenant pelo token ativo armazenado em `tenant.chat_api_token`. Token ausente, inválido ou inativo deve ser recusado sem revelar se algum tenant/token existe (por exemplo, `401 Unauthorized`). O token pertence a cada tenant: não criar chave global em substituição a ele, não devolvê-lo em respostas e nunca incluí-lo no código, bundle ou configuração do frontend.

### Corpo

`nome` e `origem` são obrigatórios. Aceitar strings não vazias após trim; validar tipo e tamanho máximo antes de persistir. `email`, `telefone`, `empresa` e `observacoes` são opcionais e, quando informados, devem ser strings dentro dos limites definidos pelo CRM. Rejeitar tipos inesperados e valores que excedam os limites com `400 Bad Request` e erro por campo. Aplicar limites coerentes com as colunas/modelos existentes (o contrato não fixa números sem acesso ao esquema real).

```json
{
  "nome": "Maria Silva",
  "origem": "Instagram",
  "email": "maria@empresa.com",
  "telefone": "11999999999",
  "empresa": "Empresa LTDA",
  "observacoes": "utm_campaign=natal | visitante=abc123"
}
```

### Processamento requerido

1. Autenticar pelo header e resolver o tenant correspondente.
2. Exigir CRM ativo para o tenant e pelo menos um funil ativo. Sem CRM ativo, retornar `403 Forbidden`; sem funil ativo, retornar `409 Conflict`. Não criar parcialmente o lead.
3. Encontrar ou criar a fonte a partir de `origem`, comparando sem diferença entre maiúsculas/minúsculas (idealmente também aparando espaços). Fazer a busca/criação de modo atômico para evitar duplicatas concorrentes.
4. Criar o registro como `tipo=LEAD`, ativo e público, na primeira etapa ativa do funil ativo; inicialmente sem responsável e sem usuário associado.
5. Assegurar uma coluna **real** no Kanban de chats com o nome da origem, reutilizando a existente sem duplicá-la por capitalização.
6. Validar se o telefone pode ser usado no WhatsApp segundo a regra já adotada pelo CRM. Se válido: criar ou reutilizar o contato e a solicitação/conversa, criar o cartão de conversa na coluna da origem e vincular o usuário do contato ao lead. Não enviar mensagem nem disparar saudação durante esse fluxo. Sem telefone válido, manter o lead no CRM sem ações de conversa/cartão no Kanban.
7. Devolver o identificador criado. A persistência de lead/fonte e a criação dos itens de conversa devem respeitar transações e idempotência/conflitos do modelo existente.

Resposta de sucesso (`201 Created`):

```json
{ "id": "uuid-do-lead" }
```

Exemplos de erro:

```json
{ "erro": "Token ausente ou inválido" }
```

```json
{
  "erro": "Dados inválidos",
  "campos": { "nome": "Informe um nome válido.", "origem": "Informe a origem." }
}
```

Usar `401` para token inválido, `400` para payload inválido, `403` para CRM desativado e `409` quando não existir funil ativo. Respostas de erro não devem conter token nem dados internos do tenant.

## Kanban e leads antigos

Ao carregar o Kanban, localizar leads antigos elegíveis que tenham telefone válido para WhatsApp e promover os que ainda não têm conversa/cartão para o mesmo fluxo (contato e solicitação/conversa, coluna real pelo nome da origem e vínculo do usuário do contato). A operação deve ser idempotente e não pode enviar mensagem. Leads sem telefone elegível ficam no CRM, fora das ações de conversa.

Os cartões criados ou promovidos precisam usar o mesmo modelo, identificadores e relacionamentos dos cartões de conversa existentes. Assim, ações padrão — abrir conversa, atribuir e movimentar entre colunas — continuam funcionando. Não renderizar um cartão visual independente que não participa das rotas e mutações normais do Kanban.

## Serviço chamador Vercel e configuração

Este repositório inclui `api/leads.js`, uma Vercel Function intermediária. A landing envia leads a `/api/leads`; a função valida o payload e encaminha ao CRM. As variáveis abaixo pertencem ao runtime da função na Vercel, nunca ao frontend:

- `CHAT_API_BASE_URL`: URL base da API do CRM.
- `CHAT_API_TOKEN`: token do tenant usado no header `X-Chat-Api-Token`.
- `LEADS_ALLOWED_ORIGINS`: lista separada por vírgulas de origens autorizadas no navegador, sem barra final (por exemplo `https://www.seudominio.com,https://seudominio.com`).

Cadastre as variáveis em **Vercel → Project → Settings → Environment Variables** e redeploye. Marque `CHAT_API_TOKEN` como secret/sensitive. A função envia `POST ${CHAT_API_BASE_URL}/integracao/crm/leads`, JSON e `X-Chat-Api-Token: ${CHAT_API_TOKEN}`. `CHAT_API_BASE_URL` deve ser somente a raiz, por exemplo `https://api.heyachat.com.br`, sem o caminho da rota.

No frontend, `LEADS_API_URL` em `js/config.js` deve apontar para a URL pública da função: `/api/leads` quando a página estiver na Vercel, ou `https://<domínio-vercel>/api/leads` quando a página estiver na Hostinger. A Hostinger deve ser incluída em `LEADS_ALLOWED_ORIGINS`. Não configure token no frontend. `API_BASE_URL` e `API_BASE_URL_ALT` são URLs públicas do app e não devem armazenar segredo.

Para testar localmente com Vercel CLI, configure as variáveis no ambiente do processo `vercel dev`; inclua `http://localhost:3000` em `LEADS_ALLOWED_ORIGINS`. Para testar a função sem navegador/Postman, a ausência do header `Origin` é permitida.

## Exemplo de envio pela landing

`js/leads.js` monta um corpo com origem textual e campos opcionais. Exemplo:

```json
{
  "nome": "Maria Silva",
  "email": "maria@empresa.com",
  "telefone": "11999999999",
  "empresa": "Empresa LTDA",
  "origem": "Instagram",
  "observacoes": "Origem: Instagram | Primeiro canal: Instagram | Conversão: formulário do site | utm_campaign=natal | visitante=abc123"
}
```

O telefone enviado pela landing é normalizado para dígitos e sem DDI 55 quando informado. Origem é derivada dos parâmetros de campanha (`utm_source`, `gclid` e `fbclid`); sem campanha, usa `Site institucional`. A integração precisa aceitar o valor textual, não UUID de fonte fornecido pelo navegador.
