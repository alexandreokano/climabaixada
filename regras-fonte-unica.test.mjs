import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregarRegras } from './carregar-regras.mjs';
import { criarAvaliarDia, avaliarDia } from './avaliar-dia.mjs';

const R = carregarRegras();
const base = { vento: 6, raj: 9, precip: 0, prob: 10, trov: false, onda: 0.5, per: 8, ondaMin: 0.5, ventoMin: 6, dir: 0 };

test('mudar uma regra do dia em REGRAS muda o veredito (fonte única)', () => {
  assert.equal(avaliarDia({ ...base, precip: 6 }).k, 1);
  assert.equal(criarAvaliarDia({ ...R, diaChuvaVermelho: 5 })({ ...base, precip: 6 }).k, 2);
});

test('mudar uma regra compartilhada com a hora muda o dia (caiaque e surfe)', () => {
  assert.equal(avaliarDia({ ...base, vento: 14 }).k, 1);
  assert.equal(criarAvaliarDia({ ...R, ventoVermelho: 13 })({ ...base, vento: 14 }).k, 2);
  assert.equal(avaliarDia({ ...base, vento: 13 }).s, 1);
  assert.equal(criarAvaliarDia({ ...R, surfVentoOnshoreVermelho: 12 })({ ...base, vento: 13 }).s, 2);
});

test('REGRAS sem número = erro, nunca segue com regra faltando (senão tudo viraria verde)', () => {
  assert.throws(() => criarAvaliarDia({ ...R, diaChuvaVermelho: undefined }), /diaChuvaVermelho/);
  assert.throws(() => criarAvaliarDia({ ...R, ventoVermelho: NaN }), /ventoVermelho/);
});
