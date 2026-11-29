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
