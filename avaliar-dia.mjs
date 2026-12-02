/* Regra do dia (caiaque e surfe iniciante). Função pura: sem rede. Os números vêm de REGRAS no index.html (carregar-regras.mjs).
   Mudou uma regra? Mude em REGRAS (index.html), atualize os testes e registre a mudança no CHANGELOG.md.
   Níveis: 0 verde, 1 amarelo, 2 vermelho. Vento e rajada em nós, onda em m, período em s, chuva em mm.
   `vermelhos` lista, por atividade, o que causou o 🔴 (valor e limite). Sai das MESMAS condições que definem a cor. */
import { carregarRegras } from './carregar-regras.mjs';

const CHAVES = [
  'ventoAmarelo', 'ventoVermelho', 'rajadaVermelho', 'ondaMax', 'periodoCurto', 'probChuva',
  'surfOndaGrande', 'surfOndaLimite', 'surfVentoOnshoreVermelho',
  'diaRajadaAmarela', 'diaOndaAmarela', 'diaPeriodoVento', 'diaChuvaAmarelo', 'diaChuvaVermelho',
  'diaSurfOndaPouca', 'diaSulDe', 'diaSulAte', 'divergeOnda', 'divergeVento'
];

export function criarAvaliarDia(R) {
  const falta = CHAVES.filter(c => typeof R[c] !== 'number' || !isFinite(R[c]));
  if (falta.length) throw new Error('REGRAS sem número válido: ' + falta.join(', '));
  const fmt = n => String(Math.round(n * 100) / 100).replace('.', ',');
  const um = n => n.toFixed(1).replace('.', ',');

  return function avaliarDia({ vento, raj, precip, prob, trov, onda, per, ondaMin, ventoMin, dir, canal }) {
    const sul = dir != null && dir > R.diaSulDe && dir < R.diaSulAte;
    const motivos = [];
    const vermelhos = { k: [], s: [] };
    const amarelos = { k: [], s: [] };
  
    // ----- Caiaque
    let k = 0;
    if (vento != null) {
      if (vento >= R.ventoVermelho || (raj != null && raj > R.rajadaVermelho)) {
        k = 2; motivos.push('vento/rajadas acima do limite do caiaque');
        if (vento >= R.ventoVermelho) vermelhos.k.push('vento de ' + fmt(vento) + ' nós (limite: ' + fmt(R.ventoVermelho) + ')');
        if (raj != null && raj > R.rajadaVermelho) vermelhos.k.push('rajadas de ' + fmt(raj) + ' nós (limite: ' + fmt(R.rajadaVermelho) + ')');
      }
      else if (vento > R.ventoAmarelo || (raj != null && raj > R.diaRajadaAmarela)) {
        k = Math.max(k, 1); motivos.push('vento moderado ou rajadas');
        if (vento > R.ventoAmarelo) amarelos.k.push('vento de ' + fmt(vento) + ' nós (acima de ' + fmt(R.ventoAmarelo) + ')');
        if (raj != null && raj > R.diaRajadaAmarela) amarelos.k.push('rajadas de ' + fmt(raj) + ' nós (acima de ' + fmt(R.diaRajadaAmarela) + ')');
      }
    }
    if (onda != null) {
      if (onda > R.ondaMax) { k = 2; motivos.push('ondas acima de ' + um(R.ondaMax) + ' m'); vermelhos.k.push('ondas de ' + fmt(onda) + ' m (limite: ' + fmt(R.ondaMax) + ' m)'); }
      else if (onda >= R.diaOndaAmarela) {
        k = Math.max(k, 1); motivos.push('ondas de até ' + um(onda) + ' m, perto do limite de ' + um(R.ondaMax) + ' m');
        amarelos.k.push('ondas de ' + fmt(onda) + ' m (a partir de ' + fmt(R.diaOndaAmarela) + ' m)');
      }
    }
    if (per != null && per < R.periodoCurto && vento >= R.diaPeriodoVento) {
      k = Math.max(k, 1); motivos.push('mar curto e batido');
      amarelos.k.push('mar curto e batido: período de ' + fmt(per) + ' s (abaixo de ' + fmt(R.periodoCurto) + ' s) com vento a partir de ' + fmt(R.diaPeriodoVento) + ' nós'); }
    if (trov || (precip != null && precip >= R.diaChuvaVermelho)) {
      k = 2;
      if (trov) motivos.push('risco de trovoadas');
      if (precip != null && precip >= R.diaChuvaVermelho) motivos.push('chuva forte');
      if (trov) vermelhos.k.push('trovoada prevista');
      if (precip != null && precip >= R.diaChuvaVermelho) vermelhos.k.push('chuva de ' + fmt(precip) + ' mm no dia (limite: ' + fmt(R.diaChuvaVermelho) + ' mm)');
    }
    else if ((precip != null && precip >= R.diaChuvaAmarelo) || (prob != null && prob >= R.probChuva)) {
      k = Math.max(k, 1); motivos.push('pancadas de chuva');
      if (precip != null && precip >= R.diaChuvaAmarelo) amarelos.k.push('chuva de ' + fmt(precip) + ' mm no dia (a partir de ' + fmt(R.diaChuvaAmarelo) + ' mm)');
      if (prob != null && prob >= R.probChuva) amarelos.k.push('chance de chuva de ' + fmt(prob) + '% (a partir de ' + fmt(R.probChuva) + '%)');
    }

    // Efeito canal: vazante (ou maré parada/indefinida) com vento sul acima de 12 nós em alguma hora de 05h a 17h.
    // `canal` vem calculado fora (efeito-canal.mjs). Só sobe o caiaque para 🔴; nunca desce. Só o valor true conta.
    if (canal === true) {
      k = 2; motivos.push('efeito canal: vazante com vento sul');
      vermelhos.k.push('efeito canal: vazante com vento sul acima de 12 nós (Fortaleza da Barra e Deck do Pescador)');
    }

    // ----- Surfe iniciante (o dia não tem direção confiável: assume vento do mar, o caso mais rígido)
    let s = 0;
    if (onda != null && onda < R.diaSurfOndaPouca) { s = 1; amarelos.s.push('ondas de ' + fmt(onda) + ' m: mar pequeno (abaixo de ' + fmt(R.diaSurfOndaPouca) + ' m)'); }
    if (onda != null && onda > R.surfOndaLimite) { s = Math.max(s, 1); amarelos.s.push('ondas de ' + fmt(onda) + ' m (acima de ' + fmt(R.surfOndaLimite) + ' m)'); }
    if (onda != null && onda > R.surfOndaGrande) { s = 2; vermelhos.s.push('ondas de ' + fmt(onda) + ' m (limite: ' + fmt(R.surfOndaGrande) + ' m)'); }
    if (vento != null && vento >= R.surfVentoOnshoreVermelho) { s = 2; vermelhos.s.push('vento de ' + fmt(vento) + ' nós (limite: ' + fmt(R.surfVentoOnshoreVermelho) + ')'); }
    else if (vento != null && vento > R.ventoAmarelo) { s = Math.max(s, 1); amarelos.s.push('vento de ' + fmt(vento) + ' nós (acima de ' + fmt(R.ventoAmarelo) + ')'); }
    if (trov || (precip != null && precip >= R.diaChuvaVermelho)) {
      s = 2;
      if (trov) vermelhos.s.push('trovoada prevista');
      if (precip != null && precip >= R.diaChuvaVermelho) vermelhos.s.push('chuva de ' + fmt(precip) + ' mm no dia (limite: ' + fmt(R.diaChuvaVermelho) + ' mm)');
    }
    else if ((precip != null && precip >= R.diaChuvaAmarelo) || (prob != null && prob >= R.probChuva)) {
      s = Math.max(s, 1);
      if (precip != null && precip >= R.diaChuvaAmarelo) amarelos.s.push('chuva de ' + fmt(precip) + ' mm no dia (a partir de ' + fmt(R.diaChuvaAmarelo) + ' mm)');
      if (prob != null && prob >= R.probChuva) amarelos.s.push('chance de chuva de ' + fmt(prob) + '% (a partir de ' + fmt(R.probChuva) + '%)');
    }

    const diverge = (onda != null && ondaMin != null && onda - ondaMin > R.divergeOnda) || (vento != null && ventoMin != null && vento - ventoMin > R.divergeVento);
    if (s !== 1) amarelos.s = []; // só o 🟡 mostra motivo amarelo: 🔴 vence e 🟢 não tem motivo
        if (k !== 1) amarelos.k = []; // só o 🟡 mostra motivo amarelo: 🔴 vence (inclusive efeito canal) e 🟢 não tem motivo
        return { k, s, motivos, vermelhos, amarelos, sul, diverge };
  };
}

export const avaliarDia = criarAvaliarDia(carregarRegras());
