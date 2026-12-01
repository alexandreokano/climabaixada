import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { criarEfeitoCanal } from './efeito-canal.mjs';
import { carregarRegras } from './carregar-regras.mjs';

const R = carregarRegras();
const vazante = () => 'vazante';
const um = (vento, dir) => [[{ hora: '2026-11-29T07:00', vento, dir }]];

test('mudar canalVento em REGRAS muda o resultado (fonte única)', () => {
  const v = R.canalVento + 1;
  const base = criarEfeitoCanal(R).efeitoCanal;
  const maisFrouxo = criarEfeitoCanal({ ...R, canalVento: R.canalVento + 5 }).efeitoCanal;
  assert.notEqual(base(um(v, 180), vazante), null);
  assert.equal(maisFrouxo(um(v, 180), vazante), null);
});

test('mudar canalDirMin e canalDirMax em REGRAS muda o resultado', () => {
  const v = R.canalVento + 1;
  const estreito = criarEfeitoCanal({ ...R, canalDirMin: R.canalDirMin + 10, canalDirMax: R.canalDirMax - 10 }).efeitoCanal;
  assert.equal(estreito(um(v, R.canalDirMin), vazante), null);
  assert.equal(estreito(um(v, R.canalDirMax), vazante), null);
  assert.notEqual(criarEfeitoCanal(R).efeitoCanal(um(v, R.canalDirMin), vazante), null);
});

test('REGRAS sem número do canal = erro, nunca segue com regra faltando', () => {
  for (const k of ['canalVento', 'canalDirMin', 'canalDirMax']) {
    assert.throws(() => criarEfeitoCanal({ ...R, [k]: undefined }), new RegExp(k));
    assert.throws(() => criarEfeitoCanal({ ...R, [k]: NaN }), new RegExp(k));
  }
  assert.throws(() => criarEfeitoCanal(null), /canalVento/);
});

test('cola: efeito-canal.mjs lê carregarRegras e não tem limite solto no código', () => {
  const src = readFileSync(new URL('./efeito-canal.mjs', import.meta.url), 'utf8');
  assert.ok(src.includes('carregarRegras()'), 'não usa carregarRegras()');
  const codigo = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert.ok(!/\b(12|112|248)\b/.test(codigo), 'limite do canal escrito à mão no código');
});
