# GUIA DE PUBLICACAO — FXLumo Delivery (FATEC SSO + PSI)

## O que sera publicado

- **GitHub**: um unico repositorio com todo o projeto.
- **GitHub Pages**: pagina HTML/CSS/JS da pasta `docs/`.
- **Render**: servico Web Docker da pasta `api/`, baseado na imagem `easypi/json-server` do exemplo enviado.
- **Ligacao**: `docs/js/config.js` fornece a URL HTTPS da API; `docs/js/api.js` faz chamadas `fetch` a `/produtos`.
- **IIS**: opcionalmente hospeda a mesma pasta `docs/` no Windows Server 2019 com o dominio `catalogo.empresa.p2.br`.

O Pages **nao executa Docker**, e o Render **nao publica automaticamente o Pages**. A conexao e feita no navegador pelo JavaScript, portanto a URL HTTPS do Render precisa ser inserida no arquivo de configuracao apos a primeira publicacao.

## A. Conferir o pacote no seu Windows

1. Descompacte **todo o ZIP** (nao abra/execute diretamente dentro do ZIP).
2. Abra PowerShell nessa pasta; confira `docs/index.html`, `api/Dockerfile` e `api/data/db.json`.
3. Opcional: `node scripts/verificar-projeto.js`. Nao depende de npm.

## B. Testar Docker localmente (se tiver Docker Desktop)

Abra o Docker Desktop e execute:

```powershell
cd api
docker compose up -d
docker compose ps
```

Abra `http://localhost:3000/produtos` (deve retornar JSON). Depois, **em outro terminal**, volte a pasta `docs` e execute:

```powershell
cd docs
python -m http.server 5500
```

Abra `http://localhost:5500` e `http://localhost:5500/admin.html`. A URL de teste `http://localhost:3000` ja vem configurada em `docs/js/config.js`. Sem Docker Desktop, pode pular esta fase e testar diretamente apos publicar a API no Render.

Para parar localmente: dentro de `api`, `docker compose down`.

## C. Criar repositorio GitHub e enviar os arquivos

1. Acesse https://github.com/new e crie, por exemplo, o repositorio `fxlumo-delivery`.
2. Nao crie um README separado na tela do GitHub, porque este pacote ja contem um.
3. Abra PowerShell **na raiz da pasta extraida** (nao em `docs` ou `api`).
4. Execute, substituindo seu usuario e o nome do repo:

```powershell
git init
git add .
git commit -m "chore: importa estrutura inicial do projeto integrado"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/fxlumo-delivery.git
git push -u origin main
```

Alternativa sem Git CLI: na pagina do repositorio, clique **Add file → Upload files** e envie o conteudo extraido com as subpastas preservadas. Nao envie o ZIP como unico arquivo.

IMPORTANTE SOBRE A NOTA: mantenha commits honestos nas alteracoes feitas daqui em diante; importar um projeto pronto nao cria automaticamente um historico de aulas. Nao retrodate commits.

## D. Publicar a API DOCKER no Render

1. Acesse https://dashboard.render.com.
2. **New → Web Service → Git Provider → GitHub**; autorize o repo e selecione `fxlumo-delivery`.
3. Nome sugerido: `fxlumo-delivery-api` (pode estar ocupado).
4. Branch: `main`. **Language / Runtime: Docker**.
5. **Root Directory: `api`**. Se a interface nao mostrar esse campo, deixe root vazio e defina **Dockerfile Path: `api/Dockerfile`** com o contexto apontando para `api`; a primeira opcao e a mais simples.
6. **Dockerfile Path:** `Dockerfile` se escolheu Root Directory `api` (ou o caminho correspondente da interface).
7. **Environment Variables:** crie `PORT` com valor `3000`. O Dockerfile ja coloca o json-server para escutar em `0.0.0.0:3000`.
8. Escolha o plano disponivel para sua conta e clique **Deploy Web Service**.
9. Aguarde o status `Live`. Copie a URL HTTPS, por exemplo, `https://fxlumo-delivery-api.onrender.com` (NOME APENAS ILUSTRATIVO).
10. Abra `https://SUA_URL.onrender.com/produtos`. **O JSON com a lista deve aparecer.** Tire o print.

Se o Render der erro: abra **Logs** e verifique o caminho do Dockerfile, a porta 3000, o CMD do container e o `db.json`. Nao crie um segundo servico Static Site no Render: a interface fica no GitHub Pages.

## E. CONECTAR GitHub Pages AO RENDER (PASSO MAIS IMPORTANTE)

Depois de ter a URL REAL da API no Render, edite o arquivo `docs/js/config.js` na pasta local e substitua `http://localhost:3000` por `https://SEU-SERVICO.onrender.com` (sem barra no final e sem `/produtos`).

**Alternativa automatica no PowerShell, executando da raiz:**

```powershell
.\scripts\configurar-api-render.ps1 -Url "https://SEU-SERVICO.onrender.com"
```

Se a politica do PowerShell impedir a execucao, basta editar `docs/js/config.js` manualmente (nao ha necessidade de mudar a politica de seguranca).

Envie esta alteracao para o GitHub:

```powershell
git add docs/js/config.js
git commit -m "feat: conecta frontend a API HTTPS do Render"
git push
```

Se enviou pelo navegador, abra `docs/js/config.js` no GitHub, clique em **Edit** (lapis), atualize o endereco e salve um commit.

**Detalhe:** a engrenagem no proprio site permite trocar a API para testes, mas salva apenas no navegador do usuario. **Para funcionar para o professor**, altere obrigatoriamente o `config.js` no repositório.

## F. Ativar GitHub Pages

No repositorio do GitHub:

1. **Settings → Pages**.
2. **Build and deployment → Source: Deploy from a branch**.
3. Branch: **main**; Folder: **/docs**. Clique **Save**.
4. Abra a URL mostrada pelo GitHub, geralmente `https://SEU_USUARIO.github.io/fxlumo-delivery/`.
5. Abra **Estoque / Admin**. Cadastre um produto de teste e confira o resultado no catalogo.
6. Se a API nao abrir, confira `docs/js/config.js` no GitHub (nao pode ficar `localhost`) e console F12 → Network.

Dica: o site usa caminhos relativos e nao exige build (`npm install` nao e necessario). O Render gratuito pode demorar a responder ao primeiro acesso.

## G. Demonstrar os requisitos de PSI

No GitHub Pages, faca **prints reais** dos testes abaixo:

- Vitrine com 10 produtos vindos da API (`GET /produtos`).
- Detalhes de um produto (clique em `Ver detalhes`).
- Campo de busca e filtro por categoria.
- Imagens publicas dos produtos.
- Admin: cadastre um produto (`POST /produtos`), edite (`PUT /produtos/:id`), remova (`DELETE /produtos/:id`).
- Admin: use `+ Entrada` e `− Baixa`, teste estoque igual a zero e verifique o status na vitrine.
- DevTools → Network com GET, POST, PUT, DELETE funcionando.
- GitHub: secao de commits reais para a parte de versionamento.

### Imagens Cloudinary

O projeto inicia com fotos demonstrativas publicas do Unsplash para evitar cards vazios. **Para atender literalmente ao gerenciamento em nuvem exigido, use Cloudinary:** crie conta, acesse Media Library, envie imagens que pode utilizar, copie as URLs publicas HTTPS (geralmente `https://res.cloudinary.com/...`) e altere `imagem` no painel de administracao ou `api/data/db.json` antes do deploy. Nao coloque credenciais/chaves privadas no codigo. Registre um print da biblioteca de imagens.

## H. Usar no Windows Server (SSO) e tirar prints faltantes

- No servidor, copie o CONTEUDO de `docs/` para `C:\inetpub\wwwroot\`.
- Acesse do Windows CLIENTE `http://catalogo.empresa.p2.br/`.
- Na VM CLIENTE, abra **tambem** a URL `https://SEU-SERVICO.onrender.com/produtos` e tire print mostrando os dados.
- Verifique se o Windows Cliente continua com Host-Only DHCP `192.168.56.10`, DNS `192.168.56.10` e placa NAT conectada.
- O PDF `sso/RELATORIO_SSO_FXLUMO.pdf` inclui os prints anteriores, mas **nao** provas de Render publicadas ainda: acrescente essas evidencias reais antes de entregar se exigido.

## I. Entregar as Issues

- **SSO:** anexe `sso/RELATORIO_SSO_FXLUMO.pdf` (idealmente com print adicional da API/Render), e informe os testes.
- **PSI:** cole os links **GitHub repo**, **GitHub Pages**, **Render `/produtos`** e, se possivel, imagens de CRUD e historico.

## Problemas comuns

| Sintoma | Causa provavel / correcao |
|---|---|
| GitHub Pages exibe produtos vazios | API ainda `localhost` ou Render nao iniciado; edite `docs/js/config.js` |
| Erro `Failed to fetch` | URL errada, CORS, Render inativo ou indisponivel; veja F12 → Network |
| CORS bloqueou POST/PUT | Verifique OPTIONS/preflight e configuracao da imagem json-server (CORS ativo por padrao) |
| Render fica no build | Confira `Root Directory = api`, `Dockerfile`, logs |
| Site publico nao atualizou | Aguarde deploy do Pages e force recarga Ctrl + F5 |
| CRUD funciona mas depois perde dados | Render sem armazenamento persistente; o `db.json` na imagem e efemero |
| Imagens externas nao carregam | URL invalida ou bloqueada; use Cloudinary HTTPS |

### LIMITES IMPORTANTES

A API demonstrativa nao tem login/autorizacao, logo qualquer pessoa com a URL pode fazer alteracoes: nao a use com dados reais. O `json-server` sobre arquivo no Render gratuito nao garante persistencia apos redeploy/reinicio; demonstrar atualizacoes durante uma execucao nao equivale a ter um banco de dados persistente. Nao e um controle de estoque seguro para multiplos usuarios simultaneos.


## Ajustes ap?s a auditoria

A configura??o entregue agora usa localhost automaticamente apenas ao abrir o site em localhost/127.0.0.1; Pages e IIS precisam de URL configurada. Uma URL HTTPS fixa em config.js tem prioridade sobre a engrenagem/localStorage para evitar configura??o local antiga em produ??o. O script configurar-api-render.ps1 permanece dispon?vel.

O Dockerfile respeita a vari?vel PORT, com padr?o 3000, e foi constru?do e testado localmente em 3200. Compose teve configura??o validada, sem modificar seus volumes. Isso n?o prova deploy no Render. Guarde os logs reais de build/start e teste /produtos, POST, PUT e DELETE ap?s publicar. Execute OPTIONS com Origin igual ao Pages e Access-Control-Request-Method PUT antes de declarar CORS de produ??o conclu?do.

N?o execute novamente git init/importa??o neste checkout: j? h? hist?rico incremental real em main. Configure o remote correto e fa?a push somente com autoriza??o. Veja ENTREGA.md para pend?ncias. Imagens provis?rias t?m falhas observadas; substituir por URLs pr?prias e testar todas antes da entrega.
