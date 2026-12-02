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
const RAJ = 'rajada de 22 nós (limite: 20 nós)';
const dia = (o = {}) => ({ k: 1, s: 1, amarelos: { k: [RAJ, VEN], s: [VEN, OND] }, ...o });
const OUTRAS = ['resumo', 'pesca', 'trafego', 'praia'];

test('Surf mostra só os motivos amarelos do surfe, na ordem do JSON', () => {
  assert.deepEqual(motivosAmarelos(dia(), 'surfe'), [VEN, OND]);
});

test('Caiaque mostra só os motivos amarelos do caiaque, na ordem do JSON', () => {
  assert.deepEqual(motivosAmarelos(dia(), 'caiaque'), [RAJ, VEN]);
});

test('outras abas juntam os dois, com rótulo; motivo igual vira "Caiaque e surfe:"', () => {
  for (const sub of OUTRAS)
    assert.deepEqual(motivosAmarelos(dia(), sub), ['Caiaque: ' + RAJ, 'Caiaque e surfe: ' + VEN, 'Surfe: ' + OND], sub);
});

test('outras abas não repetem motivo', () => {
  for (const sub of OUTRAS)
    assert.deepEqual(motivosAmarelos(dia({ amarelos: { k: [VEN, VEN], s: [VEN, VEN, OND] } }), sub), ['Caiaque e surfe: ' + VEN, 'Surfe: ' + OND], sub);
});

test('caiaque 🟡 com surfe 🟢: só aparecem motivos do caiaque', () => {
  const d = dia({ s: 0 });
  assert.deepEqual(motivosAmarelos(d, 'caiaque'), [RAJ, VEN]);
  assert.deepEqual(motivosAmarelos(d, 'surfe'), []);
  for (const sub of OUTRAS) assert.deepEqual(motivosAmarelos(d, sub), ['Caiaque: ' + RAJ, 'Caiaque: ' + VEN], sub);
});

test('surfe 🟡 com caiaque 🟢: só aparecem motivos do surfe', () => {
  const d = dia({ k: 0 });
  assert.deepEqual(motivosAmarelos(d, 'caiaque'), []);
  assert.deepEqual(motivosAmarelos(d, 'surfe'), [VEN, OND]);
  for (const sub of OUTRAS) assert.deepEqual(motivosAmarelos(d, sub), ['Surfe: ' + VEN, 'Surfe: ' + OND], sub);
});

test('só mostra se a atividade está 🟡 de verdade (0, 2, 3 e inválido = nada)', () => {
  for (const n of [0, 2, 3, undefined, null, '1'])
    for (const sub of ['surfe', 'caiaque', ...OUTRAS])
      assert.deepEqual(motivosAmarelos(dia({ k: n, s: n }), sub), [], `nivel=${n} ${sub}`);
});

test('dia auto ou ext nunca mostra motivo', () => {
  for (const sub of ['surfe', 'caiaque', ...OUTRAS]) {
    assert.deepEqual(motivosAmarelos(dia({ auto: 1 }), sub), [], sub);
    assert.deepEqual(motivosAmarelos(dia({ ext: 1 }), sub), [], sub);
  }
});

test('campo ausente, inválido ou com itens que não são texto vira lista vazia', () => {
  for (const amarelos of [undefined, null, [], 'x', 5, {}, { s: 'x', k: 'x' }, { s: null, k: null }])
    for (const sub of ['surfe', 'caiaque', ...OUTRAS])
      assert.deepEqual(motivosAmarelos(dia({ amarelos }), sub), [], `${JSON.stringify(amarelos)} ${sub}`);
  const sujo = { k: [RAJ, 7, '', '  ', null, {}], s: [VEN, 7, '', '  ', null, {}] };
  assert.deepEqual(motivosAmarelos(dia({ amarelos: sujo }), 'surfe'), [VEN]);
  assert.deepEqual(motivosAmarelos(dia({ amarelos: sujo }), 'caiaque'), [RAJ]);
  assert.deepEqual(motivosAmarelos(null, 'surfe'), []);
  assert.deepEqual(motivosAmarelos(undefined, 'caiaque'), []);
});

test('cola: a legenda só chama motivosAmarelos quando o nível é 🟡 (l===1)', () => {
  assert.match(html, /l===1\?motivosAmarelos\(d,S\.sub\)/);
});
