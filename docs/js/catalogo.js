(function () {
  'use strict';
  let products = [];
  const grid = document.getElementById('grid');
  const search = document.getElementById('search');
  const category = document.getElementById('category');
  const dialog = document.getElementById('product-dialog');
  const create = (tag, className, text) => { const e = document.createElement(tag); if (className) e.className = className; if (text !== undefined) e.textContent = text; return e; };
  const placeholder = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="100%" height="100%" fill="#292c24"/><text x="50%" y="50%" text-anchor="middle" fill="#a1a496" font-size="25">FXLumo Delivery</text></svg>');
  function image(url, alt) { const el = document.createElement('img'); el.src = url || placeholder; el.alt = alt; el.loading = 'lazy'; el.onerror = () => { el.onerror = null; el.src = placeholder; }; return el; }
  function showDetail(p) {
    document.getElementById('detail-image').src = p.imagem || placeholder;
    document.getElementById('detail-image').alt = `Foto de ${p.nome}`;
    document.getElementById('detail-name').textContent = p.nome;
    document.getElementById('detail-category').textContent = p.categoria;
    document.getElementById('detail-description').textContent = p.descricao;
    document.getElementById('detail-price').textContent = FXLumoUI.money(p.preco);
    const status = FXLumoUI.stockStatus(p);
    document.getElementById('detail-stock').textContent = `${status.label} · ${p.estoque} unidades`;
    dialog.showModal();
  }
  function render() {
    const term = search.value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const current = products.filter(p => p.ativo !== false && (!category.value || p.categoria === category.value) &&
      `${p.nome} ${p.descricao} ${p.categoria}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes(term));
    document.getElementById('count').textContent = `${current.length} produto(s)`;
    grid.replaceChildren();
    if (!current.length) { FXLumoUI.notice('Nenhum produto encontrado. Tente outra busca ou categoria.'); return; }
    FXLumoUI.hideNotice();
    current.forEach(p => {
      const card = create('article', 'product-card');
      const photo = create('div', 'product-photo'); photo.appendChild(image(p.imagem, p.nome));
      const st = FXLumoUI.stockStatus(p); photo.appendChild(create('span', `product-badge badge ${st.klass}`, st.label));
      const copy = create('div', 'card-copy'); copy.appendChild(create('span', 'card-category', p.categoria));
      copy.appendChild(create('h3', '', p.nome)); copy.appendChild(create('p', '', p.descricao));
      const bottom = create('div', 'card-bottom'); bottom.appendChild(create('span', 'price', FXLumoUI.money(p.preco)));
      const button = create('button', 'view-button', 'Ver detalhes ↗'); button.type = 'button'; button.addEventListener('click', () => showDetail(p)); bottom.appendChild(button);
      copy.appendChild(bottom); card.append(photo, copy); grid.appendChild(card);
    });
  }
  document.querySelectorAll('[data-close-product]').forEach(b => b.addEventListener('click', () => dialog.close()));
  search.addEventListener('input', render); category.addEventListener('change', render);
  async function load() {
    try {
      FXLumoUI.notice(`Conectando à API: ${DeliveryAPI.getBaseURL()} ...`);
      const result = await DeliveryAPI.list();
      if (!Array.isArray(result)) throw new Error('A rota /produtos não retornou uma lista. Verifique db.json.');
      products = result;
      const previous = category.value;
      category.replaceChildren(new Option('Todas as categorias', ''));
      [...new Set(products.map(p => p.categoria).filter(Boolean))].sort().forEach(c => category.add(new Option(c, c)));
      category.value = previous; render();
    } catch (err) { grid.replaceChildren(); FXLumoUI.notice(`${err.message} Clique na engrenagem ⚙ para ajustar.`, 'error'); }
  }
  load();
})();
