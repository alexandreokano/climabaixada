/* Efeito canal por hora: vazante + vento sul forte.
   Função pura: sem rede e sem arquivos. A maré entra por `estadoDe` (facilita o teste).
   Os limites de vento e de direção NÃO ficam aqui: vêm de REGRAS no index.html (fonte única),
   pelas chaves canalVento, canalDirMin e canalDirMax. Maré avaliada no meio da hora (hh:30)
   e parada/indefinida tratadas como vazante.
   Mudou uma regra? Mude em REGRAS (index.html), atualize os testes e registre no CHANGELOG.md. */
import { tendenciaMare, tratarComoVazante } from './mare-tendencia.mjs';
import { carregarRegras } from './carregar-regras.mjs';

/* Janela de horas avaliada no dia (inclusive). Não é regra do semáforo por hora. Mudou? Atualize o teste e o CHANGELOG. */
export const HORA_INI = 5;
export const HORA_FIM = 17;

/* Sem tábua de marés = estado indefinido = conservador (conta como vazante). */
export function estadoPadrao(mares) {
  if (!mares) return () => 'indefinida';
  return ms => tendenciaMare(mares, new Date(ms)).estado;
}

/* Monta o efeito canal com as regras R. Sem número válido nas 3 chaves = ERRO (nunca segue
   com regra faltando, senão o aviso deixaria de disparar). */
export function criarEfeitoCanal(R) {
  const chaves = ['canalVento', 'canalDirMin', 'canalDirMax'];
  const falta = chaves.filter(k => typeof R?.[k] !== 'number' || !Number.isFinite(R[k]));
  if (falta.length) throw new Error('REGRAS sem número válido para o efeito canal: ' + falta.join(', '));

  /* modelos: lista de modelos; cada modelo é uma lista de { hora: 'AAAA-MM-DDTHH:00', vento, dir }.
     Devolve { vento, hora } da pior hora entre todos os modelos, ou null se nenhuma ativar. */
  function efeitoCanal(modelos, estadoDe) {
    let pior = null;
    for (const horas of modelos) {
      for (const h of horas) {
        if (typeof h.vento !== 'number' || typeof h.dir !== 'number') continue;
        if (!(h.vento > R.canalVento)) continue;
        if (h.dir < R.canalDirMin || h.dir > R.canalDirMax) continue;
        const ms = Date.parse(h.hora.slice(0, 13) + ':30:00-03:00');
        if (Number.isNaN(ms)) continue;
        if (!tratarComoVazante(estadoDe(ms))) continue;
        if (!pior || h.vento > pior.vento) pior = { vento: h.vento, hora: h.hora.slice(11, 13) };
      }
    }
    return pior;
  }

  /* Efeito canal de UM dia: só horas de `date` ('AAAA-MM-DD') entre HORA_INI e HORA_FIM.
     Reaproveita efeitoCanal, que continua dono das regras de vento, direção e maré. */
  function canalDoDia(modelos, date, estadoDe) {
    const doDia = modelos.map(horas => horas.filter(h => {
      if (!h || typeof h.hora !== 'string' || !h.hora.startsWith(date)) return false;
      const hh = Number(h.hora.slice(11, 13));
      return hh >= HORA_INI && hh <= HORA_FIM;
    }));
    return efeitoCanal(doDia, estadoDe);
  }

  return { efeitoCanal, canalDoDia };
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

/* Versão em uso: lê os limites de REGRAS no index.html. */
export const { efeitoCanal, canalDoDia } = criarEfeitoCanal(carregarRegras());
