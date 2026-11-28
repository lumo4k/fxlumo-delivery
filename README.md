# FXLumo Delivery

O FXLumo Delivery é um sistema de catálogo e controle de estoque para uma hamburgueria artesanal. A vitrine permite consultar produtos, pesquisar, filtrar por categoria e conferir a disponibilidade. No painel administrativo, é possível cadastrar, editar e excluir produtos, além de registrar entradas e baixas de estoque.

O projeto foi desenvolvido para as disciplinas de Programação de Sítios Internet (PSI) e Servidores e Sistemas Operacionais (SSO) da FATEC São Roque, utilizando HTML, CSS, JavaScript e uma API REST com json-server em Docker.

📄 **[Acessar o relatório completo de SSO](sso/RELATORIO_SSO_FXLUMO.pdf)** — O PDF contém todo o passo a passo de SSO descrito em detalhes, incluindo a configuração do Windows Server, DHCP, DNS e IIS, com as evidências da infraestrutura.

## Como rodar o projeto

É necessário ter o Docker Desktop e o Python instalados. Mantenha o Docker Desktop aberto durante a execução.

Na pasta do projeto, inicie a API:

```powershell
docker compose -f api/docker-compose.yml up -d
```

Em outro terminal, também na pasta do projeto, inicie o site:

```powershell
python -m http.server 5500 --directory docs
```

Acesse no navegador:

- **Cardápio:** http://localhost:5500
- **Painel administrativo:** http://localhost:5500/admin.html
- **API de produtos:** http://localhost:3000/produtos

Ao acessar por localhost, o site já utiliza a API na porta 3000. Se precisar ajustar a conexão local, use a engrenagem no menu.

Para encerrar o servidor do site, pressione `Ctrl+C` no terminal. Para parar a API:

```powershell
docker compose -f api/docker-compose.yml down
```

## Publicação no Render e GitHub Pages

A API é hospedada no Render e o site no GitHub Pages.

1. Envie o projeto para um repositório no GitHub.
2. No Render, crie um **Web Service**, selecione **Git Provider → GitHub** e conecte o repositório.
3. Configure a pasta raiz como `api`, o runtime como **Docker** e a variável `PORT` como `3000`.
4. Após o deploy, copie a URL HTTPS gerada pelo Render e confirme que a rota `/produtos` retorna os dados.
5. Em `docs/js/config.js`, defina `apiBaseUrl` com essa URL, sem `/produtos` no final, e envie a alteração ao GitHub.
6. No repositório, abra **Settings → Pages** e selecione **Deploy from a branch → main → /docs**.
7. Acesse o endereço informado pelo GitHub Pages e confira o catálogo e o painel.

O Git Provider conecta o repositório ao Render; a URL da API é gerada pelo próprio Render. Essa URL deve ficar no `config.js` para que o site publicado no GitHub Pages consiga consumir os produtos.

## Observações

- O painel e a API são uma demonstração acadêmica sem autenticação.
- No Render gratuito, alterações nos dados podem desaparecer após reinícios ou novos deploys, pois o armazenamento é efêmero.
- As imagens dos produtos devem usar URLs públicas HTTPS, como as fornecidas pelo Cloudinary. Algumas imagens atuais são provisórias.
