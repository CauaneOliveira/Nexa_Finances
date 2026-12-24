// Gera release/nexa_finances.zip para o Painel de Apps.
// O zip já vem pronto para rodar: site compilado (dist/) + servidor num arquivo só (server.mjs).
// No celular não precisa de `npm install`, então funciona até na pasta Download do Android.
//
// Uso: npm run empacotar
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RELEASE = path.join(ROOT, 'release');
const PACOTE = path.join(RELEASE, 'nexa_finances');
const ZIP = path.join(RELEASE, 'nexa_finances.zip');

const passo = (msg) => console.log(`\n==> ${msg}`);

passo('Compilando o site (vite build)');
execFileSync(process.execPath, [path.join(ROOT, 'node_modules/vite/bin/vite.js'), 'build'], { cwd: ROOT, stdio: 'inherit' });

passo('Montando a pasta do pacote');
fs.rmSync(RELEASE, { recursive: true, force: true });
fs.mkdirSync(PACOTE, { recursive: true });
fs.cpSync(path.join(ROOT, 'dist'), path.join(PACOTE, 'dist'), { recursive: true });
fs.copyFileSync(path.join(ROOT, '.env.example'), path.join(PACOTE, '.env.example'));

passo('Empacotando o servidor em server.mjs');
await build({
  entryPoints: [path.join(ROOT, 'server/index.ts')],
  outfile: path.join(PACOTE, 'server.mjs'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  minify: true,
  legalComments: 'none',
  external: ['vite'], // só usado no modo desenvolvimento
  // Dependências CommonJS (express etc.) usam require(); isto o recria dentro do ESM.
  banner: { js: "import { createRequire as __cr } from 'module'; const require = __cr(import.meta.url);" },
  logLevel: 'warning',
});

// Manifesto lido pelo Painel de Apps: como rodar, sem etapa de instalação.
fs.writeFileSync(
  path.join(PACOTE, 'painel.json'),
  JSON.stringify(
    {
      tipo: 'node',
      comando: 'node server.mjs --prod',
      instalar: '',
      persistir: ['.env'],
      env: { NODE_ENV: 'production' },
    },
    null,
    2,
  ) + '\n',
);

fs.writeFileSync(
  path.join(PACOTE, 'LEIA-ME.txt'),
  [
    'Nexa Finances - pacote para o Painel de Apps',
    '',
    'Envie este .zip pelo painel. Ele roda direto com "node server.mjs --prod"',
    '(nao precisa de npm install).',
    '',
    'Analise de ativos com IA: no painel, abra "Variaveis" do app e crie',
    'GEMINI_API_KEY com a sua chave. Sem ela o app funciona, so a IA fica limitada.',
    '',
  ].join('\n'),
);

passo('Compactando');
fs.writeFileSync(ZIP, criarZip(PACOTE));

const mb = (fs.statSync(ZIP).size / 1024 / 1024).toFixed(1);
console.log(`\nPronto: ${path.relative(ROOT, ZIP)} (${mb} MB)`);
console.log('Envie esse arquivo no Painel de Apps.');

/** Cria um .zip (deflate) com todos os arquivos da pasta, caminhos com "/". Sem dependências. */
function criarZip(pasta) {
  const arquivos = [];
  const listar = (dir) => {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const completo = path.join(dir, item.name);
      if (item.isDirectory()) listar(completo);
      else arquivos.push(completo);
    }
  };
  listar(pasta);

  const partes = [];
  const central = [];
  let offset = 0;
  for (const arquivo of arquivos) {
    const nome = Buffer.from(path.relative(pasta, arquivo).split(path.sep).join('/'), 'utf8');
    const dados = fs.readFileSync(arquivo);
    const comprimido = zlib.deflateRawSync(dados, { level: 9 });
    const crc = zlib.crc32(dados);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4); // versão
    local.writeUInt16LE(0x0800, 6); // nomes em UTF-8
    local.writeUInt16LE(8, 8); // deflate
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comprimido.length, 18);
    local.writeUInt32LE(dados.length, 22);
    local.writeUInt16LE(nome.length, 26);
    partes.push(local, nome, comprimido);

    const cab = Buffer.alloc(46);
    cab.writeUInt32LE(0x02014b50, 0);
    cab.writeUInt16LE(20, 4);
    cab.writeUInt16LE(20, 6);
    cab.writeUInt16LE(0x0800, 8);
    cab.writeUInt16LE(8, 10);
    cab.writeUInt32LE(crc, 16);
    cab.writeUInt32LE(comprimido.length, 20);
    cab.writeUInt32LE(dados.length, 24);
    cab.writeUInt16LE(nome.length, 28);
    cab.writeUInt32LE(offset, 42);
    central.push(cab, nome);

    offset += local.length + nome.length + comprimido.length;
  }

  const tamanhoCentral = central.reduce((t, b) => t + b.length, 0);
  const fim = Buffer.alloc(22);
  fim.writeUInt32LE(0x06054b50, 0);
  fim.writeUInt16LE(arquivos.length, 8);
  fim.writeUInt16LE(arquivos.length, 10);
  fim.writeUInt32LE(tamanhoCentral, 12);
  fim.writeUInt32LE(offset, 16);
  return Buffer.concat([...partes, ...central, fim]);
}
