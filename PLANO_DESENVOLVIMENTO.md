# Plano e auditoria — FXLumo Delivery

Auditoria em 27/11/2026. Pacote recebido sem `.git` e sem ZIP: integridade do arquivo ZIP não verificável. Histórico começa com importação explícita do material existente. PDF e 12 imagens SSO preservados; infraestrutura não alterada.

## Estado inicial

Existem vitrine, modal nativo, busca normalizada, filtros combinados, CRUD, formulário, métricas e Docker. DOM utiliza textContent. Validador inicial passou (10 produtos e sintaxe). Isso não comprova execução no navegador/API.

Problemas: configuração local sobrepõe produção; categoria e URL validadas parcialmente; campos numéricos vazios aceitos como zero; estoque usa saldo antigo; ausência de bloqueio global de gravações; inativos confundidos com esgotados; tema amarelo em vez de azul; foco e movimento reduzido incompletos. Docker usa porta fixa. Imagens Unsplash provisórias. Nenhuma URL pública fornecida.

## Acompanhamento

| Etapas | Status | Commit | Verificação / critério |
|---|---|---|---|
| 01 Auditoria/importação | CONCLUÍDO | consultar histórico: chore: registra pacote recebido e auditoria inicial | node scripts/verificar-projeto.js passou |
| 02–05 Design/layout/responsividade | EM ANDAMENTO | — | preservar layout; azul, foco, movimento reduzido; testar 375/768/1366/1920 |
| 06–12 Cliente HTTP e catálogo | EM ANDAMENTO | — | corrigir configuração; testes de busca/status/erros e GET real |
| 13–21 Admin e estoque | EM ANDAMENTO | — | validação compartilhada, saldo recente e bloqueio de gravação; CRUD real |
| 22 Imagens | BLOQUEADO | — | URLs provisórias; falta acervo Cloudinary do usuário |
| 23–24 Docker/Render | EM ANDAMENTO | — | testar imagem do professor, CRUD e CORS; configurar PORT |
| 25 Integração pública | BLOQUEADO | — | sem serviço Render e URL real |
| 26 Pages | BLOQUEADO | — | arquivos presentes; falta repositório remoto e publicação autorizada |
| 27–28 Erros/testes | EM ANDAMENTO | — | automatizar testes relevantes; separar navegador e produção |
| 29–30 Documentação/entrega | EM ANDAMENTO | — | matriz T01–T22 com evidências e pendências |

Não há transações atômicas no json-server. Render efêmero não garante persistência após reinício. Admin e API são demonstrações sem autenticação.

## Incremento de regras e API

Importação: `ed54eeb`. Correções das etapas 06–21 e 27–28: regras compartilhadas testadas, prioridade HTTPS, JSON inválido, saldo consultado novamente e bloqueio de gravações. Seis testes Node passaram. Teste real com imagem do professor na porta 3100 passou: GET 200 (10 itens), POST 201 com ID string, PUT 200, DELETE 200 e GET 404; OPTIONS 204 com CORS. Evidência: `entrega/evidencias/api-local.json`. Isso testa a API local e funções isoladas; interação visual e refresh de página continuam pendentes. Commit deste incremento identificado pela mensagem `fix: centraliza regras e corrige integracao de estoque e API`.

## Incremento visual verificado

Regras/API: `221bfde`. Identidade azul/grafite, foco global, tabela navegável pelo teclado, modais nomeados, cabeçalho com quebra mobile e prefers-reduced-motion. Playwright/Chromium passou em catálogo e admin a 375, 768, 1366 e 1920px, sem overflow da página (tabela com rolagem interna). Oito screenshots e `navegador.json` em entrega/evidencias. Fluxos reais de cadastro, refresh, edição, entrada, baixa, saldo inválido, exclusão, detalhes/Escape e erro de API passaram. Imagens externas têm falhas individuais e fallback; acervo definitivo continua pendente. Etapas 02–05 TESTADO; visual preserva composição recebida. Etapas 07–21 TESTADO localmente, sem equivaler a produção.

## Recuperação de falhas

Visual: `9afb573`. A recarga administrativa agora retorna resultado; confirmação de gravação não esconde uma falha ao recarregar a lista. Nova execução completa de `testar-navegador.js` passou. Etapa 27 TESTADO localmente.

## Preparação de publicação

Feedback: `8160520`. Dockerfile agora respeita PORT (padrão 3000), mantém easypi/json-server e escuta 0.0.0.0. Build e CRUD/CORS reais passaram em PORT=3200; evidência api-local.json registra esse ambiente. `docker compose config --quiet` passou; Compose original preservado. config.js só usa localhost automaticamente em localhost/127.0.0.1. Em IIS/Pages é necessário configurar a API. Etapas 23–24 TESTADO localmente; deploy público BLOQUEADO. Etapa 26 IMPLEMENTADO: assets relativos e .nojekyll presentes, sem publicação.

## Complemento de integração

Deploy local: `0633290`. Teste adicional passou: produto desativado some da vitrine e permanece no admin com status Inativo. Erro de rede coberto no cliente HTTP; timeout por AbortError simulado. Nova execução: 6 testes Node e 22 verificações Chromium passaram. Comparação Git confirmou SSO e db.json originais sem alterações. Os screenshots são automatizados; não foram executados testes manuais por uma pessoa nem auditoria completa de acessibilidade.


## Estado final local (prevalece sobre o quadro inicial hist?rico)

| Etapa | Status | Commit | Teste / observa??o |
|---|---|---|---|
| 01 Auditoria | CONCLU?DO | ed54eeb | Validador e importa??o expl?cita |
| 02 Design system | TESTADO | 9afb573 | Screenshots Chromium |
| 03 Layout cat?logo | TESTADO | 9afb573 | 4 larguras |
| 04 Layout admin | TESTADO | 9afb573 | 4 larguras |
| 05 Responsividade | TESTADO | 9afb573 | 8 medi??es sem overflow |
| 06 Cliente HTTP | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 07 GET | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 08 Renderiza??o | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 09 Detalhes | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 10 Busca | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 11 Filtros | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 12 Disponibilidade | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 13 Listagem admin | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 14 POST | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 15 PUT | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 16 DELETE | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 17 Valida??es | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 18 Entrada | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 19 Baixa | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 20 Indicadores | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 21 Sincroniza??o | TESTADO | 221bfde / ae7e086 | Node e/ou Chromium/API local; ver matriz e limites |
| 22 Imagens | BLOQUEADO | ? | Fotos provis?rias falham; falta acervo pr?prio |
| 23 Docker local | TESTADO | 0633290 | Container CRUD; Compose config, n?o ciclo completo Compose |
| 24 Render prepara??o | TESTADO | 0633290 | Dockerfile PORT=3200; servi?o p?blico pendente |
| 25 Integra??o p?blica | BLOQUEADO | ? | Falta URL Render |
| 26 Pages | IMPLEMENTADO | 0633290 | Assets preparados; publica??o bloqueada |
| 27 Erros | TESTADO | 8160520 | Navegador e simula??es Node |
| 28 Testes | TESTADO | ae7e086 | 6 Node e 22 verifica??es Chromium |
| 29 Documenta??o | CONCLU?DO | commit docs final, ver git log | README/guia/contrato/limites atualizados |
| 30 Entrega | IMPLEMENTADO | commit docs final, ver git log | Checklist e matriz criados; evid?ncia p?blica pendente |

N?o se grava o hash do pr?prio commit dentro dele; os identificadores do incremento documental final s?o resolvidos por git log. Nenhum commit foi criado apenas para preencher hashes.
