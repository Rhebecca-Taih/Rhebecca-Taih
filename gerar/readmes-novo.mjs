import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const ler = (nome) => JSON.parse(readFileSync(join(AQUI, nome), 'utf8'));
const { projetos, logos, tracos } = ler('readmes-novo.json');
const C = { preto: '#000000', roxo: '#8323b5', lavanda: '#deaaf9', cartao: '#291b3e', icone: '#a960ff', rosa: '#ff64da', texto: '#f4ecfb' };
const FONTE = "'Segoe UI',Ubuntu,'Helvetica Neue',Arial,sans-serif";

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (t) => t.replace('#', '-sharp').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const svg = (w, h, corpo) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${corpo}</svg>\n`;
const MONO = "'Cascadia Code','JetBrains Mono',Consolas,'DejaVu Sans Mono',monospace";
const estrela = (x, y, t) => `<path d="M${x} ${y - t}L${x + t * 0.25} ${y - t * 0.25}L${x + t} ${y}L${x + t * 0.25} ${y + t * 0.25}L${x} ${y + t}L${x - t * 0.25} ${y + t * 0.25}L${x - t} ${y}L${x - t * 0.25} ${y - t * 0.25}Z" fill="${C.lavanda}"/>`;

function onda(base, amplitude, opacidade, duracao) {
  const curva = (s) => `M0 0V${base}C180 ${base + amplitude * s} 360 ${base + amplitude * s} 540 ${base}S835 ${base - amplitude * s} 1000 ${base}V0Z`;
  return `<path d="${curva(1)}" fill="url(#g)" opacity="${opacidade}"><animate attributeName="d" values="${curva(1)};${curva(-0.6)};${curva(1)}" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" dur="${duracao}s" repeatCount="indefinite"/></path>`;
}
const degrade = (a, b) => `<defs><linearGradient id="g"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;

function ceu(quantos, largura, altura, livre) {
  let n = 7;
  const sorteio = () => (n = (n * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: quantos }, () => {
    const x = Math.round(sorteio() * largura), y = Math.round(8 + sorteio() * altura), r = (0.7 + sorteio() * 1.1).toFixed(1);
    if (livre && x > 220 && x < 780 && y > 50 && y < 170) return '';
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="0.7"><animate attributeName="opacity" values="0.75;0.15;0.75" dur="${(2.5 + sorteio() * 4).toFixed(1)}s" begin="-${(sorteio() * 5).toFixed(1)}s" repeatCount="indefinite"/></circle>`;
  }).join('');
}

const dado = (nome) => `data:image/webp;base64,${readFileSync(join(AQUI, 'personagem', `${nome}.webp`)).toString('base64')}`;
const flutua = (nome, x, y, w, h, sobe, dur) => `<g><image href="${dado(nome)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -${sobe};0 0" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" dur="${dur}s" repeatCount="indefinite"/></g>`;

function digitando(frases, y) {
  const POR = 5, LETRA = 13.7, total = frases.length * POR;
  return frases.map((frase, k) => {
    const larg = frase.length * LETRA, x0 = 500 - larg / 2, tempos = [0], larguras = [0];
    for (let i = 1; i <= frase.length; i++) { tempos.push(k * POR + 0.2 + i * 0.055); larguras.push(i * LETRA); }
    for (let i = 1; i <= 8; i++) { tempos.push((k + 1) * POR - 0.4 + i * 0.04); larguras.push(larg * (1 - i / 8)); }
    const kt = tempos.map((v) => (v / total).toFixed(5)).join(';');
    const visivel = `<animate attributeName="opacity" values="0;1;0" keyTimes="0;${(k / frases.length).toFixed(5)};${Math.min(0.99999, (k + 1) / frases.length).toFixed(5)}" calcMode="discrete" dur="${total}s" repeatCount="indefinite"/>`;
    return `<clipPath id="d${k}"><rect x="${x0}" y="${y - 26}" width="${k ? 0 : larg}" height="36"><animate attributeName="width" values="${larguras.map((v) => v.toFixed(1)).join(';')}" keyTimes="${kt}" calcMode="discrete" dur="${total}s" repeatCount="indefinite"/></rect></clipPath>
<text clip-path="url(#d${k})" x="${x0}" y="${y}" textLength="${larg}" fill="${C.texto}" font-family="${MONO}" font-size="24">${esc(frase)}</text>
<g opacity="${k ? 0 : 1}">${visivel}<rect x="${x0 + 3}" y="${y - 17}" width="2.5" height="24" fill="${C.rosa}"><animate attributeName="x" values="${larguras.map((v) => (x0 + 3 + v).toFixed(1)).join(';')}" keyTimes="${kt}" calcMode="discrete" dur="${total}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" keyTimes="0;0.5" calcMode="discrete" dur="0.9s" repeatCount="indefinite"/></rect></g>`;
  }).join('');
}

function cabecalho(p) {
  const [esquerda, direita] = p.figuras;
  return svg(1000, 270, `${degrade(C.preto, C.roxo)}${onda(226, 34, 0.35, 11)}${onda(214, 30, 0.45, 15)}${onda(198, 26, 1, 19)}${ceu(70, 1000, 160, true)}
${flutua(esquerda, 72, 92, 118, 126, 9, 5)}${flutua(direita, 792, 62, 168, 176, 6, 6)}
<text x="500" y="108" text-anchor="middle" fill="${C.lavanda}" font-family="${FONTE}" font-size="${p.nome.length > 19 ? 50 : 56}" font-weight="700">${esc(p.nome)}</text>
${digitando(p.frases, 156)}`);
}

const rodape = () => svg(1000, 110, `${degrade(C.preto, C.roxo)}<g transform="rotate(180 500 55)">${onda(80, 22, 0.45, 14)}${onda(68, 17, 1, 18)}</g><g transform="translate(0 48)">${ceu(26, 1000, 48)}</g>`);

const anima = (attr, valores, tempos, dur) => `<animate attributeName="${attr}" values="${valores}" keyTimes="${tempos}" dur="${dur}s" begin="-3s" repeatCount="indefinite"/>`;
const graficos = {
  meta: () => `<circle cx="46" cy="46" r="36" fill="none" stroke="#452c66" stroke-width="9"/><circle cx="46" cy="46" r="36" fill="none" stroke="${C.rosa}" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="28" transform="rotate(-90 46 46)">${anima('stroke-dashoffset', '99;28;28;0;0;99', '0;0.25;0.5;0.65;0.93;1', 7)}</circle><g transform="translate(46 46)"><g>${estrela(0, 0, 17)}<animateTransform attributeName="transform" type="scale" values="0.8;0.8;1.25;1;1;0.8" keyTimes="0;0.63;0.69;0.76;0.93;1" dur="7s" repeatCount="indefinite"/></g></g>`,
  lista: () => [0, 1, 2].map((k) => {
    const y = 8 + k * 29, a = 0.12 + k * 0.2;
    return `<rect x="4" y="${y}" width="20" height="20" rx="5" fill="none" stroke="${C.icone}" stroke-width="2.2"/><g opacity="1">${anima('opacity', '0;0;1;1;0', `0;${a};${a + 0.03};0.93;1`, 6)}<rect x="4" y="${y}" width="20" height="20" rx="5" fill="${C.rosa}"/><path d="M9 ${y + 10.5}L12.6 ${y + 14}L19 ${y + 6.5}" fill="none" stroke="${C.cartao}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="34" y="${y + 6}" width="${[54, 40, 48][k]}" height="8" rx="4" fill="${C.lavanda}" opacity="0.45">${anima('opacity', '0.8;0.8;0.3;0.3;0.8', `0;${a};${a + 0.03};0.93;1`, 6)}</rect>`;
  }).join(''),
  curva: () => `<path d="M4 6V84H90" fill="none" stroke="#6b4a94" stroke-width="2" stroke-linecap="round"/><clipPath id="abre"><rect x="4" y="0" width="86" height="84">${anima('width', '0;86;86;0', '0;0.35;0.94;1', 7)}</rect></clipPath><g clip-path="url(#abre)"><path d="M5 83V70C16 70 18 48 29 50S42 64 52 52S66 24 88 12V83Z" fill="${C.rosa}" opacity="0.4"/><path d="M5 70C16 70 18 48 29 50S42 64 52 52S66 24 88 12" fill="none" stroke="${C.rosa}" stroke-width="3.2" stroke-linecap="round"/></g>`,
  estrelas: () => [[16, 30], [46, 30], [76, 30], [31, 62], [61, 62]].map(([x, y], k) => `<g transform="translate(${x} ${y})"><g transform="scale(1)">${estrela(0, 0, 15).replace(C.lavanda, C.rosa)}<animateTransform attributeName="transform" type="scale" values="0.45;0.45;1.2;1;1;0.45" keyTimes="0;${(0.06 + k * 0.12).toFixed(2)};${(0.12 + k * 0.12).toFixed(2)};${(0.17 + k * 0.12).toFixed(2)};0.94;1" dur="6s" begin="-4s" repeatCount="indefinite"/></g></g>`).join(''),
  semana: () => `<path d="M2 86H92" stroke="#6b4a94" stroke-width="2" stroke-linecap="round"/>${[34, 52, 26, 60, 44, 74, 38].map((h, k) => `<rect x="${3 + k * 13}" y="${84 - h}" width="9" height="${h}" rx="3" fill="${k === 5 ? C.rosa : C.icone}">${anima('height', `4;${h};${h};4`, `0;${(0.15 + k * 0.05).toFixed(2)};0.93;1`, 6)}${anima('y', `80;${84 - h};${84 - h};80`, `0;${(0.15 + k * 0.05).toFixed(2)};0.93;1`, 6)}</rect>`).join('')}`,
  radar: () => `<g fill="none" stroke="#6b4a94" stroke-width="2"><circle cx="46" cy="46" r="40"/><circle cx="46" cy="46" r="25"/><circle cx="46" cy="46" r="10"/></g><path d="M46 46L46 6A40 40 0 0 1 74.3 17.7Z" fill="${C.icone}" opacity="0.55"><animateTransform attributeName="transform" type="rotate" values="0 46 46;360 46 46" dur="4s" repeatCount="indefinite"/></path>${[[64, 28, 0.2], [66, 62, 0.42], [28, 58, 0.66], [30, 26, 0.9]].map(([x, y, a]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${C.rosa}"><animate attributeName="opacity" values="0.25;0.25;1;0.25;0.25" keyTimes="0;${(a - 0.1).toFixed(2)};${a};${Math.min(0.99, a + 0.35).toFixed(2)};1" dur="4s" repeatCount="indefinite"/></circle>`).join('')}`,
  sinal: () => `<circle cx="42" cy="50" r="24" fill="none" stroke="${C.icone}" stroke-width="2" opacity="0">${anima('r', '24;42', '0;1', 2.6)}${anima('opacity', '0.8;0', '0;1', 2.6)}</circle><rect x="14" y="22" width="56" height="56" rx="14" fill="#452c66"/>${estrela(42, 50, 20)}<circle cx="70" cy="22" r="9" fill="#ffc95c" stroke="${C.cartao}" stroke-width="3">${anima('r', '9;11;9', '0;0.5;1', 1.3)}</circle>`,
};

const itens = (linhas, limite) => linhas.map(([icone, texto], k) => {
    if (!tracos[icone]) throw new Error(`ícone sem desenho: ${icone}`);
    if (texto.length > limite) throw new Error(`texto longo demais no cartão: ${texto}`);
    const y = 66 + k * 29;
    return `<g transform="translate(24 ${y})" fill="none" stroke="${C.icone}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${tracos[icone]}</g><text x="52" y="${y + 14}" fill="${C.texto}" font-family="${FONTE}" font-size="15.5">${esc(texto)}</text>`;
}).join('\n');
const moldura = (h, titulo, corpo) => svg(412, h + 6, `<rect width="412" height="${h}" rx="6" fill="${C.cartao}"/><text x="24" y="42" fill="${C.rosa}" font-family="${FONTE}" font-size="21">${esc(titulo)}</text>\n${corpo}`);

const cartao = ([titulo, linhas, grafico]) => moldura(194, titulo, `${itens(linhas, 32)}\n<g transform="translate(304 74)">${graficos[grafico]()}</g>`);

function etapa([titulo, linhas], k, todas) {
  const n = todas.length, a = (k / n).toFixed(3), b = ((k + 0.12) / n).toFixed(3), c = ((k + 0.88) / n).toFixed(3), d = ((k + 1) / n).toFixed(3);
  const acende = (attr, apagado, aceso) => `<animate attributeName="${attr}" values="${apagado};${apagado};${aceso};${aceso};${apagado};${apagado}" keyTimes="0;${a};${b};${c};${d};1" dur="${n * 1.8}s" repeatCount="indefinite"/>`;
  return moldura(78 + 29 * Math.max(...todas.map((x) => x[1].length)), titulo, `${itens(linhas, 42)}\n<circle cx="374" cy="35" r="17" fill="#452c66">${acende('fill', '#452c66', C.rosa)}</circle><text x="374" y="41" text-anchor="middle" fill="${C.lavanda}" font-family="${FONTE}" font-size="17" font-weight="700">${k + 1}${acende('fill', C.lavanda, C.cartao)}</text>`);
}

const simbolo = (nome, x, y, escala, cor, extra = '') => logos[nome] ? `<path transform="translate(${x} ${y}) scale(${escala})" d="${logos[nome]}" fill="${cor}"${extra ? `>${extra}</path>` : '/>'}` : `<g transform="translate(${x} ${y}) scale(${(escala * 1.3333).toFixed(3)})" fill="none" stroke="${cor}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${extra.replace('attributeName="fill"', 'attributeName="stroke"')}${tracos[nome]}</g>`;
const ferramenta = ([nome, logo, motivo]) => svg(412, 82, `<rect width="412" height="76" rx="6" fill="${C.cartao}"/>${simbolo(logo, 24, 21, 1.417, C.icone)}<text x="78" y="34" fill="${C.rosa}" font-family="${FONTE}" font-size="17.5">${esc(nome)}</text><text x="78" y="57" fill="${C.texto}" font-family="${FONTE}" font-size="15">${esc(motivo)}</text>`);

function ajuste([titulo, chaves]) {
  let y = 48;
  const corpo = chaves.map(([chave, ...textos]) => {
    y += 24;
    const nome = `<text x="24" y="${y}" fill="${C.lavanda}" font-family="${MONO}" font-size="15" font-weight="600">${esc(chave)}</text>`;
    return nome + textos.map((x) => `<text x="24" y="${y += 21}" fill="${C.texto}" font-family="${FONTE}" font-size="15">${esc(x)}</text>`).join('') + ((y += 7), '');
  }).join('\n');
  return [y + 20, titulo, corpo];
}

const robo = ([nome, icone, linhas]) => svg(412, 140, `<rect width="412" height="134" rx="6" fill="${C.cartao}"/><g transform="translate(24 21) scale(1.25)" fill="none" stroke="${C.icone}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${tracos[icone]}</g><text x="58" y="40" fill="${C.rosa}" font-family="${FONTE}" font-size="20">${esc(nome)}</text><path d="M378 25L386 33L378 41" fill="none" stroke="${C.lavanda}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>${linhas.map((x, k) => `<text x="24" y="${70 + k * 22}" fill="${C.texto}" font-family="${FONTE}" font-size="15.5">${esc(x)}</text>`).join('')}`);

const icone = (nome, linhas = 0) => svg(36, linhas ? linhas * 24 - 4 : 36, `${linhas ? `<defs><linearGradient id="f" x2="0" y2="1"><stop stop-color="${C.roxo}"/><stop offset="1" stop-color="${C.rosa}"/></linearGradient></defs><rect x="16.5" y="44" width="3" height="${linhas * 24 - 48}" rx="1.5" fill="url(#f)"/>` : ''}<rect width="36" height="36" rx="9" fill="#3a2459"/><g transform="translate(8.1 8.1) scale(1.1)" fill="none" stroke="#c08aff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="stroke" values="#c08aff;${C.rosa};#c08aff" dur="6s" repeatCount="indefinite"/>${/^\d$/.test(nome) ? `<text x="9" y="15.2" text-anchor="middle" stroke="none" fill="${C.lavanda}" font-family="${FONTE}" font-size="17" font-weight="700">${nome}</text>` : tracos[nome]}</g>`);

function esteira(estacoes, foco) {
  const X = [174, 420, 666], DUR = 12, em = (x) => ((x + 60) / 960).toFixed(4);
  const folha = `<rect x="-21" y="-54" width="42" height="54" rx="4" fill="${C.texto}"/><path d="M-12 -42H12M-12 -33H12M-12 -24H4" stroke="#b9a3d4" stroke-width="3" stroke-linecap="round"/>`;
  const selo = `<circle cx="15" cy="-8" r="12" fill="${C.icone}"/><path d="M9.5 -8L13.5 -4L20.5 -12" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  const etiqueta = `<path d="M-30 -20L-16 -40H30V0H-16Z" fill="${C.rosa}"/><circle cx="-15" cy="-20" r="4" fill="${C.cartao}"/><path d="M-3 -31V-9M4 -31V-9M9 -31V-9M16 -31V-9M22 -31V-9" stroke="${C.cartao}" stroke-width="2.6"/>`;
  const fase = (de, ate, k, corpo) => `<g opacity="0"><animate attributeName="opacity" values="${de ? '0;1;0' : '1;0'}" keyTimes="${de ? `0;${em(de)};${ate ? em(ate) : 1}` : `0;${em(ate)}`}" calcMode="discrete" dur="${DUR}s" begin="-${k * 4}s" repeatCount="indefinite"/>${corpo}</g>`;
  const item = (k) => `<g transform="translate(-60 236)"><animateTransform attributeName="transform" type="translate" values="-60 236;900 236" dur="${DUR}s" begin="-${k * 4}s" repeatCount="indefinite"/>${fase(0, X[1], k, folha)}${fase(X[1], X[2], k, folha + selo)}${fase(X[2], 0, k, etiqueta)}</g>`;
  const estacao = ([nome, faz, icone], k) => `<g transform="translate(${X[k]} 0)" opacity="${foco === undefined || foco === k ? 1 : 0.4}"><path d="M-52 146H52V252H-52Z" fill="#1c102c"/><rect x="-62" y="56" width="124" height="96" rx="16" fill="#452c66" stroke="${foco === k ? C.rosa : C.icone}" stroke-width="${foco === k ? 4 : 2}"/><g transform="translate(-27 77) scale(3)" fill="none" stroke="${C.lavanda}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${tracos[icone]}</g><circle cx="46" cy="72" r="5" fill="${C.rosa}"><animate attributeName="opacity" values="0.2;1;0.2" dur="1.6s" begin="-${(k * 0.5).toFixed(1)}s" repeatCount="indefinite"/></circle><text y="304" text-anchor="middle" fill="${C.rosa}" font-family="${FONTE}" font-size="21">${esc(nome)}</text><text y="329" text-anchor="middle" fill="${C.texto}" font-family="${FONTE}" font-size="16">${esc(faz)}</text></g>`;
  const frente = X.map((x) => `<path d="M${x - 52} 146H${x + 52}V188H${x - 52}Z" fill="#38224f"/><path d="M${x - 40} 188V197M${x - 24} 188V197M${x - 8} 188V197M${x + 8} 188V197M${x + 24} 188V197M${x + 40} 188V197" stroke="#38224f" stroke-width="13"/>`).join('');
  return svg(840, 356, `<clipPath id="borda"><rect width="840" height="350" rx="6"/></clipPath><g clip-path="url(#borda)"><rect width="840" height="350" fill="${C.cartao}"/>${estacoes.map(estacao).join('')}<rect y="236" width="840" height="22" fill="#5b3d82"/><path d="M-40 247H880" stroke="${C.lavanda}" stroke-width="3" stroke-dasharray="14 26" opacity="0.6"><animate attributeName="stroke-dashoffset" values="40;0" dur="0.5s" repeatCount="indefinite"/></path>${[0, 1, 2].map(item).join('')}${frente}</g>`);
}

const tecnologia = ([nome, logo], k, todos) => svg(98, 90, `<rect width="98" height="84" rx="6" fill="${C.cartao}"/>${simbolo(logo, 33, 13, 1.334, C.icone, `<animate attributeName="fill" values="${C.icone};${C.icone};${C.rosa};${C.icone};${C.icone}" keyTimes="0;${(0.02 + k / todos.length * 0.8).toFixed(3)};${(0.08 + k / todos.length * 0.8).toFixed(3)};${(0.17 + k / todos.length * 0.8).toFixed(3)};1" dur="5s" repeatCount="indefinite"/>`)}<text x="49" y="69" text-anchor="middle" fill="${C.texto}" font-family="${FONTE}" font-size="13">${esc(nome)}</text>`);

function caminho({ paradas, ida, volta }) {
  const X = [96, 350, 604], pontos = (de, ate, y, cor) => [0, 1, 2].map((k) => `<circle cy="${y}" r="4" fill="${cor}" opacity="0"><animate attributeName="cx" values="${de};${ate}" dur="2.7s" begin="${(k * 0.9).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.85;1" dur="2.7s" begin="${(k * 0.9).toFixed(1)}s" repeatCount="indefinite"/></circle>`).join('');
  const ligacao = (k) => {
    const a = X[k] + 54, b = X[k + 1] - 54, m = (a + b) / 2;
    return `<path d="M${a} 78H${b}${volta[k] ? `M${a} 102H${b}` : ''}" stroke="#5b3d82" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>${pontos(a, b, 78, C.rosa)}${volta[k] ? pontos(b, a, 102, C.icone) : ''}<text x="${m}" y="62" text-anchor="middle" fill="${C.rosa}" font-family="${FONTE}" font-size="17">${esc(ida[k])}</text><text x="${m}" y="128" text-anchor="middle" fill="#c39bff" font-family="${FONTE}" font-size="17">${esc(volta[k] ?? '')}</text>`;
  };
  return svg(700, 190, `<rect width="700" height="184" rx="6" fill="${C.cartao}"/>${ligacao(0)}${ligacao(1)}${paradas.map(([nome, logo, traco], k) => `<rect x="${X[k] - 40}" y="42" width="80" height="80" rx="18" fill="#452c66"/>${logo ? `<path transform="translate(${X[k] - 22} 60) scale(1.834)" d="${logos[logo]}" fill="${C.lavanda}"/>` : traco ? `<g transform="translate(${X[k] - 22} 60) scale(2.45)" fill="none" stroke="${C.lavanda}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${tracos[traco]}</g>` : estrela(X[k], 82, 26)}<text x="${X[k]}" y="154" text-anchor="middle" fill="${C.texto}" font-family="${FONTE}" font-size="19" font-weight="600">${esc(nome)}</text>`).join('')}`);
}

const alvo = process.argv[2];
const p = projetos[alvo];
if (!p) throw new Error('uso: node readmes-novo.mjs <projeto>');
const saida = join(AQUI, '..', '..', p.saida ?? `${alvo}/assets/readme`);
mkdirSync(saida, { recursive: true });
const gravar = (nome, conteudo) => writeFileSync(join(saida, nome), conteudo);
gravar('cabecalho.svg', cabecalho(p));
if (!p.saida) gravar('rodape.svg', rodape());
p.cartoes.forEach((c) => gravar(`cartao-${slug(c[0])}.svg`, cartao(c)));
p.stack?.forEach((t, k) => gravar(`stack-${slug(t[0])}.svg`, tecnologia(t, k, p.stack)));
if (p.caminho) gravar('caminho.svg', caminho(p.caminho));

const partes = (nome, lista, desenho) => lista?.forEach((x, k) => gravar(`${nome}-${slug(x[0])}.svg`, desenho(x, k, lista)));
p.icones?.forEach((x) => { const [nome, linhas] = x.split('-'); gravar(`icone-${x}.svg`, icone(nome, Number(linhas) || 0)); });
if (p.esteira) gravar('esteira.svg', esteira(p.esteira, p.foco));
partes('robo', p.robos, robo);
partes('etapa', p.etapas, etapa);
partes('ferramenta', p.ferramentas, ferramenta);
const ajustes = (p.ajustes ?? []).map(ajuste);
ajustes.forEach(([h, titulo, corpo], k) => gravar(`ajuste-${slug(titulo)}.svg`, moldura(Math.max(h, ajustes[k ^ 1]?.[0] ?? 0), titulo, corpo)));

const imagem = (nome, titulo, texto, largura = 412) => `<img src="./assets/readme/${nome}-${slug(titulo)}.svg" width="${largura}" alt="${esc(texto)}"/>`;
const bloco = (linhas) => `<div align="center">\n${linhas.map((x) => `  ${x}`).join('\n')}\n</div>\n`;
const lista = ([, linhas]) => linhas.map((x) => x[1]).join('; ');

console.log(bloco(p.cartoes.map((c) => imagem('cartao', c[0], `${c[0]}: ${lista(c)}`))));
if (p.robos) console.log(bloco(p.robos.map(([n]) => imagem('robo', n, n))));
if (p.etapas) console.log(bloco(p.etapas.map((c, k) => imagem('etapa', c[0], `${k + 1}. ${c[0]}: ${lista(c)}`))));
if (p.ferramentas) console.log(bloco(p.ferramentas.map(([n, , motivo, url]) => (url ? `<a href="${url}">${imagem('ferramenta', n, `${n}: ${motivo}`)}</a>` : imagem('ferramenta', n, `${n}: ${motivo}`)))));
if (p.ajustes) console.log(bloco(p.ajustes.map(([titulo, chaves]) => imagem('ajuste', titulo, `${titulo}. ${chaves.map(([chave, ...textos]) => `${chave}: ${textos.join(' ')}`).join('; ')}`))));
if (p.stack) console.log(bloco(p.stack.map(([n]) => imagem('stack', n, n, 98))));
