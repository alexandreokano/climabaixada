import { test } from 'node:test';
import assert from 'node:assert/strict';
import { efeitoCanal, estadoPadrao, canalDoDia, horasVento } from './efeito-canal.mjs';

const h = (hh, vento, dir) => ({ hora: `2026-11-29T${hh}:00`, vento, dir });
const vazante = () => 'vazante';
const enchente = () => 'enchente';

test('vazante + vento sul de 13 nós às 07h: ativa', () => {
  const r = efeitoCanal([[h('07', 13, 180)]], vazante);
  assert.deepEqual(r, { vento: 13, hora: '07' });
});

test('exatamente 12 nós não ativa (limite é maior que 12)', () => {
  assert.equal(efeitoCanal([[h('07', 12, 180)]], vazante), null);
});

test('limites de direção: 111 não, 112 sim, 248 sim, 249 não', () => {
  assert.equal(efeitoCanal([[h('07', 14, 111)]], vazante), null);
  assert.notEqual(efeitoCanal([[h('07', 14, 112)]], vazante), null);
  assert.notEqual(efeitoCanal([[h('07', 14, 248)]], vazante), null);
  assert.equal(efeitoCanal([[h('07', 14, 249)]], vazante), null);
});

test('enchente com vento sul forte não ativa', () => {
  assert.equal(efeitoCanal([[h('15', 20, 180)]], enchente), null);
});

test('maré parada ou indefinida conta como vazante (conservador)', () => {
  assert.notEqual(efeitoCanal([[h('07', 14, 180)]], () => 'parada'), null);
  assert.notEqual(efeitoCanal([[h('07', 14, 180)]], () => 'indefinida'), null);
});

test('pior caso entre modelos: basta um marcar, vale o maior vento', () => {
  const r = efeitoCanal([[h('07', 10, 180)], [h('08', 16, 200)], [h('09', 14, 190)]], vazante);
  assert.deepEqual(r, { vento: 16, hora: '08' });
});

test('a maré é avaliada no meio da hora (hh:30, fuso -03:00)', () => {
  const soMeia = ms => (new Date(ms).getUTCMinutes() === 30 ? 'vazante' : 'enchente');
  assert.notEqual(efeitoCanal([[h('07', 14, 180)]], soMeia), null);
});

test('hora sem vento ou sem direção é ignorada, sem erro', () => {
  assert.equal(efeitoCanal([[h('07', null, 180), h('08', 14, undefined)]], vazante), null);
});

test('sem tábua de marés: estado indefinido, logo conservador', () => {
  assert.notEqual(efeitoCanal([[h('07', 14, 180)]], estadoPadrao(null)), null);
});

/* ---- canalDoDia: filtra o dia e a janela de 05h a 17h ---- */
const hx = (data, hh, vento, dir) => ({ hora: `${data}T${hh}:00`, vento, dir });
const DIA = '2026-11-29';

test('canalDoDia: 05h e 17h entram; 04h e 18h ficam de fora', () => {
  assert.deepEqual(canalDoDia([[hx(DIA, '05', 14, 180)]], DIA, vazante), { vento: 14, hora: '05' });
  assert.deepEqual(canalDoDia([[hx(DIA, '17', 14, 180)]], DIA, vazante), { vento: 14, hora: '17' });
  assert.equal(canalDoDia([[hx(DIA, '04', 14, 180)]], DIA, vazante), null);
  assert.equal(canalDoDia([[hx(DIA, '18', 14, 180)]], DIA, vazante), null);
});

test('canalDoDia: hora de outro dia não conta', () => {
  assert.equal(canalDoDia([[hx('2026-11-30', '08', 14, 180)]], DIA, vazante), null);
});

test('canalDoDia: pega o pior entre os modelos, só do dia pedido', () => {
  const m1 = [hx(DIA, '07', 13, 180), hx('2026-11-30', '07', 25, 180)];
  const m2 = [hx(DIA, '09', 16, 200)];
  assert.deepEqual(canalDoDia([m1, m2], DIA, vazante), { vento: 16, hora: '09' });
});

test('canalDoDia: sem horas ou sem modelos = null; enchente não ativa', () => {
  assert.equal(canalDoDia([], DIA, vazante), null);
  assert.equal(canalDoDia([[]], DIA, vazante), null);
  assert.equal(canalDoDia([[hx(DIA, '08', 20, 180)]], DIA, enchente), null);
});

/* ---- horasVento: transforma a resposta da Open-Meteo no formato do efeito canal ---- */
test('horasVento: monta { hora, vento, dir } e descarta hora sem número', () => {
  const sub = {
    time: ['2026-11-29T05:00', '2026-11-29T06:00', '2026-11-29T07:00'],
    wind_speed_10m: [14, null, 9],
    wind_direction_10m: [180, 180, undefined]
  };
  assert.deepEqual(horasVento(sub), [{ hora: '2026-11-29T05:00', vento: 14, dir: 180 }]);
});

test('horasVento: campos ausentes dão lista vazia, sem erro', () => {
  assert.deepEqual(horasVento(undefined), []);
  assert.deepEqual(horasVento({ time: ['2026-11-29T05:00'] }), []);
  assert.deepEqual(horasVento({ time: ['2026-11-29T05:00'], wind_speed_10m: [14] }), []);
});

test('horasVento + canalDoDia: vento sul de 14 nós às 05h ativa só no dia certo', () => {
  const sub = {
    time: ['2026-11-29T05:00', '2026-11-30T05:00'],
    wind_speed_10m: [14, 14],
    wind_direction_10m: [180, 180]
  };
  assert.deepEqual(canalDoDia([horasVento(sub)], '2026-11-29', vazante), { vento: 14, hora: '05' });
  assert.equal(canalDoDia([horasVento(sub)], '2026-12-01', vazante), null);
});
