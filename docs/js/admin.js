(function () {
  'use strict';
  let products = [], editingID = null;
  const tbody = document.getElementById('products-table');
  const form = document.getElementById('product-form');
  const dialog = document.getElementById('form-dialog');
  const create = (tag, className, text) => { const e = document.createElement(tag); if(className)e.className=className; if(text!==undefined)e.textContent=text; return e; };
  const btn = (label, cls, action) => { const b=create('button',`action ${cls}`,label); b.type='button'; b.addEventListener('click',action);return b; };
  function validate(raw) {
    const p = {
      nome: String(raw.nome || '').trim(), categoria: String(raw.categoria || '').trim(),
      descricao: String(raw.descricao || '').trim(), preco: Number(raw.preco),
      estoque: Number(raw.estoque), estoqueMinimo: Number(raw.estoqueMinimo),
      imagem: String(raw.imagem || '').trim(), ativo: Boolean(raw.ativo)
    };
    if (!p.nome || !p.categoria || !p.descricao || !Number.isFinite(p.preco) || p.preco <= 0) throw new Error('Preencha nome, categoria, descrição e preço válido.');
    if (![p.estoque,p.estoqueMinimo].every(v => Number.isSafeInteger(v) && v >= 0)) throw new Error('Estoque e estoque mínimo precisam ser inteiros não negativos.');
    if (!/^https:\/\//i.test(p.imagem)) throw new Error('A imagem precisa ter uma URL pública HTTPS.');
    return p;
  }
  async function reload() {
    try {
      FXLumoUI.notice('Carregando produtos...');
      const all = await DeliveryAPI.list();
      if (!Array.isArray(all)) throw new Error('A rota /produtos não retornou uma lista.');
      products = all; render(); FXLumoUI.hideNotice();
    } catch (err) { FXLumoUI.notice(err.message + ' · Configure a URL na engrenagem ⚙.', 'error'); }
  }
  function render() {
    document.getElementById('metric-total').textContent = products.length;
    document.getElementById('metric-available').textContent = products.filter(p => p.ativo !== false && Number(p.estoque) > Number(p.estoqueMinimo ?? 5)).length;
    document.getElementById('metric-low').textContent = products.filter(p => p.ativo !== false && Number(p.estoque)>0 && Number(p.estoque)<=Number(p.estoqueMinimo ?? 5)).length;
    document.getElementById('metric-empty').textContent = products.filter(p => p.ativo === false || Number(p.estoque)===0).length;
    tbody.replaceChildren();
    if (!products.length) { const tr=create('tr'); const td=create('td','', 'Nenhum produto cadastrado.'); td.colSpan=6; tr.appendChild(td);tbody.appendChild(tr); }
    for (const p of products) {
      const tr=create('tr'); const product=create('td'); const wrapper=create('div','product-cell'); const im=create('img'); im.src=p.imagem; im.alt=''; im.loading='lazy';wrapper.appendChild(im);
      const name=create('div');name.appendChild(create('strong','',p.nome));name.appendChild(create('small','',`ID: ${p.id}`));wrapper.appendChild(name);product.appendChild(wrapper);tr.appendChild(product);
      tr.appendChild(create('td','',p.categoria));tr.appendChild(create('td','',FXLumoUI.money(p.preco)));tr.appendChild(create('td','',String(p.estoque)));
      const st=FXLumoUI.stockStatus(p);const state=create('td');state.appendChild(create('span',`badge ${st.klass}`,st.label));tr.appendChild(state);
      const actions=create('td');const group=create('div','action-group');
      group.appendChild(btn('+ Entrada','plus',()=>adjust(p,1)));group.appendChild(btn('− Baixa','minus',()=>adjust(p,-1)));group.appendChild(btn('Editar','',()=>openForm(p)));group.appendChild(btn('Excluir','delete',()=>remove(p)));
      actions.appendChild(group);tr.appendChild(actions);tbody.appendChild(tr);
    }
  }
  async function adjust(p, sign) {
    const label=sign>0?'entrada':'baixa';
    const value=prompt(`Quantidade para ${label} de estoque de "${p.nome}":`, '1');
    if(value===null) return;
    const qty=Number(value);
    if(!Number.isSafeInteger(qty)||qty<=0) return alert('Informe um número inteiro maior que zero.');
    const next=Number(p.estoque)+sign*qty;
    if(next<0) return alert('Estoque insuficiente: não é possível ficar negativo.');
    try { await DeliveryAPI.update({...p,estoque:next}); await reload();FXLumoUI.notice(`${label==='entrada'?'Entrada':'Baixa'} de ${qty} unidade(s) registrada!`,'success'); }
    catch(err){ FXLumoUI.notice(`Falha ao atualizar: ${err.message}`,'error'); }
  }
  function openForm(p=null) {
    editingID=p?p.id:null;form.reset();
    document.getElementById('form-title').textContent=p?'Editar produto':'Cadastrar produto';
    if(p) for(const field of ['nome','descricao','categoria','preco','estoque','estoqueMinimo','imagem']) form.elements[field].value=p[field];
    form.elements.ativo.checked=p?p.ativo!==false:true;
    dialog.showModal();
  }
  async function remove(p) {
    if(!confirm(`Excluir permanentemente "${p.nome}"?`))return;
    try{ await DeliveryAPI.remove(p.id);await reload();FXLumoUI.notice('Produto excluído com sucesso.','success'); }
    catch(err){ FXLumoUI.notice(`Erro ao excluir: ${err.message}`,'error'); }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const p = validate({...data,ativo:form.elements.ativo.checked});
      const old=products.find(item=>String(item.id)===String(editingID));
      document.getElementById('form-save').disabled = true;
      if(old)await DeliveryAPI.update({...old,...p});else await DeliveryAPI.create(p);
      dialog.close();await reload();FXLumoUI.notice(old?'Produto atualizado.':'Produto cadastrado.','success');
    }catch(err){alert('Não foi possível salvar: '+err.message);}
    finally{document.getElementById('form-save').disabled = false;}
  });
  document.getElementById('new-product').addEventListener('click',()=>openForm());
  document.getElementById('reload').addEventListener('click',reload);
  document.getElementById('form-cancel').addEventListener('click',()=>dialog.close());
  document.getElementById('form-cancel-top').addEventListener('click',()=>dialog.close());
  reload();
})();
