(function () {
  'use strict';
  const categories = ['Hambúrgueres', 'Combos', 'Acompanhamentos', 'Bebidas'];
  const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function validate(raw) {
    const p = { nome: String(raw.nome || '').trim(), descricao: String(raw.descricao || '').trim(),
      categoria: String(raw.categoria || '').trim(), imagem: String(raw.imagem || '').trim(),
      preco: Number(raw.preco), estoque: Number(raw.estoque), estoqueMinimo: Number(raw.estoqueMinimo), ativo: raw.ativo === true };
    if (!p.nome || !p.descricao || !categories.includes(p.categoria)) throw new Error('Informe nome, descrição e categoria válida.');
    if (!Number.isFinite(p.preco) || p.preco <= 0) throw new Error('O preço deve ser maior que zero.');
    if (['estoque', 'estoqueMinimo'].some(k => String(raw[k] ?? '').trim() === '' || !Number.isSafeInteger(p[k]) || p[k] < 0)) throw new Error('Informe estoques inteiros não negativos.');
    let url;
    try { url = new URL(p.imagem); } catch { throw new Error('Informe uma URL HTTPS válida para a imagem.'); }
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) throw new Error('A imagem deve usar HTTPS sem credenciais.');
    return p;
  }
  function stockStatus(p) {
    if (p.ativo === false) return {label: 'Inativo', klass: 'inactive'};
    if (Number(p.estoque) === 0) return {label: 'Esgotado', klass: 'out'};
    if (Number(p.estoque) <= Number(p.estoqueMinimo ?? 5)) return {label: 'Estoque baixo', klass: 'low'};
    return {label: 'Disponível', klass: 'ok'};
  }
  function nextStock(current, quantity, sign) {
    const next = Number(current) + sign * quantity;
    if (![1, -1].includes(sign) || !Number.isSafeInteger(quantity) || quantity <= 0 || !Number.isSafeInteger(next) || next < 0) throw new Error('Quantidade inválida ou estoque insuficiente.');
    return next;
  }
  window.FXLumoDomain = { validate, stockStatus, nextStock,
    filter(products, term = '', category = '') { return products.filter(p => p.ativo !== false && (!category || p.categoria === category) && normalize(`${p.nome} ${p.descricao} ${p.categoria}`).includes(normalize(term.trim()))); }
  };
})();
