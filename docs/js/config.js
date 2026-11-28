// ALTERE AQUI quando o Render fornecer a URL publica do seu serviço.
// Exemplo realista (APENAS EXEMPLO): https://fxlumo-delivery-api.onrender.com
// Nao inclua /produtos no final; api.js adiciona a rota automaticamente.
// Para testes locais, mantenha http://localhost:3000 e rode docker compose.
window.FXLUMO_CONFIG = {
  // Preencher com a URL HTTPS real após criar o serviço Render.
  apiBaseUrl: ['localhost', '127.0.0.1'].includes(location.hostname) ? 'http://localhost:3000' : ''
};
