# IH NOC · Portfólio de Igor Coutinho

Portfólio de TI em português do Brasil, com experiência em suporte ERP, SQL, redes e infraestrutura. O site usa HTML, CSS e JavaScript puros e é servido pela Vercel sem etapa de build. [Abrir o portfólio](https://igorcoutinho.vercel.app/)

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
