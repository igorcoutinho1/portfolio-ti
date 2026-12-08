# IH NOC · Portfólio de TI

Portfólio de Igor Coutinho, analista de suporte ERP em Marília, SP.

## Rodar no computador

Na pasta do projeto, execute `python -m http.server 8000` e abra [localhost:8000](http://localhost:8000). A página lê arquivos JSON via HTTP.

## Atualizar conteúdo

- `data/projects.json` reúne as descrições, capturas e links dos projetos.
- `data/certificates.json` recebe título, instituição, data de conclusão no formato `AAAA-MM-DD` e carga horária. Os campos de imagem, dimensões e link público de credencial são opcionais. Inclua apenas comprovantes preparados para publicação. Uma credencial pode aparecer apenas com seus dados.
- `data/timeline.json` recebe cargo (`role`), empresa (`company`), período (`period`) e descrição (`description`). A seção aparece após o primeiro registro.
- `data/education.json` recebe curso (`course`), instituição (`institution`), período (`year`) e descrição (`description`). A seção aparece após o primeiro registro.
