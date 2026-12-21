# Ponto Ágil – Landing page comercial

Página única, sem menu de seções, e um só objetivo: o visitante pedir uma demonstração (nome, e-mail, telefone e empresa) ou chamar no WhatsApp.
HTML, CSS e JavaScript puro, sem build.

## Como rodar
- Dois cliques em `index.html`, ou
- No terminal, dentro da pasta: `python -m http.server 8081` e abra http://localhost:8081

## Estrutura da página (ordem)
aviso "É lei" · logo · hero (texto + foto do notebook e do celular + carrossel) · formulário da demonstração · diferenciais · NR-1 · resultados · "Troque a planilha pelo celular" · módulos em abas · jeitos de trabalhar · clientes em vídeo · simulador · calculadora de escalas · 3 passos · texto institucional · dúvidas e formulário · rodapé · WhatsApp flutuante.

As seções que saíram da página estão guardadas em `docs/secoes-removidas-2026-12-18.html`.

## Arquivos
```
├─ index.html          a página
├─ privacidade.html    Política de Privacidade
├─ css/pagina.css      visual da landing (tokens, seções, formulário, rodapé, WhatsApp)
├─ css/                os arquivos antigos (base, landing, secoes, planos, comercial, formulario) ficam na pasta e não são carregados por index.html; privacidade.css continua em uso na Política de Privacidade
├─ js/pagina.js        comportamento da landing (abas, calculadora, movimento, carrossel, aviso)
├─ js/                 config, dados, leads, form e medicao continuam em uso; planos.js, efeitos.js, escala-demo.js e simulador.js ficam na pasta e não são carregados
├─ images/             imagens em WebP, com reserva em JPEG/PNG para navegadores antigos (<picture>); icones/ (favicon); posters dos vídeos
├─ videos/             depoimento e caso real em MP4; só carregam quando a pessoa aperta o play
└─ docs/               CRM-INTEGRACAO.md e o HTML das seções removidas
```

## Onde mexer
| Quero mudar… | Arquivo |
|---|---|
| Textos e seções | `index.html` |
| Visual da landing | `css/pagina.css` |
| Comportamento da landing | `js/pagina.js` |
| Recursos de cada plano | `js/dados.js` (a seção de planos saiu da página em 2026-12-18; o arquivo continua na pasta) |
| WhatsApp, endereço do CRM e identificadores | `js/config.js` |
| Foto do hero | `images/painel-dispositivos.*` (WebP + PNG), com `width`/`height` no `index.html` |
| Vídeos e legendas | seção `#clientes` do `index.html`, arquivos em `videos/` |
| Ligar a medição (Analytics e pixel) | `GA4_ID` e `META_PIXEL_ID` em `js/config.js` |
| Política de Privacidade | `privacidade.html` e `css/privacidade.css` (ela ainda usa `css/base.css`) |

## Leads e CRM
O formulário envia nome, origem, e-mail, telefone, empresa e observações para `/api/leads`, a Vercel Function intermediária. Configure `CHAT_API_BASE_URL` e `CHAT_API_TOKEN` no ambiente da função Vercel; a página não recebe o token. Em `js/config.js`, `LEADS_API_URL` pode apontar para `/api/leads` na Vercel ou para a URL absoluta da função quando a página estiver na Hostinger. Configure `LEADS_ALLOWED_ORIGINS` na Vercel com as origens da página para habilitar CORS. Detalhes em `docs/CRM-INTEGRACAO.md`.
Se o endpoint estiver vazio, o formulário abre o WhatsApp comercial com os dados preenchidos. Com `/api/leads` e as variáveis da função configuradas, envia ao CRM e mostra a confirmação.
O mesmo e-mail com o mesmo interesse não é reenviado; outra pessoa ou outro plano é enviado. Contrato, autenticação e configuração estão em `docs/CRM-INTEGRACAO.md`.
Os anúncios devem apontar para esta página com `utm_source=instagram|facebook|google` para o CRM identificar a origem.

## Antes de publicar
- Ligar o CRM (ou outro destino para os leads).
- Fotos de `images/equipe/` e vídeos (Geovania e Casa dos Parafusos) autorizados pelo Levi em 2026-12-18. O número "mais de 50 colaboradores" segue como estava na página.
- Definir o domínio e acrescentar `canonical`, `og:url` e `og:image` no `<head>`.
- Ligar a medição e, ao fazer isso, atualizar a política de privacidade (cookies e medição). Ela também não cobre os dados do formulário, o WhatsApp nem o identificador de visitante.
- Abrir a página no Safari (iPhone) e no Firefox. Nesta máquina a página abriu no Chrome e no Edge, em 1440 e em 390, sem erro no console. Safari e Firefox não estão instalados aqui.
