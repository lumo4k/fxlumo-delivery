// node scripts/verificar-projeto.js - verifica o pacote sem dependencias externas
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const paths = [
  'docs/index.html', 'docs/admin.html', 'docs/css/style.css',
  'docs/js/config.js', 'docs/js/api.js', 'docs/js/ui.js',
  'docs/js/catalogo.js', 'docs/js/admin.js', 'docs/js/domain.js', 'docs/.nojekyll',
  'api/data/db.json', 'api/Dockerfile', 'api/docker-compose.yml',
];
let problems = [];
for (const p of paths) if (!fs.existsSync(path.join(root, p))) problems.push(`Arquivo ausente: ${p}`);
try {
  const db = JSON.parse(fs.readFileSync(path.join(root, 'api/data/db.json'), 'utf8'));
  if (!Array.isArray(db.produtos) || !db.produtos.length) problems.push('db.json nao possui produtos');
  const ids = new Set();
  const context = require('node:vm').createContext({window:{},URL});
  require('node:vm').runInContext(fs.readFileSync(path.join(root,'docs/js/domain.js'),'utf8'),context);
  for (const p of db.produtos) {
    try { context.window.FXLumoDomain.validate(p); } catch(e) { problems.push(`Contrato inválido ${p.id}: ${e.message}`); }
    if (!p.nome || !p.categoria || !p.descricao || !p.imagem || !Number.isInteger(p.estoque) || p.estoque < 0) problems.push(`Produto invalido: ${p.id}`);
    if (ids.has(p.id)) problems.push(`ID duplicado: ${p.id}`);
    ids.add(p.id);
  }
  console.log(`JSON validado: ${db.produtos.length} produtos.`);
} catch(e) { problems.push(`Erro de JSON: ${e.message}`); }
for (const p of paths.filter(x => x.endsWith('.js'))) {
  try { new (require('node:vm').Script)(fs.readFileSync(path.join(root, p), 'utf8'), {filename:p}); }
  catch(e) { problems.push(`JavaScript invalido ${p}: ${e.message}`); }
}
for (const page of ['docs/index.html','docs/admin.html']) {
  const html=fs.readFileSync(path.join(root,page),'utf8');
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^(?:https?:|data:|#)/.test(match[1])) continue;
    const target=path.resolve(root,'docs',match[1].split('#')[0]);
    if (!fs.existsSync(target)) problems.push(`Asset/link ausente em ${page}: ${match[1]}`);
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('Arquivos e sintaxe JavaScript: OK.');
console.log('ATENCAO: esse script nao valida o Docker/Render nem substitui os testes no navegador.');
