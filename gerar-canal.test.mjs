import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('./gerar-dados.mjs', import.meta.url), 'utf8');

test('canal: gerar-dados.mjs liga o efeito canal ao veredito do dia', () => {
  assert.match(src, /import \{[^}]*\bestadoPadrao\b[^}]*\} from '\.\/efeito-canal\.mjs'/);
  assert.match(src, /import \{[^}]*\bcanalDoDia\b[^}]*\} from '\.\/efeito-canal\.mjs'/);
  assert.match(src, /import \{[^}]*\bhorasVento\b[^}]*\} from '\.\/efeito-canal\.mjs'/);
  assert.match(src, /mares\.json/);
  assert.match(src, /canalDoDia\(/);
  assert.match(src, /avaliarDia\(\{[^}]*\bcanal\b[^}]*\}\)/);
});

test('canal: o aviso diz "acima de 12 nós" e não usa o valor arredondado', () => {
  assert.match(src, /Efeito canal: vazante com vento sul acima de 12 nós por volta das \$\{canalInfo\.hora\}h/);
  assert.doesNotMatch(src, /vento sul de \$\{r0\(canalInfo\.vento\)\} nós/);
});

test('canal: a frase genérica "se estiver vazante" só aparece quando não há canal', () => {
  assert.match(src, /if \(sul && vento >= 12 && !canalInfo\) extra\.push\('Vento sul acima de 12 nós: confira a maré; se estiver vazante/);
});
