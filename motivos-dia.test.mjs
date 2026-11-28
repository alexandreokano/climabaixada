import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(process.env.HTML || 'index.html', 'utf8');
const m = html.match(/\/\*SEMAFORO-INI\*\/([\s\S]*?)\/\*SEMAFORO-FIM\*\//);
assert.ok(m, 'Marcadores SEMAFORO-INI/FIM não encontrados no index.html');
const { motivosVermelhos } = new Function(
  m[1] + ';return {motivosVermelhos: typeof motivosVermelhos==="function"?motivosVermelhos:undefined}'
)();

const OND = 'ondas de 1,98 m (limite: 1 m)';
const CHU = 'chuva de 18 mm no dia (limite: 10 mm)';
const dia = (o = {}) => ({ k: 2, s: 2, vermelhos: { k: [OND, CHU], s: [CHU] }, ...o });
const OUTRAS = ['resumo', 'pesca', 'trafego', 'praia'];

test('Surf mostra só os motivos do surfe; Caiaque só os do caiaque', () => {
  assert.deepEqual(motivosVermelhos(dia(), 'surfe'), [CHU]);
  assert.deepEqual(motivosVermelhos(dia(), 'caiaque'), [OND, CHU]);
});

test('outras abas juntam caiaque e surfe, com rótulo, sem repetir, caiaque primeiro', () => {
  for (const sub of OUTRAS)
    assert.deepEqual(motivosVermelhos(dia(), sub), ['Caiaque: ' + OND, 'Caiaque e surfe: ' + CHU], sub);
});

test('motivo só do surfe leva o rótulo Surfe, depois dos do caiaque', () => {
  const ONS = 'ondas de 1,98 m (limite: 1,5 m)';
  const d = dia({ vermelhos: { k: [OND], s: [ONS] } });
  for (const sub of OUTRAS)
    assert.deepEqual(motivosVermelhos(d, sub), ['Caiaque: ' + OND, 'Surfe: ' + ONS], sub);
});

test('atividade que não é 🔴 não mostra motivo, mesmo que o campo tenha texto', () => {
  const d = dia({ s: 1, vermelhos: { k: [OND], s: ['texto velho'] } });
  assert.deepEqual(motivosVermelhos(d, 'surfe'), []);
  assert.deepEqual(motivosVermelhos(d, 'resumo'), ['Caiaque: ' + OND]);
  assert.deepEqual(motivosVermelhos(dia({ k: 0, s: 0 }), 'resumo'), []);
});

test('dia auto ou ext nunca mostra motivo (avaliação vencida)', () => {
  assert.deepEqual(motivosVermelhos(dia({ auto: 1 }), 'caiaque'), []);
  assert.deepEqual(motivosVermelhos(dia({ ext: 1 }), 'resumo'), []);
  assert.deepEqual(motivosVermelhos(dia({ k: 3, s: 3, auto: 1 }), 'resumo'), []);
});

test('campo ausente ou inválido vira lista vazia, sem inventar', () => {
  for (const v of [undefined, null, 'x', 5, [], {}, { k: 'x', s: 7 }, { k: null }])
    assert.deepEqual(motivosVermelhos(dia({ vermelhos: v }), 'resumo'), [], JSON.stringify(v));
  assert.deepEqual(motivosVermelhos(null, 'resumo'), []);
  assert.deepEqual(motivosVermelhos(undefined, 'surfe'), []);
});

test('itens que não são texto, ou são vazios, são descartados', () => {
  const d = dia({ vermelhos: { k: [OND, '', '   ', 5, null, {}, CHU], s: [] } });
  assert.deepEqual(motivosVermelhos(d, 'caiaque'), [OND, CHU]);
});

test('cola: a legenda da bola chama motivosVermelhos', () => {
  const leg = html.match(/function legBola\(\)\{[\s\S]*?\n\}/);
  assert.ok(leg, 'legBola não encontrada');
  assert.ok(leg[0].includes('motivosVermelhos(d,S.sub)'), 'a legenda não chama motivosVermelhos');
  assert.ok(leg[0].includes('l===2'), 'a legenda precisa checar que a bola é 🔴');
});
