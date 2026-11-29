/* Efeito canal por hora: vazante + vento sul acima de 12 nós.
   Função pura: sem rede e sem arquivos. A maré entra por `estadoDe` (facilita o teste).
   Mesma regra do semáforo por hora do painel: vento > 12 nós, direção de 112° a 248°,
   maré avaliada no meio da hora (hh:30) e parada/indefinida tratadas como vazante.
   Mudou uma regra? Atualize efeito-canal.test.mjs e registre no CHANGELOG.md. */
import { tendenciaMare, tratarComoVazante } from './mare-tendencia.mjs';

export const LIM_VENTO_KT = 12;
export const DIR_MIN = 112;
export const DIR_MAX = 248;

/* Sem tábua de marés = estado indefinido = conservador (conta como vazante). */
export function estadoPadrao(mares) {
  if (!mares) return () => 'indefinida';
  return ms => tendenciaMare(mares, new Date(ms)).estado;
}

/* modelos: lista de modelos; cada modelo é uma lista de { hora: 'AAAA-MM-DDTHH:00', vento, dir }.
   Devolve { vento, hora } da pior hora entre todos os modelos, ou null se nenhuma ativar. */
export function efeitoCanal(modelos, estadoDe) {
  let pior = null;
  for (const horas of modelos) {
    for (const h of horas) {
      if (typeof h.vento !== 'number' || typeof h.dir !== 'number') continue;
      if (!(h.vento > LIM_VENTO_KT)) continue;
      if (h.dir < DIR_MIN || h.dir > DIR_MAX) continue;
      const ms = Date.parse(h.hora.slice(0, 13) + ':30:00-03:00');
      if (Number.isNaN(ms)) continue;
      if (!tratarComoVazante(estadoDe(ms))) continue;
      if (!pior || h.vento > pior.vento) pior = { vento: h.vento, hora: h.hora.slice(11, 13) };
    }
  }
  return pior;
}


/* Janela de horas avaliada no dia (inclusive). Fonte única: mudou? Atualize o teste e o CHANGELOG. */
export const HORA_INI = 5;
export const HORA_FIM = 17;

/* Efeito canal de UM dia: só horas de `date` ('AAAA-MM-DD') entre HORA_INI e HORA_FIM.
   Reaproveita efeitoCanal, que continua dono das regras de vento, direção e maré. */
export function canalDoDia(modelos, date, estadoDe) {
  const doDia = modelos.map(horas => horas.filter(h => {
    if (!h || typeof h.hora !== 'string' || !h.hora.startsWith(date)) return false;
    const hh = Number(h.hora.slice(11, 13));
    return hh >= HORA_INI && hh <= HORA_FIM;
  }));
  return efeitoCanal(doDia, estadoDe);
}

/* Monta a lista { hora, vento, dir } de UM modelo, a partir da resposta da Open-Meteo.
   sub: { time: [...], wind_speed_10m: [...], wind_direction_10m: [...] }.
   Hora sem número de vento ou de direção é descartada: nunca inventa valor. */
export function horasVento(sub) {
  const t = sub?.time, v = sub?.wind_speed_10m, d = sub?.wind_direction_10m;
  if (!Array.isArray(t) || !Array.isArray(v) || !Array.isArray(d)) return [];
  const out = [];
  t.forEach((hora, i) => {
    if (typeof hora === 'string' && typeof v[i] === 'number' && typeof d[i] === 'number') {
      out.push({ hora, vento: v[i], dir: d[i] });
    }
  });
  return out;
}
