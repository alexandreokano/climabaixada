import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

const HTML = process.env.HTML || 'index.html';
const OUT = process.env.OUT || 'cache';
const UA = 'Mozilla/5.0 (compatible; ClimaBaixadaBot/1.0; +https://climabaixada.com.br/)';
const TZ = 'America%2FSao_Paulo';
// Modelos do tempo (mesmos do gerar-dados.mjs). Para voltar a 1 modelo: MODELS=ecmwf_ifs025
const MODELS = (process.env.MODELS || 'ecmwf_ifs025,gfs_seamless').split(',').map(s => s.trim()).filter(Boolean);
// Variáveis do tempo (união de todas as telas) + weather_code (>= 95 = trovoada)
const FCV = ['wind_speed_10m', 'wind_gusts_10m', 'wind_direction_10m', 'precipitation', 'temperature_2m', 'apparent_temperature', 'precipitation_probability', 'cloud_cover', 'weather_code'];
const FC = FCV.join(',');
const MR = 'wave_height,wave_period,wave_direction,sea_surface_temperature';

// Regra do pior caso: vale o maior valor entre os modelos
const MAXV = ['wind_speed_10m', 'wind_gusts_10m', 'precipitation', 'precipitation_probability', 'weather_code'];
// Temperatura e nuvens: média dos modelos
const AVGV = ['temperature_2m', 'apparent_temperature', 'cloud_cover'];

// Mesma chave do painel (ckey em index.html)
const key = (la, lo) => la.toFixed(3) + '_' + lo.toFixed(3);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const nn = x => x != null && !Number.isNaN(x);

// Lê os bairros direto do index.html, para não duplicar a lista
const html = await readFile(HTML, 'utf8');
const mp = html.match(/const PLACES=(\{[\s\S]*?\n\});/);
const mv = html.match(/const VB=\{la:(-?[\d.]+),lo:(-?[\d.]+)\}/);
if (!mp || !mv) { console.error('Não achei PLACES ou VB em ' + HTML); process.exit(1); }
const PLACES = new Function('return ' + mp[1])();
const VB = { la: +mv[1], lo: +mv[2] };

const fcUrl = (la, lo, dias, models) =>
  `https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&hourly=${FC}&wind_speed_unit=kn&timezone=${TZ}&forecast_days=${dias}` +
  (models ? `&models=${models.join(',')}` : '');

const jobs = new Map();
const add = (kind, la, lo, url, dias) => jobs.set(kind + '/' + key(la, lo), { kind, la, lo, url, dias });
for (const list of Object.values(PLACES)) {
  for (const [, la, lo, sea] of list) {
    add('forecast', la, lo, null, 10);
    if (sea) add('marine', la, lo, `https://marine-api.open-meteo.com/v1/marine?latitude=${(la - 0.06).toFixed(3)}&longitude=${(lo + 0.03).toFixed(3)}&hourly=${MR}&timezone=${TZ}&forecast_days=7`);
  }
}
add('forecast16', VB.la, VB.lo, null, 16);

// Estádios de jogos fora de casa (mesma chave de 3 casas do painel)
const ESTADIOS = [[-23.600, -46.722], [-25.421, -49.259]];
for (const [la, lo] of ESTADIOS) add('forecast16', la, lo, null, 16);

async function get(url) {
  let ultimo = '';
  for (let i = 1; i <= 3; i++) {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 20000);
    try {
      const r = await fetch(url, { signal: c.signal, headers: { 'user-agent': UA } });
      if (r.ok) return await r.json();
      const corpo = await r.text().catch(() => '');
      ultimo = 'HTTP ' + r.status + (r.headers.get('retry-after') ? ' (Retry-After ' + r.headers.get('retry-after') + ' s)' : '') + (corpo ? ' ' + corpo.replace(/\s+/g, ' ').slice(0, 160) : '');
      if (r.status !== 429 && r.status < 500) throw new Error('HTTP ' + r.status);
    } catch (e) {
      if (i === 3) throw e;
    } finally { clearTimeout(t); }
    await sleep(2000 * i);
  }
throw new Error('Open-Meteo não respondeu' + (ultimo ? ' - ' + ultimo : ''));
}

// Junta os modelos em uma única série por variável, no mesmo formato que o painel já lê
function merge(d) {
  const h = d.hourly, n = h.time.length;
  const col = v => MODELS.map(m => h[`${v}_${m}`]);
  const usados = MODELS.filter((m, k) => {
    const c = col('wind_speed_10m')[k];
    return Array.isArray(c) && c.some(nn);
  });
  if (!usados.length) throw new Error('nenhum modelo devolveu dados');
  const out = { time: h.time };
  for (const v of MAXV) {
    const cs = col(v).filter(Array.isArray);
    out[v] = Array.from({ length: n }, (_, i) => {
      const x = cs.map(c => c[i]).filter(nn);
      return x.length ? Math.max(...x) : null;
    });
  }
  for (const v of AVGV) {
    const cs = col(v).filter(Array.isArray);
    out[v] = Array.from({ length: n }, (_, i) => {
      const x = cs.map(c => c[i]).filter(nn);
      return x.length ? Math.round(x.reduce((s, y) => s + y, 0) / x.length * 10) / 10 : null;
    });
  }
  // Direção: do modelo que tem o vento mais forte naquela hora
  const ws = col('wind_speed_10m'), wd = col('wind_direction_10m');
  out.wind_direction_10m = Array.from({ length: n }, (_, i) => {
    let best = null, bv = -1;
    MODELS.forEach((m, k) => {
      const s = ws[k] && ws[k][i], dir = wd[k] && wd[k][i];
      if (nn(dir) && (nn(s) ? s : 0) > bv) { bv = nn(s) ? s : 0; best = dir; }
    });
    return best;
  });
  const units = {};
  for (const v of FCV) units[v] = d.hourly_units && d.hourly_units[`${v}_${MODELS[0]}`];
  const { hourly, hourly_units, ...resto } = d;
  return { dados: { ...resto, hourly_units: units, hourly: out }, modelos: usados };
}

// Previsão do tempo: tenta 2 modelos (pior caso); se falhar, cai para o modelo padrão
async function getForecast(j) {
  if (MODELS.length > 1) {
    try {
      return merge(await get(fcUrl(j.la, j.lo, j.dias, MODELS)));
    } catch (e) {
      console.warn(`::warning::${j.kind}/${key(j.la, j.lo)}: modelos ${MODELS.join('+')} falharam (${e.message}); usando modelo padrão`);
    }
  }
  return { dados: await get(fcUrl(j.la, j.lo, j.dias, null)), modelos: ['padrao'] };
}

let ok = 0, falhas = 0, soPadrao = 0;
for (const [nome, j] of jobs) {
  try {
    let dados, modelos;
    if (j.url) { dados = await get(j.url); modelos = ['padrao']; }
    else ({ dados, modelos } = await getForecast(j));
    if (!dados || !dados.hourly || !Array.isArray(dados.hourly.time)) throw new Error('resposta sem hourly');
    if (!j.url && modelos[0] === 'padrao' && MODELS.length > 1) soPadrao++;
    const arq = `${OUT}/${nome}.json`;
    await mkdir(dirname(arq), { recursive: true });
    await writeFile(arq, JSON.stringify({ gerado_em: new Date().toISOString(), fonte: 'open-meteo', modelos, dados }));
    ok++;
  } catch (e) {
    // Mantém o arquivo anterior; o painel ignora cache com mais de 3 h e consulta o Open-Meteo direto
    falhas++;
    console.warn(`::warning::${nome}: ${e.message}`);
  }
  await sleep(250);
}

console.log(`Cache: ${ok} gravados, ${falhas} falhas, ${jobs.size} no total. Modelos: ${MODELS.join('+')}${soPadrao ? ` (${soPadrao} arquivos só com modelo padrão)` : ''}.`);
if (!ok) process.exit(1);
