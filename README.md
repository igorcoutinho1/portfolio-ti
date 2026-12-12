# IH NOC · Portfólio de Igor Coutinho

Portfólio de TI em português do Brasil, com experiência em suporte ERP, SQL, redes e infraestrutura. O front-end usa HTML, CSS e JavaScript puros. Uma função na Vercel processa as solicitações de contato. [Abrir o portfólio](https://igorcoutinho.vercel.app/)

## Rodar localmente

Na raiz do repositório, execute `python -m http.server 3000` e abra [localhost:3000](http://localhost:3000/). O navegador usa HTTP para carregar os módulos e o JSON.

## Atualizar o conteúdo

Edite `data/profile.json`. Os registros com `[PREENCHER]` ou `[CONFIRMAR]` são omitidos da página. Use datas no formato `AAAA-MM` e níveis `Básico`, `Intermediário` ou `Avançado` somente quando confirmados.

| Campo | O que editar |
| --- | --- |
| `timeline` | Identificador, cargo, período, atividades, ambiente técnico e competências aplicadas. A ordenação usa a data de término e, em caso de empate, a data de início. Use um `id` único por experiência e as mesmas tags em `areas`, `environment[].areas` e `competencies[].areas` para ligar os chips ao filtro. Para empresas reservadas, use `privateCompany` e publique apenas o rótulo genérico no campo `company`. |
| `skills` | Tecnologias por área, local de uso (`context`) e nível (`level`). Quando o contexto corresponde ao rótulo público de uma experiência ou projeto cadastrado, o card cria um atalho para esse registro. |
| `projects` | Descrição, problema, solução, resultado, stack, código público (`github`), demo, download e imagens com legenda, texto alternativo e dimensões. Quando tiver uma nova captura, atualize `images` e defina `imagePending` como `false`. |
| `cases` | Preencha todos os campos e pelo menos uma tecnologia em cada caso. A seção aparece ao completar o primeiro registro. Omita dados pessoais, nomes de clientes, IPs e credenciais. |
| `education` | Nome oficial do curso, instituição, ano e situação. A seção aparece quando todos os campos forem confirmados. |
| `contact` | E-mail público. Para disponibilizar o PDF pelo comando `resume` do terminal, adicione `assets/Curriculo_Igor_Coutinho.pdf` e altere `resumeAvailable` para `true`. |

A apresentação, os links de contato, os cartões básicos de projetos, o resumo das experiências e da stack e a lista de certificados estão no `index.html` para acesso com JavaScript desativado. O seletor usa `projects` para carregar a imagem e os detalhes do projeto escolhido. Ao alterar os resumos de projetos, experiências ou stack, atualize também os trechos equivalentes no HTML.

Atualize os certificados e os cursos no HTML e no inventário `data/certificates.json`. Registre certificados com data e carga horária quando constarem no comprovante. Para cursos, use a categoria `formacao` e indique o período com `start` e `end` no formato `AAAA-MM`. Publique comprovantes somente após revisar dados pessoais e códigos de validação.

## Contato e entrega de solicitações

A página `/contato/` envia o formulário para `/api/solicitacoes`. Por padrão, o formulário em prévias da Vercel permite validar os campos com dados fictícios sem disparar mensagens. Em produção, o envio só fica ativo após configurar as integrações na Vercel. A política publicada em `/privacidade/` descreve os dados, as finalidades e os canais usados. Revise a política antes de ativar a entrega e ao trocar de provedor.

| Variáveis do servidor | Configuração |
| --- | --- |
| `CONTACT_GMAIL_CLIENT_ID`, `CONTACT_GMAIL_CLIENT_SECRET`, `CONTACT_GMAIL_REFRESH_TOKEN` | Credenciais OAuth da [Gmail API](https://developers.google.com/workspace/gmail/api/guides/sending), com o escopo de envio `https://www.googleapis.com/auth/gmail.send`. |
| `CONTACT_EMAIL_FROM`, `CONTACT_EMAIL_TO` | Endereço da conta Gmail que autorizou o envio e e-mail de destino. Os pedidos incluem o endereço do visitante no campo `Reply-To`. |
| `CONTACT_TELEGRAM_TOKEN`, `CONTACT_TELEGRAM_CHAT_ID` | Token de um [bot do Telegram](https://core.telegram.org/bots/api#senddocument) e ID de um chat privado. Abra a conversa com o bot e use `/start` antes do primeiro envio. |
| `CONTACT_WHATSAPP_TOKEN`, `CONTACT_WHATSAPP_PHONE_ID`, `CONTACT_WHATSAPP_TO`, `CONTACT_WHATSAPP_TEMPLATE` | Token da [API oficial do WhatsApp Business](https://developers.facebook.com/docs/whatsapp/cloud-api/), ID do número remetente, outro número como destinatário (com DDI e DDD, somente em dígitos) e nome do modelo aprovado. Use um modelo em `pt_BR` com cabeçalho **Documento (PDF)** e corpo fixo, sem variáveis (por exemplo, “Você recebeu uma nova solicitação do seu portfólio. Consulte o documento anexo.”). O destinatário deve autorizar o recebimento. `CONTACT_WHATSAPP_GRAPH_VERSION` permite configurar outra versão da Graph API. |
| `CONTACT_REDIS_URL`, `CONTACT_REDIS_TOKEN` | URL REST e token do [Upstash Redis](https://upstash.com/docs/redis/features/restapi). Usado para limitar envios e evitar duplicidade. Os registros técnicos expiram em até 24 horas e não contêm o conteúdo do formulário. |
| `CONTACT_DELIVERY` | Use `telegram-test` ou `gmail-test` para testar o canal na prévia protegida. Use `live` para habilitar envios reais após completar as integrações. |

Use variáveis privadas do projeto, sem incluir tokens em arquivos públicos. Para testar a função localmente, instale dependências com `npm ci` e use `npx vercel dev`. Configure `VERCEL_ENV=preview` localmente para revisar o formulário em modo de teste. A entrega real envia o conteúdo no corpo do e-mail, com a captura opcional anexa, e em PDF no WhatsApp e no Telegram. O formulário informa quando o pedido chegou por e-mail e o envio aos outros canais ficou incompleto. Teste a entrega com dados fictícios nos seus próprios destinos antes de ativar em produção.

### Testar o Telegram

1. Abra uma conversa privada com o bot e envie `/start`.
2. Salve `CONTACT_TELEGRAM_TOKEN` e `CONTACT_TELEGRAM_CHAT_ID` como variáveis sensíveis. Restrinja as duas à prévia da branch `atualizacao-portfolio` e defina `CONTACT_DELIVERY=telegram-test` nessa mesma prévia.
3. Gere uma nova prévia com autenticação da Vercel ativa. Abra `/contato/` no endereço específico da implantação e clique em **Enviar teste ao Telegram**. O bot recebe um PDF fictício gerado pelo servidor.

### Autorizar o Gmail e testar o envio

1. Habilite a [Gmail API](https://console.cloud.google.com/apis/library/gmail.googleapis.com) em um projeto Google Cloud. Configure o público-alvo **Externo** no Google Auth Platform para uma conta Gmail pessoal e adicione essa conta como usuário de teste. Configure somente o escopo `https://www.googleapis.com/auth/gmail.send`.
2. Crie um cliente OAuth do tipo **Aplicativo da Web** com a URI de redirecionamento `https://developers.google.com/oauthplayground`. No [OAuth Playground do Google](https://developers.google.com/oauthplayground/), abra a engrenagem, marque **Use your own OAuth credentials** e use o ID e o segredo desse cliente.
3. Informe o escopo `https://www.googleapis.com/auth/gmail.send` no campo de escopos, autorize com a conta Gmail remetente e clique em **Exchange authorization code for tokens**. Use o valor de **Refresh token** na Vercel.
4. Cadastre `CONTACT_GMAIL_CLIENT_ID`, `CONTACT_GMAIL_CLIENT_SECRET` e `CONTACT_GMAIL_REFRESH_TOKEN` como variáveis sensíveis em **Preview** para a branch `atualizacao-portfolio`. Defina `CONTACT_EMAIL_FROM` com a conta que autorizou o envio, `CONTACT_EMAIL_TO` com o destino e `CONTACT_DELIVERY=gmail-test`.
5. Gere uma nova prévia protegida, abra `/contato/` no endereço específico da implantação e clique em **Enviar e-mail de teste**. Procure pelo protocolo exibido na caixa de entrada.

Antes de usar o envio real, confira o status do app OAuth. Com público **Externo** e status **Testing**, o Google emite um token de atualização que expira em sete dias para esse escopo. Autorize o Gmail novamente depois de publicar o app para receber o token que será usado na operação. [Regras de expiração do Google](https://developers.google.com/identity/protocols/oauth2#expiration)

## Estatísticas de visita

A página inicial e `/contato/` usam o script oficial do Vercel Web Analytics em implantações HTTPS no domínio `.vercel.app`. A integração conta visualizações e remove parâmetros e fragmentos das URLs antes do envio. Para conferir a coleta, abra essas páginas na prévia ou em produção e selecione o ambiente correspondente na aba **Analytics** da Vercel.

## Gerar capturas dos projetos

```sh
pip install playwright pillow
playwright install chromium
python scripts/gerar-prints.py
```

Configure `SITES` em `scripts/gerar-prints.py` com os endereços das demos. O Chromium captura a página inicial em 1440 × 900 e salva `assets/images/projects/<slug>/<slug>-01.png` e o equivalente em WebP. Em caso de falha, o script termina com um código de erro e preserva a captura existente. Para usar o Chromium instalado no sistema, execute `CHROMIUM_EXECUTABLE=/usr/bin/chromium python scripts/gerar-prints.py`.

Para projetos desktop, use capturas do repositório do aplicativo. O Network Diagnostic Suite usa a captura já versionada neste portfólio. O WebPulse usa a captura atual da demo e mantém imagens arquivadas na galeria. Ao atualizar uma captura, revise sua posição em `images`, as dimensões e o texto alternativo em `data/profile.json`.

## Créditos das imagens

- Corredor de racks e fundo da imagem de compartilhamento por **Taylor Vick**, via Unsplash. [Foto](https://unsplash.com/photos/M5tzZtFCOfs) · [URL otimizada](https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1600&q=80)
- Código na seção de contato por **Luca Bravo**, via Unsplash. [Foto](https://unsplash.com/photos/XJXWbfSo2f0) · [URL otimizada](https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80)
- Ilustração de perfil e capturas arquivadas reaproveitadas dos arquivos do portfólio. A captura atual do WebPulse veio da [demo pública](https://webpulsenetwork.vercel.app/).
- Fonte Geist distribuída sob a SIL Open Font License. [Licença](assets/fonts/OFL.txt)
