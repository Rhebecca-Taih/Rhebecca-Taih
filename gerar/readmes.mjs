import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const CODIGOS = join(AQUI, '..', '..');
const PASTA = join(AQUI, 'personagem');
const CFG = JSON.parse(readFileSync(join(AQUI, 'readmes.json'), 'utf8'));
const B = {
  roxo1: '#5b2d91', roxo2: '#341660', claro: '#f6eefe', claro2: '#e9dcfb', tinta: '#2a1145',
  lavanda: '#deaaf9', branco: '#ffffff', suave: '#cdb6ec', borda: '#4b2a7a', medio: '#b48be8',
};
const FONTE = "'Poppins','Segoe UI',Ubuntu,'Helvetica Neue',Arial,sans-serif";
const MONO = "'JetBrains Mono','Cascadia Code',Consolas,monospace";
const P = 16;
const ELEMENTO = /^(kuromi|bruxa)|^(codigo|controle|gato-pixel|lua|brilhos|laco|coracoes)$/;

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cache = {};
const dado = (nome) => (cache[nome] ??= `data:image/webp;base64,${readFileSync(join(PASTA, `${nome}.webp`)).toString('base64')}`);
let balancos = 0;
const img = (nome, x, y, w, h, alinhar = 'xMidYMax') => {
  const imagem = `<image href="${dado(nome)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${alinhar} meet"/>`;
  if (!ELEMENTO.test(nome)) return imagem;
  const k = balancos++, cx = x + w / 2, cy = y + h / 2, a = 4 + (k % 3);
  const giro = `values="${-a} ${cx} ${cy};${a} ${cx} ${cy};${-a} ${cx} ${cy}" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"`;
  return `<g>${imagem}<animateTransform attributeName="transform" type="rotate" ${giro} dur="${(2.6 + (k % 4) * 0.4).toFixed(1)}s" begin="${((k * 0.37) % 2).toFixed(2)}s" repeatCount="indefinite"/></g>`;
};
const svg = (w, h, corpo, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>
<filter id="sombra" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#000" flood-opacity="0.45"/></filter>
${defs}</defs>${corpo}</svg>`;

function estrela(x, y, t, atraso = 0, cor = B.branco) {
  const d = `M${x} ${y - t} Q${x + t * 0.15} ${y - t * 0.15} ${x + t} ${y} Q${x + t * 0.15} ${y + t * 0.15} ${x} ${y + t} Q${x - t * 0.15} ${y + t * 0.15} ${x - t} ${y} Q${x - t * 0.15} ${y - t * 0.15} ${x} ${y - t}Z`;
  return `<path d="${d}" fill="${cor}"><animate attributeName="opacity" values="1;0.2;1" dur="${(2.2 + atraso).toFixed(1)}s" begin="${atraso}s" repeatCount="indefinite"/></path>`;
}

function janela({ id, w, h, arquivo, cenario, foco, conteudo }) {
  const botoes = [['_', w - 76], ['□', w - 54], ['×', w - 32]].map(([s, x]) => `<rect x="${x}" y="${P + 8}" width="16" height="16" rx="3" fill="${B.claro}" stroke="${B.roxo2}" stroke-width="1.5"/><text x="${x + 8}" y="${P + 21}" text-anchor="middle" fill="${B.roxo2}" font-family="${MONO}" font-size="12" font-weight="800">${s}</text>`).join('');
  const iw = w - 16, ih = h - 40;
  return svg(w, h + P * 2, `
<g filter="url(#sombra)"><rect x="2" y="${P}" width="${w - 4}" height="${h}" rx="16" fill="${B.lavanda}"/></g>
<text x="22" y="${P + 22}" fill="${B.roxo2}" font-family="${MONO}" font-size="13" font-weight="800">♡ ${esc(arquivo)}</text>
${botoes}
<g clip-path="url(#jan-${id})"><image href="${dado(cenario)}" x="8" y="${P + 32}" width="${iw}" height="${ih}" preserveAspectRatio="xMidY${foco} slice"/><rect x="8" y="${P + 32}" width="${iw}" height="${ih}" fill="url(#escurece-${id})"/></g>
<rect x="8" y="${P + 32}" width="${iw}" height="${ih}" rx="10" fill="none" stroke="${B.roxo2}" stroke-width="2"/>
${conteudo}`, `<clipPath id="jan-${id}"><rect x="8" y="${P + 32}" width="${iw}" height="${ih}" rx="10"/></clipPath>
<linearGradient id="escurece-${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${B.roxo2}" stop-opacity="0.96"/><stop offset="0.5" stop-color="${B.roxo2}" stop-opacity="0.7"/><stop offset="1" stop-color="${B.roxo2}" stop-opacity="0.08"/></linearGradient>`);
}

function cabecalho(p) {
  const tam = p.nome.length > 16 ? 40 : 48;
  let x = 40;
  const chips = p.stack.map((s) => {
    const w = Math.round(s.length * 8.6 + 26);
    const r = `<rect x="${x}" y="${P + 236}" width="${w}" height="30" rx="15" fill="${B.claro}" opacity="0.95"/><text x="${x + w / 2}" y="${P + 256}" text-anchor="middle" fill="${B.roxo2}" font-family="${FONTE}" font-size="14" font-weight="700">${esc(s)}</text>`;
    x += w + 8;
    return r;
  }).join('');
  const [a, b, c] = p.heroi;
  return janela({ id: 'topo', w: 860, h: 300, arquivo: p.arquivo, cenario: p.cenario, foco: p.foco, conteudo: `
<text x="40" y="${P + 106}" fill="${B.branco}" font-family="${FONTE}" font-size="${tam}" font-weight="800">${esc(p.nome)}</text>
<text x="44" y="${P + 136}" fill="${B.lavanda}" font-family="${FONTE}" font-size="16">${p.japones} ⋆˚✮</text>
<text x="40" y="${P + 180}" fill="${B.claro}" font-family="${FONTE}" font-size="17">${esc(p.frase[0])}</text>
<text x="40" y="${P + 206}" fill="${B.claro}" font-family="${FONTE}" font-size="17">${esc(p.frase[1])}</text>
${chips}
${estrela(600, P + 70, 10, 0)}${estrela(640, P + 104, 6, 0.6, B.lavanda)}${estrela(560, P + 250, 7, 1.1, B.lavanda)}
${img(a, 640, P + 92, 130, 170)}${img(b, 748, P + 120, 90, 140)}${img(c, 720, P + 52, 70, 64, 'xMidYMid')}` });
}

function titulo(p, i, texto, [arquivo, japones]) {
  const [e1, e2] = p.enfeites[i % p.enfeites.length];
  const larg = Math.min(texto.length * 23, 560);
  return janela({ id: 'ti', w: 860, h: 176, arquivo, cenario: p.cenario, foco: ['Min', 'Mid', 'Max'][i % 3], conteudo: `
<text x="40" y="${P + 108}" fill="${B.branco}" font-family="${FONTE}" font-size="${texto.length > 20 ? 34 : 42}" font-weight="800">${esc(texto)}</text>
<text x="44" y="${P + 140}" fill="${B.claro}" font-family="${FONTE}" font-size="16">${japones} ⋆˚✮</text>
${estrela(64 + larg, P + 66, 9, 0)}${estrela(90 + larg, P + 96, 6, 0.7, B.lavanda)}
${img(e1, 690, P + 46, 96, 118)}${img(e2, 784, P + 70, 58, 90)}` });
}

function rodape(p) {
  return janela({ id: 'fim', w: 860, h: 120, arquivo: 'feito_com_amor.exe', cenario: p.cenario, foco: 'Max', conteudo: `
<text x="40" y="${P + 92}" fill="${B.branco}" font-family="${FONTE}" font-size="24" font-weight="800">Feito com ♡ por Rhebecca</text>
${estrela(380, P + 76, 8, 0)}${estrela(404, P + 98, 5, 0.8, B.lavanda)}
${img('lua', 700, P + 40, 70, 70, 'xMidYMid')}${img('kuromi-estrela', 772, P + 40, 60, 74)}` });
}

const slug = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function converterReadme(p) {
  const arq = join(CODIGOS, p.pasta, 'README.md');
  let md = readFileSync(arq, 'utf8').replace(/\r\n/g, '\n');
  const saida = join(CODIGOS, p.pasta, 'assets', 'readme');
  if (!existsSync(saida)) mkdirSync(saida, { recursive: true });
  writeFileSync(join(saida, 'cabecalho.svg'), cabecalho(p));
  writeFileSync(join(saida, 'rodape.svg'), rodape(p));
  md = md.replace(/^(<!-- Cabeçalho -->\n)?<img width="100%" src="https:\/\/capsule-render\.vercel\.app\/api\?[^"]*section=header[^"]*"[^>]*\/?>\n?/m,
    `<div align="center">\n  <img src="./assets/readme/cabecalho.svg" width="100%" alt="${esc(p.nome)}"/>\n</div>\n`);
  md = md.replace(/<img width="100%" src="https:\/\/capsule-render\.vercel\.app\/api\?[^"]*section=footer[^"]*"[^>]*\/?>\n?/m,
    `<div align="center">\n  <img src="./assets/readme/rodape.svg" width="100%" alt="Feito com amor por Rhebecca"/>\n</div>\n`);
  if (!md.includes('assets/readme/rodape.svg')) md = md.trimEnd() + `\n\n<div align="center">\n  <img src="./assets/readme/rodape.svg" width="100%" alt="Feito com amor por Rhebecca"/>\n</div>\n`;
  let i = 0;
  const feitos = [];
  md = md.replace(/^## (⋆˚✮ )?(.+)$/gm, (linha, marca, texto) => {
    const t = texto.trim();
    if (t.startsWith('<img')) return linha;
    const sec = CFG.secoes[t] || [slug(t) + '.exe', '⋆'];
    const nome = `titulo-${slug(t)}.svg`;
    writeFileSync(join(saida, nome), titulo(p, i++, t, sec));
    feitos.push(nome);
    return `## <img src="./assets/readme/${nome}" width="100%" alt="⋆˚✮ ${esc(t)}"/>`;
  });
  writeFileSync(arq, md);
  return { pasta: p.pasta, titulos: feitos.length };
}

const alvo = process.argv[2];
for (const p of CFG.projetos) {
  if (alvo && p.pasta !== alvo) continue;
  balancos = 0;
  console.log(converterReadme(p));
}
