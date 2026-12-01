import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregarRegras } from './carregar-regras.mjs';
import { avaliarDia } from './avaliar-dia.mjs';

/* Guarda: a regra do DIA (avaliar-dia.mjs) nunca pode ficar mais otimista que a da HORA (REGRAS em index.html).
   Se alguém mudar um número em um lugar só, este teste falha. */
const R = carregarRegras();
const base = { vento: 5, raj: 8, precip: 0, prob: 0, trov: false, onda: 0.5, per: 8, dir: 0 };
const d = o => avaliarDia({ ...base, ...o });

test('REGRAS carregado do index.html, congelado, com os limites esperados', () => {
  assert.ok(Object.isFrozen(R));
  ['ventoAmarelo', 'ventoVermelho', 'rajadaVermelho', 'ondaIniciante', 'ondaMax',
   'surfOndaGrande', 'surfOndaLimite', 'surfOndaPouca', 'surfVentoVermelho', 'surfVentoOnshoreVermelho']
    .forEach(k => assert.equal(typeof R[k], 'number', k));
});

test('caiaque: limites de vento do dia batem com REGRAS', () => {
  assert.equal(d({ vento: R.ventoAmarelo }).k, 0);
  assert.equal(d({ vento: R.ventoAmarelo + 0.01 }).k, 1);
  assert.equal(d({ vento: R.ventoVermelho - 0.01 }).k, 1);
  assert.equal(d({ vento: R.ventoVermelho }).k, 2);
});

test('caiaque: rajada acima do limite = vermelho; no limite não é vermelho', () => {
  assert.notEqual(d({ raj: R.rajadaVermelho }).k, 2);
  assert.equal(d({ raj: R.rajadaVermelho + 0.01 }).k, 2);
});

test('caiaque: onda do dia nunca mais otimista que a da hora', () => {
  assert.ok(d({ onda: R.ondaIniciante + 0.01 }).k >= 1);
  assert.notEqual(d({ onda: R.ondaMax }).k, 2);
  assert.equal(d({ onda: R.ondaMax + 0.01 }).k, 2);
});

test('surfe: vento do dia nunca mais otimista que o da hora', () => {
  assert.equal(d({ vento: R.surfVentoOnshoreVermelho }).s, 2);
  assert.equal(d({ vento: R.surfVentoVermelho }).s, 2);
});

test('surfe: limites de onda do dia nunca mais otimistas que os da hora', () => {
  assert.notEqual(d({ onda: R.surfOndaGrande }).s, 2);
  assert.equal(d({ onda: R.surfOndaGrande + 0.01 }).s, 2);
  assert.ok(d({ onda: R.surfOndaLimite + 0.01 }).s >= 1);
  assert.ok(d({ onda: R.surfOndaPouca - 0.01 }).s >= 1);
});

test('chuva do dia: valores travados (10 mm vermelho, 2 mm amarelo, 60% amarelo)', () => {
  assert.equal(d({ precip: 9.99 }).k, 1);
  assert.equal(d({ precip: 10 }).k, 2);
  assert.equal(d({ precip: 9.99 }).s, 1);
  assert.equal(d({ precip: 10 }).s, 2);
  assert.equal(d({ precip: 1.99 }).k, 0);
  assert.equal(d({ precip: 2 }).k, 1);
  assert.equal(d({ prob: 59 }).k, 0);
  assert.equal(d({ prob: 60 }).k, 1);
  assert.equal(d({ prob: 59 }).s, 0);
  assert.equal(d({ prob: 60 }).s, 1);
});
