// Executar apenas contra a API de teste: cria e remove seu próprio produto.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = process.argv[2] || 'http://localhost:3100';
const origin = process.argv[3] || 'https://example.github.io';
async function request(path, method='GET', data) {
  const response = await fetch(base+path,{method,headers:{Origin:origin,...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined});
  const text=await response.text(); return {status:response.status,body:text?JSON.parse(text):null, cors:response.headers.get('access-control-allow-origin')};
}
(async()=>{
  const evidence={date:new Date().toISOString(),base,origin,results:[]}; let id;
  try {
    const list=await request('/produtos'); assert.equal(list.status,200);assert.ok(Array.isArray(list.body));
    evidence.results.push({test:'GET',status:list.status,count:list.body.length,cors:list.cors});
    const product={nome:'Teste temporário automatizado',descricao:'Removido ao final',categoria:'Bebidas',preco:1,estoque:3,estoqueMinimo:1,imagem:'https://example.com/teste.jpg',ativo:true};
    const created=await request('/produtos','POST',product);assert.equal(created.status,201);id=created.body.id;assert.notEqual(id,undefined);
    evidence.results.push({test:'POST',status:created.status,id,idType:typeof id});
    for(const estoque of [5,2,0]) {const put=await request('/produtos/'+encodeURIComponent(id),'PUT',{...created.body,estoque});assert.equal(put.status,200); const get=await request('/produtos/'+encodeURIComponent(id));assert.equal(get.body.estoque,estoque); evidence.results.push({test:'PUT + GET persistência na execução',estoque,status:put.status});}
    const pre=await fetch(base+'/produtos',{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'PUT','Access-Control-Request-Headers':'content-type'}});
    assert.ok(pre.ok);assert.ok(['*',origin].includes(pre.headers.get('access-control-allow-origin')));assert.match(pre.headers.get('access-control-allow-methods'),/PUT/);
    evidence.results.push({test:'CORS preflight',status:pre.status,allowMethods:pre.headers.get('access-control-allow-methods')});
    const del=await request('/produtos/'+encodeURIComponent(id),'DELETE');assert.equal(del.status,200);assert.equal((await request('/produtos/'+encodeURIComponent(id))).status,404);id=undefined;
    assert.equal((await request('/produtos')).body.length,list.body.length); evidence.results.push({test:'DELETE + GET 404',status:del.status});
    fs.mkdirSync('entrega/evidencias',{recursive:true});fs.writeFileSync('entrega/evidencias/api-local.json',JSON.stringify(evidence,null,2));console.log(JSON.stringify(evidence,null,2));
  } finally { if(id!==undefined) await request('/produtos/'+encodeURIComponent(id),'DELETE'); }
})().catch(e=>{console.error(e);process.exitCode=1;});
