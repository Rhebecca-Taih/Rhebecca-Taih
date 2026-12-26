import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const pasta = resolve(process.argv[2] ?? '');
if (!process.argv[2] || !existsSync(join(pasta, 'README.md'))) throw new Error('uso: node foto-readme.mjs <pasta com README.md>');
const nome = basename(pasta), saida = join(tmpdir(), 'foto-readme');
mkdirSync(saida, { recursive: true });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const pedido = join(saida, `${nome}.json`), pagina = join(saida, `${nome}.html`);
writeFileSync(pedido, JSON.stringify({ text: readFileSync(join(pasta, 'README.md'), 'utf8'), mode: 'gfm', context: `Rhebecca-Taih/${nome}` }));
const corpo = execFileSync('gh', ['api', 'markdown', '--method', 'POST', '--input', pedido], { encoding: 'utf8', maxBuffer: 3e7 })
  .replace(/(src|href)="\.\/assets/g, `$1="${pathToFileURL(pasta).href}/assets`);
const estilo = `body{margin:0;background:#0d1117;color:#f0f6fc;font:16px/1.5 -apple-system,"Segoe UI",sans-serif}
article{max-width:838px;margin:32px auto;padding:0 16px;overflow-wrap:break-word}a{color:#4493f8}p,pre,div{margin:0 0 16px}
img{max-width:100%;box-sizing:content-box}img[align=left]{padding-right:20px}h2,h3{margin:24px 0 16px;font-weight:600;line-height:1.25}
h2{font-size:24px;padding-bottom:7px;border-bottom:1px solid #3d444db3}h3{font-size:20px}
pre{background:#151b23;padding:16px;border-radius:6px;font-size:13.6px;overflow:auto}
code{font-family:Consolas,monospace;background:#656c7633;padding:.2em .4em;border-radius:6px;font-size:85%}pre code{background:none;padding:0;font-size:100%}`;
writeFileSync(pagina, `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>${estilo}</style><article>${corpo}</article>`);

const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const perfil = mkdtempSync(join(tmpdir(), 'foto-readme-'));
const navegador = spawn(edge, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', `--user-data-dir=${perfil}`, '--remote-debugging-port=0', 'about:blank'], { stdio: 'ignore' });
const porta = join(perfil, 'DevToolsActivePort');
for (let i = 0; i < 60 && !existsSync(porta); i++) await espera(200);
await espera(300);
const abas = await (await fetch(`http://127.0.0.1:${readFileSync(porta, 'utf8').split('\n')[0]}/json`)).json();
const ws = new WebSocket(abas.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
let id = 0;
const respostas = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) respostas[m.id](m.result ?? m); };
const comando = (method, params = {}) => new Promise((r) => { respostas[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const avaliar = async (expression) => (await comando('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.value;

await comando('Page.enable');
for (const [tela, largura] of [['pc', 1000], ['celular', 390]]) {
  await comando('Emulation.setDeviceMetricsOverride', { width: largura, height: 900, deviceScaleFactor: 1, mobile: tela === 'celular' });
  await comando('Page.navigate', { url: pathToFileURL(pagina).href });
  await espera(2500);
  if (tela === 'pc') console.log('linhas de cada texto com ícone:', await avaliar(`[...document.querySelectorAll('img[align=left]')].map((i) => i.src.match(/icone-([a-z0-9-]+)/)[1] + '=' + Math.round(i.closest('p').getBoundingClientRect().height / 24)).join(' ')`));
  console.log(`${tela}: imagens quebradas:`, await avaliar(`[...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src.split('/').pop()).join(', ') || 'nenhuma'`), '| passa da largura:', await avaliar('document.documentElement.scrollWidth > innerWidth') ? 'sim' : 'não');
  const altura = await avaliar('document.documentElement.scrollHeight');
  const foto = await comando('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: largura, height: altura, scale: 1 } });
  const arquivo = join(saida, `${nome}-${tela}.png`);
  writeFileSync(arquivo, Buffer.from(foto.data, 'base64'));
  console.log(arquivo);
}
navegador.kill();
process.exit();
