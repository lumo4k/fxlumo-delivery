(function () {
  'use strict';
  const KEY = 'fxlumo-api-url';
  const cleanURL = url => String(url || '').trim().replace(/\/+$/, '').replace(/\/produtos$/, '');
  function baseURL() {
    const configured = cleanURL(window.FXLUMO_CONFIG?.apiBaseUrl);
    if (/^https:\/\//i.test(configured)) return configured;
    try { return cleanURL(localStorage.getItem(KEY) || configured); } catch { return configured; }
  }
  async function request(path, options = {}) {
    if (!baseURL()) throw new Error('Configure a URL da API na engrenagem do menu.');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const headers = { ...(options.headers || {}) };
      // Um GET simples não precisa de Content-Type; isso evita um preflight CORS desnecessário.
      if (options.body !== undefined) headers['Content-Type'] = 'application/json';
      const response = await fetch(`${baseURL()}${path}`, {
        ...options, headers, signal: controller.signal
      });
      if (!response.ok) throw new Error(`API retornou HTTP ${response.status}. Confira o endpoint e o serviço Render.`);
      if (response.status === 204) return null;
      const body = await response.text();
      if (!body.trim()) return null;
      try { return JSON.parse(body); } catch { throw new Error('A API retornou uma resposta JSON inválida.'); }
    } catch (err) {
      if (err.name === 'AbortError') throw new Error('A API demorou para responder. Serviços gratuitos do Render podem estar iniciando.');
      if (err instanceof TypeError) throw new Error('Não foi possível conectar à API. Confira a URL, HTTPS e CORS.');
      throw err;
    } finally { clearTimeout(timeout); }
  }
  window.DeliveryAPI = {
    getBaseURL: baseURL, setBaseURL(url) { localStorage.setItem(KEY, cleanURL(url)); },
    list() { return request('/produtos'); },
    get(id) { return request(`/produtos/${encodeURIComponent(id)}`); },
    create(product) { return request('/produtos', { method: 'POST', body: JSON.stringify(product) }); },
    update(product) { return request(`/produtos/${encodeURIComponent(product.id)}`, { method: 'PUT', body: JSON.stringify(product) }); },
    remove(id) { return request(`/produtos/${encodeURIComponent(id)}`, { method: 'DELETE' }); }
  };
})();
