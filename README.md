# FXLumo Delivery — Projeto Integrado FATEC São Roque

**Disciplinas:** Servidores e Sistemas Operacionais (SSO) + Programação de Sítios Internet (PSI)  
**Nicho:** hamburgueria / catálogo e estoque  
**Tecnologias:** HTML, CSS, JavaScript puro, json-server, Docker, Render, GitHub Pages, Windows Server (DHCP/DNS/IIS)


> **PUBLICACAO RAPIDA:** Leia [GUIA_DE_PUBLICACAO.md](GUIA_DE_PUBLICACAO.md) antes de publicar. O GitHub Pages e o Render sao servicos separados e voce precisa colar a URL HTTPS real do Render em `docs/js/config.js` para que todos os visitantes vejam os produtos.

## Pastas
- `docs/` — site para GitHub Pages e IIS (catálogo, detalhes e administração)
- `api/data/db.json` — produtos iniciais e estoque
- `api/docker-compose.yml` — API local (adaptada do ZIP enviado pelo professor)
- `api/Dockerfile` — API para Render
- `sso/` — evidências e documentação da infraestrutura
- `entrega/` — roteiro dos passos finais e prints pendentes
- `GUIA_DE_PUBLICACAO.md` — passo a passo completo de GitHub, Render, Pages, IIS e prints
- `scripts/` — validador local do pacote e assistente de configuração da URL Render

## 1. Rodar a API no computador (Docker Desktop ligado)

```powershell
cd api
docker compose up -d
docker compose ps
```
Abra `http://localhost:3000/produtos` no navegador. Para inspecionar erros: `docker compose logs -f json-server`.

## 2. Rodar o front-end local

Em outro terminal, a partir da raiz do projeto:

```powershell
cd docs
python -m http.server 5500
```

Abra `http://localhost:5500` para o catálogo e `http://localhost:5500/admin.html` para o painel.

O endereço padrão da API em `docs/js/config.js` é `http://localhost:3000`. Também pode clicar na engrenagem ⚙ do site para configurar outra URL. A engrenagem salva a URL apenas no seu navegador; para que TODOS os visitantes do GitHub Pages usem a API, atualize `docs/js/config.js` com o endereço público do Render e publique essa alteração.

## 3. Publicar API no Render (sem executar Docker localmente)

1. Suba a pasta do projeto toda ao GitHub, em repositório público ou privado.
2. No Render, selecione **New → Web Service** e conecte o repositório.
3. Em **Root Directory**, configure `api`.
4. Em **Language / Runtime**, escolha `Docker`. O `Dockerfile` da pasta `api` será usado.
5. Em **Environment**, crie `PORT=3000` (a imagem da API escuta na porta 3000).
6. Se houver opção de plano gratuito, escolha Free para demonstração (quando disponível).
7. Clique em **Deploy Web Service**. Espere o status **Live**.
8. Abra `https://NOME-DO-SERVICO.onrender.com/produtos` e confira a lista JSON.
9. Edite `docs/js/config.js`: troque `http://localhost:3000` por `https://NOME-DO-SERVICO.onrender.com`.
10. Faça commit/push da alteração para refletir no GitHub Pages.

**Atenção:** o Render gratuito usa filesystem efêmero. O CRUD atualiza o `db.json` em execução, mas **as alterações podem desaparecer em reinicializações e novos deploys**. Não prometa persistência permanente; demonstre CRUD na mesma execução, evite redeploy antes da avaliação, ou adote armazenamento persistente compatível se exigido pelo professor.

## 4. Publicar o site no GitHub Pages

No GitHub: **Settings → Pages → Deploy from a branch → main → /docs → Save**. A URL geralmente será `https://SEU_USUARIO.github.io/NOME_REPOSITORIO/`.

A aplicação é totalmente estática e usa caminhos relativos, compatíveis com o prefixo `/NOME_REPOSITORIO/`.

## 5. Teste de aceitação PSI (faça e registre prints)

1. Vitrine carrega produtos pela API.
2. Busca por nome e ingrediente filtra resultados.
3. Seletor de categoria filtra produtos.
4. Botão **Ver detalhes** abre modal com descrição, imagem e disponibilidade.
5. Admin → **Novo produto** cria registro.
6. Admin → **Editar** altera nome ou preço.
7. Admin → **+ Entrada** e **− Baixa** alteram quantidades e não permitem saldo negativo.
8. Vitrine atualiza o estoque depois de recarregar a página.
9. Admin → **Excluir** apaga o registro com confirmação.
10. Verifique a aba **Network** no navegador: GET, POST, PUT e DELETE em `/produtos`.
11. No Windows Cliente da VM, abra a URL `/produtos` do Render e faça um print.

## 6. IIS local

Copie **o conteúdo da pasta `docs/`** para `C:\inetpub\wwwroot\` no Windows Server, mantendo `index.html`, `admin.html`, pastas `css` e `js` na raiz do IIS.

Abra a partir do Windows Cliente:
`http://catalogo.empresa.p2.br/`.

Atenção: se configurar a URL do Render com HTTPS, ela também funciona no site HTTP do IIS para requisições GET/fetch; jamais use URL localhost no IIS esperando que a VM cliente acesse o backend do host.

## Segurança e limites

- Admin sem login e API com escrita aberta: **apenas demonstração acadêmica**, não usar em produção.
- Imagens de exemplo via CDN externo do Unsplash; antes da entrega, **substitua por imagens que você carregou em Cloudinary** para cumprir estritamente a exigência de hospedagem sob sua gestão, se necessário.
- Controle simples de estoque por atualização PUT do produto: **não possui transação atômica**, adequado somente à demonstração com um usuário.
- Dados iniciais são fictícios.

## Versionamento

Faça commits reais e incrementais: por exemplo `chore: estrutura inicial`, `feat: catalogo`, `feat: busca e filtros`, `feat: CRUD admin`, `feat: estoque`, `docs: evidencias SSO`. Não simule datas passadas nem forje histórico de commits.

## Entrega

- **SSO:** anexe o PDF em `sso/` à Issue da disciplina, junto com evidências faltantes.
- **PSI:** coloque URL do repositório + URL do GitHub Pages na Issue.
- **API:** inclua também URL pública do Render `/produtos` para comprovar integração.


## Auditoria e valida??o desta execu??o

Consulte [PLANO_DESENVOLVIMENTO.md](PLANO_DESENVOLVIMENTO.md), [TESTES_REALIZADOS.md](TESTES_REALIZADOS.md), [CHECKLIST_PSI.md](CHECKLIST_PSI.md) e [ENTREGA.md](ENTREGA.md). API e navegador foram testados localmente; publica??o e imagens definitivas est?o pendentes.

### Arquitetura e contrato

- config.js: URL de ambiente; usa localhost automaticamente somente em localhost/127.0.0.1. Preencher HTTPS real para Pages/IIS. Quando h? HTTPS no arquivo, ele prevalece sobre localStorage; a engrenagem serve para configura??o local quando n?o h? URL HTTPS fixa.
- api.js: Fetch, timeout de 25s, erros HTTP/JSON e m?todos REST.
- domain.js: valida??o, disponibilidade, busca/filtros e c?lculo de saldo compartilhados, sem depend?ncia de DOM.
- ui.js: moeda, mensagens e di?logo de configura??o.
- catalogo.js: GET, cards e detalhes; admin.js: formul?rio, m?tricas e grava??es.

Produto: id (n?mero ou string opaca), nome, descricao, categoria, preco, estoque, estoqueMinimo, imagem HTTPS e ativo booleano. Categorias: Hamb?rgueres, Combos, Acompanhamentos e Bebidas. Pre?o positivo; estoques inteiros n?o negativos. Zero ? esgotado, 1 at? m?nimo ? estoque baixo, acima ? dispon?vel. Inativo fica oculto na vitrine e identificado no admin. M?trica total inclui inativos, indicadores de disponibilidade consideram ativos.

| Endpoint | Opera??o |
|---|---|
| GET /produtos | listar |
| GET /produtos/:id | consultar saldo atual |
| POST /produtos | criar sem enviar ID; servidor gera |
| PUT /produtos/:id | substituir produto completo |
| DELETE /produtos/:id | excluir |

Na imagem testada IDs novos foram strings; o cliente n?o converte IDs para n?mero. Um GET antes do PUT reduz uso de saldo antigo, mas n?o evita disputas entre usu?rios. Valida??o ? do front-end; a API aberta aceita escrita direta e n?o imp?e estas regras.

### Comandos de qualidade

`node scripts/verificar-projeto.js` verifica sintaxe, contrato do db.json e links locais. `node --test scripts/testar-unidades.js` executa 6 testes. Scripts testar-api.js e testar-navegador.js e ambientes est?o explicados em TESTES_REALIZADOS.md. O site n?o precisa de npm; Playwright ? opcional para QA.

### Docker e publica??o

O Dockerfile respeita PORT, padr?o 3000. Build e CRUD/CORS foram testados localmente com PORT=3200. No Render: root api, runtime Docker, Dockerfile, PORT=3000; consultar logs e /produtos. Somente ap?s responder publicamente, preencher config.js, publicar GitHub Pages main /docs e repetir os testes com a origem real. Sem autentica??o real, acervo Cloudinary pr?prio ou URLs p?blicas nesta entrega local.

Refer?ncia do professor consultada: https://github.com/fernandoleonid/container-json-server (redireciona ao reposit?rio docker-compose-json-server). A imagem easypi/json-server foi mantida. Filesystem ef?mero exige demonstra??o na mesma execu??o; armazenamento dur?vel pode exigir disco persistente compat?vel ou outra solu??o autorizada pelo professor, sem contrata??o autom?tica.
