import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Lê as funções REAIS do index.html (fonte única, sem copiar regra)
const html = readFileSync(process.env.HTML || 'index.html', 'utf8');
const sem = html.match(/\/\*SEMAFORO-INI\*\/([\s\S]*?)\/\*SEMAFORO-FIM\*\//);
assert.ok(sem, 'Marcadores SEMAFORO-INI/FIM não encontrados no index.html');

const pega = nome => {
  const m = html.match(new RegExp('function ' + nome + '\\([^)]*\\)\\{[\\s\\S]*?\\n\\}'));
  assert.ok(m, 'function ' + nome + ' não encontrada no index.html');
  return m[0];
};
const opc = nome => {
  const m = html.match(new RegExp('function ' + nome + '\\([^)]*\\)\\{[\\s\\S]*?\\n\\}'));
  return m ? m[0] : '';
};

const HOJE = '2026-12-01', AMANHA = '2026-12-02';

// Troca só o relógio e os dados por valores controlados
function monta(agora) {
  return new Function('ctx', `
    const DAYS = [{ date: ctx.HOJE }, { date: ctx.AMANHA }];
    const todayStr = ctx.HOJE;
    const nowH = () => ctx.agora;
    const pad = n => String(n).padStart(2, '0');
    const tsHours = () => [];
    const hourInfo = (di, h) => { const l = h <= 11 ? 0 : 2; return { k: { l, r: [] }, s: { l, r: [] } }; };
    ${sem[1]}
    ${opc('horaInicioJanela')}
    ${pega('bestRun')}
    ${pega('melhorJanela')}
    ${pega('autoLvl')}
    return { melhorJanela, autoLvl };
  `)({ HOJE, AMANHA, agora });
}
const fn = x => x.k;

test('controle 04h: manhã verde = janela 05h–12h e veredito automático 🟢', () => {
  const f = monta(4);
  const j = f.melhorJanela(0, fn, 0);
  assert.equal(j.l, 0);
  assert.equal(j.txt, '05h–12h');
  assert.equal(f.autoLvl(0, fn).l, 0);
});

test('15h: se a janela de agora em diante é 🔴, o veredito automático também é 🔴 (mesma função)', () => {
  const f = monta(15);
  assert.equal(f.melhorJanela(0, fn, 0).l, 2);
  assert.equal(f.autoLvl(0, fn).l, 2);
});

test('19h (depois do fim da janela): hoje fica ⚪, nunca 🔴 nem 🟢', () => {
  const f = monta(19);
  assert.equal(f.melhorJanela(0, fn, 0).l, 3);
  assert.equal(f.autoLvl(0, fn).l, 3);
});

test('16h30 (menos de 2 h até as 18h): hoje fica ⚪', () => {
  const f = monta(16.5);
  assert.equal(f.melhorJanela(0, fn, 0).l, 3);
  assert.equal(f.autoLvl(0, fn).l, 3);
});

test('dia 🔴 continua 🔴 depois das 18h; dia ⚪ continua sem janela', () => {
  const f = monta(19);
  assert.equal(f.melhorJanela(0, fn, 2).l, 2);
  assert.equal(f.melhorJanela(0, fn, 3), null);
});

test('amanhã não é afetado pelo relógio de hoje (19h)', () => {
  const f = monta(19);
  const j = f.melhorJanela(1, fn, 0);
  assert.equal(j.l, 0);
  assert.equal(j.txt, '05h–12h');
  assert.equal(f.autoLvl(1, fn).l, 0);
});
