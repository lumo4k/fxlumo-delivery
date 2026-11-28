(function () {
  'use strict';
  const dialog = document.getElementById('api-dialog');
  const input = document.getElementById('api-url');
  if (dialog && input) {
    document.querySelectorAll('[data-open-api]').forEach(el => el.addEventListener('click', () => {
      input.value = DeliveryAPI.getBaseURL(); dialog.showModal();
    }));
    document.querySelectorAll('[data-close-api]').forEach(el => el.addEventListener('click', () => dialog.close()));
    document.getElementById('api-form').addEventListener('submit', event => {
      event.preventDefault();
      try { const url = new URL(input.value.trim()); if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Protocolo inválido'); DeliveryAPI.setBaseURL(input.value); dialog.close(); location.reload(); }
      catch { input.setCustomValidity('Informe uma URL HTTP(S) válida.'); input.reportValidity(); input.setCustomValidity(''); }
    });
  }
  window.FXLumoUI = {
    notice(message, type = '') {
      const node = document.getElementById('feedback');
      if (!node) return;
      node.textContent = message; node.className = `notice${type ? ' ' + type : ''}`; 
    }, hideNotice() { const node = document.getElementById('feedback'); if(node) node.className = 'notice hidden'; },
    money(value) { return Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); },
    stockStatus(product) {
      if (product.ativo === false || Number(product.estoque) === 0) return { label: 'Esgotado', klass: 'out' };
      if (Number(product.estoque) <= Number(product.estoqueMinimo ?? 5)) return { label: 'Estoque baixo', klass: 'low' };
      return { label: 'Disponível', klass: 'ok' };
    }
  };
})();
