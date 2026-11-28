# Entrega FXLumo Delivery

## Situação

Sistema existente aproveitado: vitrine, busca/filtro, detalhes, CRUD, métricas e estrutura Docker. Foram corrigidas regras de validação, leitura de saldo antes de atualizar, exclusão lógica de inativos na contagem de esgotados, configuração pública prioritária e erros JSON/recarga. Design azul/grafite com foco, movimento reduzido e navegação mobile. Testes reais locais disponíveis em TESTES_REALIZADOS.md.

**Entrega pública ainda pendente.** Não houve push ou publicação. Preencher somente com URLs reais verificadas:

| Destino | URL / situação |
|---|---|
| GitHub | Não configurado |
| GitHub Pages | Não publicado |
| API Render /produtos | Não publicada |
| Cloudinary próprio | Não fornecido |

## Histórico efetivo

| Commit | Funcionalidade / verificação |
|---|---|
| ed54eeb — chore: registra pacote recebido e auditoria inicial | Importação explícita; validador original passou |
| 221bfde — fix: centraliza regras e corrige integracao de estoque e API | Regras e cliente HTTP; 6 testes Node e CRUD/CORS Docker local |
| 9afb573 — style: aplica identidade azul e valida layouts responsivos | Azul/grafite, foco, motion e 8 screenshots Chromium |
| 8160520 — fix(admin): preserva erro quando recarga da lista falha | Feedback; fluxos de navegador passaram |
| 0633290 — chore(deploy): valida Docker com PORT e prepara configuracao publica | Build, CRUD/CORS em 3200, links e contrato da base |

Os commits adicionais de testes/documentação estão em `git log --oneline`. Nenhum histórico foi reescrito ou retrodatado. Repositório inicialmente ausente; primeiro commit contém o pacote recebido, não atribui seu desenvolvimento a esta execução.

## Evidências e pendências

GET/POST/PUT/DELETE e CORS: `entrega/evidencias/api-local.json`. Navegador/estoque/refresh/responsividade: `entrega/evidencias/navegador.json` e oito screenshots. Matriz T01–T22 em TESTES_REALIZADOS.md. T15 tem falha parcial nas fotos; T16/T17 bloqueados; T18 aprovado apenas localmente.

Para concluir: disponibilizar repositório remoto e serviço Render, configurar a URL real, publicar main /docs, validar CRUD e CORS na origem pública, substituir fotos provisórias por acervo próprio e capturar evidências. Nenhuma credencial privada deve entrar em docs/. Deploy externo exige acesso/autorização; não houve criação de serviços nem contratação.

SSO: PDF e 12 PNG preservados byte a byte em relação à importação. Nenhuma configuração de VM ou rede foi alterada. O novo site ainda precisa ser copiado e testado no IIS pelo responsável pela infraestrutura.
