import test from 'node:test';
import assert from 'node:assert/strict';
import { avaliarDia } from './avaliar-dia.mjs';

const base = { vento: 5, raj: 8, precip: 0, prob: 10, trov: false, onda: 0.5, per: 9, ondaMin: 0.5, ventoMin: 5, dir: 90 };
const dia = (o = {}) => avaliarDia({ ...base, ...o });

test('dia calmo: nenhum motivo de 🟡', () => {
  const r = dia();
  assert.equal(r.s, 0);
  assert.deepEqual(r.amarelos, { k: [], s: [] });
});

test('surfe: ondas pequenas demais', () => {
  const r = dia({ onda: 0.3, ondaMin: 0.3 });
  assert.equal(r.s, 1);
  assert.deepEqual(r.amarelos.s, ['ondas de 0,3 m: mar pequeno (abaixo de 0,4 m)']);
});

test('surfe: ondas acima de 1,0 m (e até 1,5 m)', () => {
  const r = dia({ onda: 1.2, ondaMin: 1.2 });
  assert.equal(r.s, 1);
  assert.deepEqual(r.amarelos.s, ['ondas de 1,2 m (acima de 1 m)']);
});

test('surfe: vento acima de 10 nós e abaixo de 15', () => {
  const r = dia({ vento: 12, ventoMin: 12 });
  assert.equal(r.s, 1);
  assert.deepEqual(r.amarelos.s, ['vento de 12 nós (acima de 10)']);
});

test('surfe: chuva de 2 mm ou mais no dia', () => {
  const r = dia({ precip: 3 });
  assert.equal(r.s, 1);
  assert.deepEqual(r.amarelos.s, ['chuva de 3 mm no dia (a partir de 2 mm)']);
});

test('surfe: chance de chuva de 60% ou mais', () => {
  const r = dia({ prob: 70 });
  assert.equal(r.s, 1);
  assert.deepEqual(r.amarelos.s, ['chance de chuva de 70% (a partir de 60%)']);
});

test('surfe: vários motivos, na ordem onda, vento, chuva', () => {
  const r = dia({ onda: 1.2, ondaMin: 1.2, vento: 12, ventoMin: 12, precip: 3 });
  assert.equal(r.s, 1);
  assert.deepEqual(r.amarelos.s, [
    'ondas de 1,2 m (acima de 1 m)',
    'vento de 12 nós (acima de 10)',
    'chuva de 3 mm no dia (a partir de 2 mm)'
  ]);
});

test('dia 🔴 não mostra motivo de 🟡 (o vermelho vence)', () => {
  const r = dia({ onda: 1.6, ondaMin: 1.6 });
  assert.equal(r.s, 2);
  assert.deepEqual(r.amarelos.s, []);
});

test('o motivo nunca contradiz a cor: surfe 🟡 se e somente se há motivo amarelo', () => {
  const O = [null, 0.3, 0.39, 0.4, 1.0, 1.01, 1.5, 1.51, 2];
  const V = [null, 5, 10, 10.5, 14.9, 15, 16];
  const P = [null, 0, 1.9, 2, 9.9, 10, 30];
  const B = [null, 59, 60];
  for (const onda of O) for (const vento of V) for (const precip of P) for (const prob of B) for (const trov of [false, true]) {
    const r = dia({ onda, ondaMin: onda, vento, ventoMin: vento, precip, prob, trov });
    const id = JSON.stringify({ onda, vento, precip, prob, trov });
    assert.equal(r.s === 1, r.amarelos.s.length > 0, 'surfe ' + id);
  }
});
