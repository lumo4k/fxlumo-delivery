# Testes realizados

Data local: 27/11/2026, America/Sao_Paulo (evidências JSON usam UTC em 28/11/2026). Windows, Node, Docker Desktop Linux; Chromium headless via Playwright. Testes automatizados, sem sessão manual de usuário. Nenhum teste de produção executado.

| ID | Procedimento / ambiente | Resultado obtido | Status | Evidência |
|---|---|---|---|---|
| T01 | testar-api.js, Docker local 3100 e 3200 | GET 200, 10 produtos | PASSOU | api-local.json (última execução: 3200) |
| T02 | Chromium/3100 | Quantidade de cards igual aos ativos da API | PASSOU | navegador.json e screenshots |
| T03 | Abrir primeiro produto, comparar nome e Escape | Nome correto e modal fecha | PASSOU | navegador.json |
| T04 | Busca por nome em maiúsculas; teste Node com ÁGUA/agua | Resultado encontrado | PASSOU | navegador.json; testar-unidades.js |
| T05 | Selecionar categoria | Filtragem executada; regra isolada também testada | PASSOU | mesmos arquivos |
| T06 | Busca e categoria juntas | Interseção, inclusive vazia | PASSOU | mesmos arquivos |
| T07 | Formulário → POST → consultar API → reload | 201 na API, produto permanece após refresh | PASSOU | navegador.json; api-local.json |
| T08 | Editar preço no painel e consultar API | Preço 15 persistido; PUT 200 | PASSOU | mesmos arquivos |
| T09 | Confirmar exclusão e consultar ID | DELETE 200 e GET 404 | PASSOU | mesmos arquivos |
| T10 | Prompt de entrada +2 sobre 3 | Saldo 5 na API | PASSOU | navegador.json |
| T11 | Prompt de baixa 5 sobre 5 | Saldo zero na API | PASSOU | navegador.json |
| T12 | Baixa de 1 sobre zero; unidades negativas/fracionárias | Saldo permanece zero; função rejeita valores inválidos | PASSOU | navegador.json; testar-unidades.js |
| T13 | Zero e limites do mínimo | Status out/low/ok corretos na regra compartilhada | PASSOU | testar-unidades.js |
| T14 | Desativar no painel e abrir vitrine | Oculto na vitrine, Inativo no admin | PASSOU | navegador.json |
| T15 | Inspeção visual dos screenshots | Parte das fotos externas funciona; há fallback por falhas. Acervo Cloudinary próprio não fornecido | FALHOU | catalogo-375.png; demais screenshots |
| T16 | URL real do Pages | Sem repositório remoto/URL; não publicado | BLOQUEADO | git remote -v vazio |
| T17 | URL real do Render | Serviço não fornecido/criado | BLOQUEADO | sem URL |
| T18 | OPTIONS com origem https://example.github.io na API local | 204, allow-origin *, métodos incluem PUT/PATCH/POST/DELETE | PASSOU | api-local.json; produção BLOQUEADA |
| T19 | Medir scrollWidth em catálogo/admin, 375/768/1366/1920 | Sem overflow de página; tabela tem rolagem própria | PASSOU | 8 PNG e navegador.json |
| T20 | Abortar GET no navegador; simular HTTP 503/JSON inválido/rede/AbortError no Node | Feedback de erro e rejeições corretas | PASSOU | navegador.json; testar-unidades.js |
| T21 | Reload do painel após cadastro; GET após cada PUT | Dados permanecem na mesma execução | PASSOU | navegador.json; api-local.json |
| T22 | git log e diffs; comparação com importação | Commits reais, SSO e base original intactos | PASSOU | git log; ENTREGA.md |

## Reproduzir

Sem dependências: `node scripts/verificar-projeto.js` e `node --test scripts/testar-unidades.js`.

API isolada (não monta db.json original):

```powershell
docker run -d --name fxlumo-auditoria -p 127.0.0.1:3100:3000 easypi/json-server /data/db.json --host 0.0.0.0 --port 3000
docker cp api/data/db.json fxlumo-auditoria:/data/db.json
docker restart fxlumo-auditoria
node scripts/testar-api.js http://localhost:3100
```

Dockerfile: `docker build -t fxlumo-api-auditoria api`; executar com `-e PORT=3200 -p 127.0.0.1:3200:3200` e chamar `node scripts/testar-api.js http://localhost:3200`. A evidência é sobrescrita pela última execução. O script cria apenas um registro temporário e tenta removê-lo em finally. Não apontar para bases de terceiros.

Navegador: `npm install --no-save --package-lock=false --ignore-scripts playwright`; `npx playwright install chromium` se necessário; `node scripts/testar-navegador.js` com a API de teste em 3100. O script inicia e encerra o servidor estático na porta 5500. Pode usar `FXLUMO_CHROMIUM` com caminho do Chromium instalado (nesta execução usado chromium-1208). Node/Playwright são ferramentas de QA, não dependências do site.

Limites: timeout foi simulado, não aguardado por 25 segundos reais; não houve leitor de tela, Lighthouse ou validação formal W3C. Persistência após suspensão/redeploy não foi testada e não é garantida. CORS público e CRUD a partir do Pages aguardam deploy. Inspeção de imagem foi visual, sem comprovação integral do acervo externo. Compose teve configuração validada; CRUD foi executado em containers isolados.
