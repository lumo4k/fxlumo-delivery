// npm install --no-save --package-lock=false --ignore-scripts playwright
const {chromium} = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve('docs');
const server = http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html')));
  if(!file.startsWith(root+path.sep)) {res.writeHead(403).end();return;}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return;} res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');res.end(data);});
});
(async()=>{
  await new Promise(r=>server.listen(5500,'127.0.0.1',r));
  const browser=await chromium.launch({headless:true, ...(process.env.FXLUMO_CHROMIUM ? {executablePath:process.env.FXLUMO_CHROMIUM} : {})});
  let createdId;
  const evidence={date:new Date().toISOString(),environment:'Chromium headless, frontend 5500, easypi/json-server 3100',checks:[]};
  const check = name=>{evidence.checks.push({name,status:'PASSOU'});console.log('PASSOU',name);};
  try {
    const page=await browser.newPage();
    await page.addInitScript(()=>localStorage.setItem('fxlumo-api-url','http://localhost:3100'));
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:5500/');await page.locator('.product-card').first().waitFor();
    const products=await (await fetch('http://localhost:3100/produtos')).json();
    assert.equal(await page.locator('.product-card').count(), products.filter(p=>p.ativo!==false).length);check('T02 cards da API');
    await page.locator('.view-button').first().click();await page.locator('#product-dialog').waitFor({state:'visible'});
    assert.equal(await page.locator('#detail-name').textContent(),products.filter(p=>p.ativo!==false)[0].nome);
    await page.keyboard.press('Escape');assert.equal(await page.locator('#product-dialog').isVisible(),false);check('T03 detalhes e Escape');
    const sample=products.find(p=>p.ativo!==false);await page.locator('#search').fill(sample.nome.toUpperCase());assert.ok(await page.locator('.product-card').count()>0);
    await page.locator('#category').selectOption(sample.categoria);assert.ok(await page.locator('.product-card').count()>0);check('T04–T06 busca e filtro combinados');
    await page.locator('#search').fill('resultado inexistente xyz');assert.equal(await page.locator('.product-card').count(),0);check('lista vazia');await page.locator('#search').fill('');await page.locator('#category').selectOption('');
    fs.mkdirSync('entrega/evidencias',{recursive:true});
    for(const width of [375,768,1366,1920]) {
      await page.setViewportSize({width,height:900});
      await page.evaluate(()=>scrollTo(0,0));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.screenshot({path:`entrega/evidencias/catalogo-${width}.png`,fullPage:true});check(`T19 catálogo ${width}px sem overflow`);
    }
    await page.goto('http://127.0.0.1:5500/admin.html');await page.locator('tbody tr .action').first().waitFor();
    for(const width of [375,768,1366,1920]) {await page.setViewportSize({width,height:900});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:`entrega/evidencias/admin-${width}.png`,fullPage:true});check(`T19 admin ${width}px sem overflow`);}
    await page.locator('#new-product').click();
    const form=page.locator('#product-form');
    for(const [name,value] of Object.entries({nome:'Teste Browser FXLumo',descricao:'Teste funcional temporário',preco:'12.5',estoque:'3',estoqueMinimo:'1',imagem:'https://res.cloudinary.com/demo/image/upload/sample.jpg'})) await form.locator(`[name="${name}"]`).fill(value);
    await form.locator('[name="categoria"]').selectOption('Bebidas');await page.locator('#form-save').click();await page.locator('#form-dialog').waitFor({state:'hidden'});
    let list=await (await fetch('http://localhost:3100/produtos')).json();createdId=list.find(p=>p.nome==='Teste Browser FXLumo')?.id;assert.ok(createdId);await page.reload();
    const row=page.locator('tbody tr').filter({hasText:'Teste Browser FXLumo'});await row.waitFor();check('T07/T21 cadastro e refresh');
    await row.getByRole('button',{name:'Editar',exact:true}).click();await form.locator('[name="preco"]').fill('15');await page.locator('#form-save').click();await page.locator('#form-dialog').waitFor({state:'hidden'});await page.waitForFunction(()=>!document.querySelector('#form-save').disabled);
    assert.equal((await (await fetch(`http://localhost:3100/produtos/${createdId}`)).json()).preco,15);check('T08 edição');
    page.once('dialog',d=>d.accept('2'));await row.getByRole('button',{name:'+ Entrada',exact:true}).click();await page.waitForFunction(()=>!document.querySelector('#new-product').disabled);assert.equal((await (await fetch(`http://localhost:3100/produtos/${createdId}`)).json()).estoque,5);check('T10 entrada');
    page.once('dialog',d=>d.accept('5'));await row.getByRole('button',{name:/Baixa/}).click();await page.waitForFunction(()=>!document.querySelector('#new-product').disabled);assert.equal((await (await fetch(`http://localhost:3100/produtos/${createdId}`)).json()).estoque,0);check('T11/T13 baixa até zero');
    page.once('dialog',d=>d.accept('1'));await row.getByRole('button',{name:/Baixa/}).click();await page.waitForFunction(()=>!document.querySelector('#new-product').disabled);assert.equal((await (await fetch(`http://localhost:3100/produtos/${createdId}`)).json()).estoque,0);check('T12 saldo negativo recusado');
    await row.getByRole('button',{name:'Editar',exact:true}).click();await form.locator('[name="ativo"]').uncheck();await page.locator('#form-save').click();await page.locator('#form-dialog').waitFor({state:'hidden'});await page.waitForFunction(()=>!document.querySelector('#form-save').disabled);
    await page.goto('http://127.0.0.1:5500/');await page.locator('.product-card').first().waitFor();await page.locator('#search').fill('Teste Browser FXLumo');assert.equal(await page.locator('.product-card').count(),0);check('T14 inativo oculto na vitrine');
    await page.goto('http://127.0.0.1:5500/admin.html');await row.waitFor();assert.match(await row.textContent(),/Inativo/);check('inativo visível no admin');
    page.once('dialog',d=>d.accept());await row.getByRole('button',{name:'Excluir',exact:true}).click();await row.waitFor({state:'detached'});assert.equal((await fetch(`http://localhost:3100/produtos/${createdId}`)).status,404);createdId=undefined;check('T09 exclusão');
    await page.route('**/produtos',r=>r.abort());await page.goto('http://127.0.0.1:5500/');await page.locator('#feedback.error').waitFor();check('T20 erro da API');
    assert.deepEqual(errors,[]);check('sem exceções JavaScript');
    fs.writeFileSync('entrega/evidencias/navegador.json',JSON.stringify(evidence,null,2));
  } finally {if(createdId)await fetch(`http://localhost:3100/produtos/${createdId}`,{method:'DELETE'});await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
