const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
function context() {
  const c = vm.createContext({window: {}, URL, AbortController, setTimeout, clearTimeout, localStorage:{getItem:()=> 'http://localhost:9999'}});
  for (const f of ['domain','api']) vm.runInContext(fs.readFileSync(`docs/js/${f}.js`,'utf8'), c);
  return c;
}
const valid = {nome:'Teste', descricao:'Descrição', categoria:'Bebidas',preco:10,estoque:4,estoqueMinimo:2,ativo:true,imagem:'https://res.cloudinary.com/demo/image/upload/sample.jpg'};
test('validação recusa categoria, URL, preço e saldos inválidos',()=>{
  const d=context().window.FXLumoDomain;
  assert.equal(d.validate(valid).nome,'Teste');
  for(const change of [{nome:' '},{descricao:''},{categoria:'Outra'},{imagem:'https://'},{imagem:'http://exemplo.com/a'},{preco:0},{estoque:''},{estoque:-1},{estoque:1.5},{estoqueMinimo:-1}]) assert.throws(()=>d.validate({...valid,...change}));
});
test('entrada/baixa e limites seguros',()=>{
  const d=context().window.FXLumoDomain;
  assert.equal(d.nextStock(4,2,1),6); assert.equal(d.nextStock(4,4,-1),0);
  for(const args of [[4,5,-1],[4,0,1],[4,1.2,1],[Number.MAX_SAFE_INTEGER,1,1]]) assert.throws(()=>d.nextStock(...args));
});
test('status distingue inativo, zero, mínimo e disponível',()=>{
  const d=context().window.FXLumoDomain;
  assert.equal(d.stockStatus({...valid,ativo:false}).klass,'inactive');
  for(const [estoque,klass] of [[0,'out'],[1,'low'],[2,'low'],[3,'ok']]) assert.equal(d.stockStatus({...valid,estoque}).klass,klass);
});
test('busca ignora acentos, combina filtro e oculta inativos',()=>{
  const d=context().window.FXLumoDomain, products=[{...valid,nome:'Água'}, {...valid,nome:'Água',ativo:false}];
  assert.equal(d.filter(products,'AGUA','Bebidas').length,1);
  assert.equal(d.filter(products,'AGUA','Combos').length,0);
});
test('HTTPS de produção prevalece e cliente envia métodos/IDs opacos',async()=>{
  const c=context(); c.window.FXLUMO_CONFIG={apiBaseUrl:'https://api.example.com'};
  const calls=[]; c.fetch=async(url,options)=>{calls.push({url,options});return {ok:true,status:200,text:async()=>'{"id":"abc"}'};};
  const api=c.window.DeliveryAPI;
  await api.list(); await api.create(valid); await api.update({...valid,id:'a/b'}); await api.remove('abc');
  assert.equal(calls[0].url,'https://api.example.com/produtos');
  assert.equal(calls[0].options.headers['Content-Type'],undefined);
  assert.equal(calls[1].options.method,'POST'); assert.equal(calls[2].options.method,'PUT');
  assert.ok(calls[2].url.endsWith('a%2Fb')); assert.equal(calls[3].options.method,'DELETE');
});
test('erros HTTP, JSON inválido, rede e timeout simulado',async()=>{
  const c=context(), api=c.window.DeliveryAPI;
  c.fetch=async()=>({ok:false,status:503}); await assert.rejects(api.list(),/503/);
  c.fetch=async()=>({ok:true,status:200,text:async()=>'<html>'}); await assert.rejects(api.list(),/JSON/);
  vm.runInContext('fetch = async () => { throw new TypeError("offline"); };',c); await assert.rejects(api.list(),/conectar/);
  c.fetch=async()=>{const e=new Error();e.name='AbortError';throw e;}; await assert.rejects(api.list(),/demorou/);
});
