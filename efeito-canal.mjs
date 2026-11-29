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
