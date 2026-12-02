import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(process.env.HTML || 'index.html', 'utf8');
const m = html.match(/\/\*SEMAFORO-INI\*\/([\s\S]*?)\/\*SEMAFORO-FIM\*\//);
assert.ok(m, 'Marcadores SEMAFORO-INI/FIM não encontrados no index.html');
const { motivosAmarelos } = new Function(
  m[1] + ';return {motivosAmarelos: typeof motivosAmarelos==="function"?motivosAmarelos:undefined}'
)();

const VEN = 'vento de 12 nós (limite: 10 nós)';
const OND = 'ondas de 0,2 m (mar pequeno; abaixo de 0,3 m)';
const dia = (o = {}) => ({ k: 1, s: 1, amarelos: { k: ['x'], s: [VEN, OND] }, ...o });
const OUTRAS = ['resumo', 'pesca', 'trafego', 'praia'];

test('Surf mostra os motivos amarelos do surfe, na ordem do JSON', () => {
  assert.deepEqual(motivosAmarelos(dia(), 'surfe'), [VEN, OND]);
});

test('Caiaque não mostra motivo amarelo (a regra do caiaque ainda não existe)', () => {
  assert.deepEqual(motivosAmarelos(dia(), 'caiaque'), []);
});

test('outras abas mostram os motivos do surfe com o rótulo "Surfe:", sem repetir', () => {
  for (const sub of OUTRAS)
    assert.deepEqual(motivosAmarelos(dia({ amarelos: { k: [], s: [VEN, VEN, OND] } }), sub), ['Surfe: ' + VEN, 'Surfe: ' + OND], sub);
});

test('só mostra se o surfe está 🟡 de verdade (0, 2, 3 e inválido = nada)', () => {
  for (const s of [0, 2, 3, undefined, null, '1'])
    for (const sub of ['surfe', ...OUTRAS])
      assert.deepEqual(motivosAmarelos(dia({ s }), sub), [], `s=${s} ${sub}`);
});

test('dia auto ou ext nunca mostra motivo', () => {
  assert.deepEqual(motivosAmarelos(dia({ auto: 1 }), 'surfe'), []);
  assert.deepEqual(motivosAmarelos(dia({ ext: 1 }), 'surfe'), []);
});

test('campo ausente, inválido ou com itens que não são texto vira lista vazia', () => {
  for (const amarelos of [undefined, null, [], 'x', 5, {}, { s: 'x' }, { s: null }])
    assert.deepEqual(motivosAmarelos(dia({ amarelos }), 'surfe'), [], JSON.stringify(amarelos));
  assert.deepEqual(motivosAmarelos(dia({ amarelos: { s: [VEN, 7, '', '  ', null, {}] } }), 'surfe'), [VEN]);
  assert.deepEqual(motivosAmarelos(null, 'surfe'), []);
  assert.deepEqual(motivosAmarelos(undefined, 'surfe'), []);
});

test('cola: a legenda só chama motivosAmarelos quando o nível é 🟡 (l===1)', () => {
  assert.match(html, /l===1\?motivosAmarelos\(d,S\.sub\)/);
});
