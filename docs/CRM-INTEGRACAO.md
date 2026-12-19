# Integração com o CRM

A landing page e a calculadora enviam o lead com `POST /crm/leads` (JSON). O código que monta o corpo está em
`js/leads.js` (função `montarCorpo`) e as configurações em `js/config.js` (`LEAD_ENDPOINT` e `CRM`).

## Campos enviados

| Campo do CRM | O que o site envia |
|---|---|
| `nome`, `email`, `empresa` | o que o visitante digitou no formulário |
| `telefone` | só dígitos, DDD + número (ex.: `11999999999`; o DDI 55 é removido) |
| `tipo` | `LEAD` (`CRM.TIPO`) |
| `idiomaPadrao` | `pt-BR` |
| `fonteId` | UUID da fonte do canal de origem (`CRM.FONTE_IDS`): instagram, facebook, google, site ou calculadora |
| `observacoes` | texto com origem, primeiro canal, ponto de conversão, parâmetros de campanha e código do visitante. Ex.: `Origem: Instagram \| Primeiro canal: Instagram \| Conversão: formulário do site \| utm_source=instagram \| utm_campaign=natal \| visitante=b5bd…` |
| `funilAtualId`, `responsavelId`, `usuarioId`, `tagIds`, `publico` | valores fixos de `CRM` em `js/config.js`; **só são enviados se preenchidos** |

Não enviados (o site não coleta): `cpfCnpj`, `segmento`, `cargo`, `website`, `valorLead`.

## Como identificar a origem
O CRM identifica a origem pelo **`fonteId`**. Para isso, no CRM crie uma fonte para cada canal
(Instagram, Facebook, Google, Site institucional, Calculadora) e copie o UUID de cada uma para
`CRM.FONTE_IDS` em `js/config.js`. O canal é descoberto pelo endereço do anúncio
(`utm_source=instagram|facebook|google`, `gclid`, `fbclid`; sem nada = site). Os anúncios precisam usar links com esses parâmetros.
O primeiro canal do visitante também fica escrito em `observacoes`.

## O que falta preencher (precisa do CRM)
1. `LEAD_ENDPOINT` com o endereço completo, ex.: `https://SEU-CRM/crm/leads`.
2. Os UUIDs das 5 fontes, e (se quiser) funil, responsável, usuário e tags.
3. **Autenticação:** se o CRM exigir token ou chave de API, não coloque no site (qualquer pessoa vê o código). Use um pequeno serviço no servidor que recebe o lead do site, adiciona o token e repassa ao CRM; aponte `LEAD_ENDPOINT` para esse serviço. O CRM também precisa permitir chamadas vindas do domínio do site (CORS) quando o envio for direto.

## Calculadora (app separado)
Ela deve enviar o mesmo formato, com `fonteId` da fonte "Calculadora" e `observacoes` indicando a conversão
na calculadora. O site já manda no link da calculadora `pa_canal` (primeiro canal do visitante) e `pa_vid`
(código do visitante) para ela repetir em `observacoes` (`Primeiro canal: …` e `visitante=…`).
Pedir os dados (nome, empresa, e-mail, telefone/WhatsApp) só no primeiro resultado, como na tela atual.

Exemplo de corpo mínimo:
```json
{
  "nome": "Maria Silva",
  "email": "maria@empresa.com",
  "telefone": "11999999999",
  "empresa": "Empresa LTDA",
  "tipo": "LEAD",
  "fonteId": "uuid-da-fonte-calculadora",
  "observacoes": "Origem: Calculadora | Primeiro canal: Instagram | Conversão: calculadora de escalas | visitante=abc123",
  "idiomaPadrao": "pt-BR"
}
```
