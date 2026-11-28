(function () {
  'use strict';
  let products = [], editingID = null;
  const tbody = document.getElementById('products-table');
  const form = document.getElementById('product-form');
  const dialog = document.getElementById('form-dialog');
  const create = (tag, className, text) => { const e = document.createElement(tag); if(className)e.className=className; if(text!==undefined)e.textContent=text; return e; };
  const btn = (label, cls, action) => { const b=create('button',`action ${cls}`,label); b.type='button'; b.addEventListener('click',action);return b; };
  const validate = FXLumoDomain.validate;
  let busy = false;
  function lock(value) { busy = value; document.querySelectorAll("#new-product, #reload, .action, #form-save").forEach(b => b.disabled = value); }
  async function reload() {
    try {
      FXLumoUI.notice('Carregando produtos...');
      const all = await DeliveryAPI.list();
      if (!Array.isArray(all)) throw new Error('A rota /produtos não retornou uma lista.');
      products = all; render(); FXLumoUI.hideNotice(); return true;
    } catch (err) { FXLumoUI.notice(err.message + ' · Tente Atualizar ou configure a URL na engrenagem ⚙.', 'error'); return false; }
  }
  function render() {
    document.getElementById('metric-total').textContent = products.length;
    document.getElementById('metric-available').textContent = products.filter(p => p.ativo !== false && Number(p.estoque) > Number(p.estoqueMinimo ?? 5)).length;
    document.getElementById('metric-low').textContent = products.filter(p => p.ativo !== false && Number(p.estoque)>0 && Number(p.estoque)<=Number(p.estoqueMinimo ?? 5)).length;
    document.getElementById('metric-empty').textContent = products.filter(p => p.ativo !== false && Number(p.estoque)===0).length;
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
    if (busy) return;
    lock(true);
    try { const fresh = await DeliveryAPI.get(p.id); const next = FXLumoDomain.nextStock(fresh.estoque, qty, sign); await DeliveryAPI.update({...fresh,estoque:next}); if (await reload()) FXLumoUI.notice(`${label==='entrada'?'Entrada':'Baixa'} de ${qty} unidade(s) registrada!`,'success'); }
    catch(err){ FXLumoUI.notice(`Falha ao atualizar: ${err.message}`,'error'); }
    finally { lock(false); }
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
    if (busy) return;
    lock(true);
    try{ await DeliveryAPI.remove(p.id);if (await reload()) FXLumoUI.notice('Produto excluído com sucesso.','success'); }
    catch(err){ FXLumoUI.notice(`Erro ao excluir: ${err.message}`,'error'); }
    finally { lock(false); }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    lock(true);
    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const p = validate({...data,ativo:form.elements.ativo.checked});
      const old=products.find(item=>String(item.id)===String(editingID));
      document.getElementById('form-save').disabled = true;
      if(old)await DeliveryAPI.update({...old,...p});else await DeliveryAPI.create(p);
      dialog.close();if (await reload()) FXLumoUI.notice(old?'Produto atualizado.':'Produto cadastrado.','success');
    }catch(err){alert('Não foi possível salvar: '+err.message);}
    finally{lock(false);}
  });
  document.getElementById('new-product').addEventListener('click',()=>openForm());
  document.getElementById('reload').addEventListener('click',reload);
  document.getElementById('form-cancel').addEventListener('click',()=>dialog.close());
  document.getElementById('form-cancel-top').addEventListener('click',()=>dialog.close());
  reload();
})();
