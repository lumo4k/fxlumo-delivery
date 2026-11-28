# Roteiro de entrega - 27/11/2026

## Já comprovado pelos prints enviados (SSO)
- Windows Server 2019 com Host-Only (`192.168.56.10`) e NAT (`10.0.3.15`)
- DHCP `Delivery-LAN` ativo e cliente com concessão do Windows Server (`192.168.56.102`)
- DNS `empresa.p2.br`, registros A `catalogo` e `srv01` para `192.168.56.10`
- Resolução de `catalogo.empresa.p2.br` e de `github.com` pelo cliente
- IIS instalado, porta 80 aberta, página acessada pelo cliente via domínio interno
- Servidor DHCP integrado do VirtualBox Host-Only desativado

## Prints pendentes (não foram inventados no relatório)
1. Render: painel do serviço publicado (status Live), URL de `/produtos` com JSON visível NO WINDOWS CLIENTE.
2. IIS: catálogo real `http://catalogo.empresa.p2.br/` (não somente `teste-sso.html`) se o professor exigir hospedagem da aplicação inteira.
3. GitHub Pages: navegador exibindo o site publicado com URL pública visível.
4. Painel PSI: demonstração de cadastro, edição, exclusão e baixa/entrada com API ativa.
5. GitHub: página de commits mostrando a evolução real do repositório.

## Sequência sugerida a partir deste pacote
1. Extraia o projeto e rode a API local com Docker (`cd api; docker compose up -d`).
2. Confira `http://localhost:3000/produtos`.
3. Rode o front-end (`cd docs; python -m http.server 5500`) e teste catálogo/admin.
4. Suba o repositório no GitHub; publique a API no Render com root `api`, Docker e `PORT=3000`.
5. Ajuste `docs/js/config.js` com a URL do Render e faça commit.
6. Habilite GitHub Pages em `main /docs` e teste.
7. No Windows Cliente da VM, abra a API do Render e o catálogo IIS; registre evidências.
8. Anexe `sso/RELATORIO_SSO_FXLUMO.pdf` à Issue SSO e os links à Issue PSI.

## Comandos Git para repositório novo

```powershell
git init
git add .
git commit -m "chore: estrutura inicial do projeto integrado"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
git push -u origin main
```

**Não envie o ZIP sem conferir que a pasta `.git` não contém histórico de outro projeto; esta entrega não contém uma pasta `.git`.**
