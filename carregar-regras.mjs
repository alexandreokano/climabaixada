/* Lê o REGRAS direto do index.html (fonte única). Não copia número nenhum.
   Mesmo método de semaforo.test.mjs: extrai o bloco entre SEMAFORO-INI e SEMAFORO-FIM. */
import { readFileSync } from 'node:fs';

export function carregarRegras(arquivo = process.env.HTML || 'index.html') {
  const html = readFileSync(arquivo, 'utf8');
  const m = html.match(/\/\*SEMAFORO-INI\*\/([\s\S]*?)\/\*SEMAFORO-FIM\*\//);
  if (!m) throw new Error('Marcadores SEMAFORO-INI/FIM não encontrados em ' + arquivo);
  const { REGRAS } = new Function(m[1] + ';return {REGRAS}')();
  if (!REGRAS || typeof REGRAS !== 'object') throw new Error('REGRAS não encontrado no bloco do semáforo');
  return REGRAS;
}
