# Fonte única das regras (dia e hora)

**Problema:** os limites estão em dois lugares. `REGRAS` fica no `index.html` (hora) e os números ficam escritos direto no `avaliar-dia.mjs` (dia). Quem muda um lado pode esquecer o outro.

**Solução (princípio: fonte única de regra):** `REGRAS` no `index.html` passa a ser o único lugar com números. O `avaliar-dia.mjs` lê esses valores de lá. Os testes e o `atualizar-cache.mjs` já leem o `index.html` desse jeito.

**Regra desta etapa:** comportamento idêntico. Os 123 testes atuais não podem mudar nem falhar.

## O que eu confirmei e o que não

- ✅ Li o `REGRAS`, o `kayakV`, o `surfV`, o `limitaHora` e o `avaliar-dia.mjs` que você colou hoje.
- ❓ Não vi o `gerar-dados.mjs` atual nem o `avaliar-dia.test.mjs`. Por isso há um conferir no Passo 1.
- 🔎 O dia é de propósito um pouco mais cuidadoso que a hora em alguns pontos. A tabela abaixo mostra quais. Eu **mantenho** esses valores e só dou nome a eles com o prefixo `dia`.

| Regra | Hora (`REGRAS`) | Dia (hoje, fixo no código) | Nome novo |
|---|---|---|---|
| Rajada amarela (caiaque) | não tem | acima de 15 nós | `diaRajadaAmarela` |
| Onda amarela (caiaque) | acima de 0,8 m | a partir de 0,8 m | `diaOndaAmarela` |
| Mar curto + vento (caiaque) | vento acima de 10 nós | vento a partir de 8 nós | `diaPeriodoVento` |
| Chuva amarela / vermelha (dia) | usa mm/h | 2 mm / 10 mm no dia | `diaChuvaAmarelo` / `diaChuvaVermelho` |
| Pouca onda (surfe) | abaixo de 0,3 m | abaixo de 0,4 m | `diaSurfOndaPouca` |
| Vento sul (só aviso) | 112° a 248° | 101° a 259° | `diaSulDe` / `diaSulAte` |
| Modelos divergem | não tem | onda 0,3 m / vento 4 nós | `divergeOnda` / `divergeVento` |

Os demais limites do dia reaproveitam os nomes que já existem: `ventoAmarelo`, `ventoVermelho`, `rajadaVermelho`, `ondaMax`, `periodoCurto`, `probChuva`, `surfOndaGrande` e `surfOndaLimite`.

---

## Passo 0: preparar (3 comandos)

No Terminal, na pasta `climabaixada`:

1. `git pull` (o `dados.json` muda sozinho pelo GitHub).
2. `node --test` e confira no fim: **`pass 123`, `fail 0`**.
3. `cp index.html index-backup.html`

**Se não der 123 aprovados:** pare e me mande o resultado.
**Como desfazer qualquer passo antes do commit:** `git restore index.html avaliar-dia.mjs` e apague os arquivos novos.

## Passo 1: conferir o gerar-dados.mjs (só leitura)

No Terminal:

`grep -n "avaliar-dia" gerar-dados.mjs`

**Esperado:** 1 linha, parecida com `import { avaliarDia } from './avaliar-dia.mjs';`.
Se aparecer outro número ou outro nome, **pare** e me mande a saída.

## Passo 2: dar nome aos números no index.html (não muda comportamento)

1. Abra o `index.html` no VS Code.
2. Command+F e procure: `terralDe:292,terralAte:68,`
3. **Deve aparecer 1 resultado.** Se der outro número, pare e me avise.
4. Selecione esse texto encontrado e substitua pelo bloco abaixo. Não apague nenhuma outra linha.

```
terralDe:292,terralAte:68,
  /* regras do DIA: o avaliar-dia.mjs lê daqui (nós, m, s, mm no dia, graus) */
  diaRajadaAmarela:15,diaOndaAmarela:0.8,diaPeriodoVento:8,
  diaChuvaAmarelo:2,diaChuvaVermelho:10,diaSurfOndaPouca:0.4,
  diaSulDe:100,diaSulAte:260,divergeOnda:0.3,divergeVento:4,
```

5. Command+S.
6. No Terminal: `node --test`

**Deu certo:** `pass 123`, `fail 0` (nada usa as chaves novas ainda).
**Deu errado:** erro `SyntaxError` ou vários testes falhando. Rode `cp index-backup.html index.html` e me avise.

## Passo 3: criar o leitor das regras

1. No VS Code: File > New File. Salve como `carregar-regras.mjs` na pasta `climabaixada`.
2. Cole **todo** este conteúdo e dê Command+S:

```javascript
/* Lê REGRAS do index.html (bloco SEMAFORO-INI/FIM). Fonte única: o app, o dia e os testes usam os mesmos números.
   Se não achar o bloco ou faltar um número, FALHA. Nunca segue com regra velha ou inventada. */
import { readFileSync } from 'node:fs';

const CHAVES = [
  'ventoAmarelo', 'ventoVermelho', 'rajadaVermelho', 'ondaMax', 'periodoCurto', 'probChuva',
  'surfOndaGrande', 'surfOndaLimite',
  'diaRajadaAmarela', 'diaOndaAmarela', 'diaPeriodoVento', 'diaChuvaAmarelo', 'diaChuvaVermelho',
  'diaSurfOndaPouca', 'diaSulDe', 'diaSulAte', 'divergeOnda', 'divergeVento'
];

export function regrasDoTexto(html) {
  const m = html.match(/\/\*SEMAFORO-INI\*\/([\s\S]*?)\/\*SEMAFORO-FIM\*\//);
  if (!m) throw new Error('Marcadores SEMAFORO-INI/FIM não encontrados no index.html');
  const R = new Function(m[1] + ';return REGRAS;')();
  const falta = CHAVES.filter(k => typeof R[k] !== 'number' || !isFinite(R[k]));
  if (falta.length) throw new Error('REGRAS sem número válido: ' + falta.join(', '));
  return R;
}

export function lerRegras(arq = process.env.HTML || new URL('./index.html', import.meta.url)) {
  return regrasDoTexto(readFileSync(arq, 'utf8'));
}
```

3. No Terminal, confira a leitura:

`node -e "import('./carregar-regras.mjs').then(m=>console.log(m.lerRegras().diaChuvaVermelho))"`

**Deu certo:** imprime `10`.
**Deu errado:** aparece `Error:`. Me mande a mensagem.

## Passo 4: trocar o avaliar-dia.mjs inteiro

Aqui o arquivo é **substituído inteiro** (não é uma troca de trecho).

1. Abra o `avaliar-dia.mjs`, Command+A (seleciona tudo) e cole o conteúdo abaixo.
2. Command+S.

```javascript
/* Regra do dia (caiaque e surfe iniciante). Função pura: sem rede. Os números vêm de REGRAS no index.html (carregar-regras.mjs).
   Mudou uma regra? Mude em REGRAS (index.html), atualize os testes e registre no CHANGELOG.md.
   Níveis: 0 verde, 1 amarelo, 2 vermelho. Vento e rajada em nós, onda em m, período em s, chuva em mm no dia.
   `vermelhos` lista, por atividade, o que causou o 🔴 (valor e limite). Sai das MESMAS condições que definem a cor. */
import { lerRegras } from './carregar-regras.mjs';

export function criarAvaliarDia(R) {
  const fmt = n => String(Math.round(n * 100) / 100).replace('.', ',');
  const um = n => n.toFixed(1).replace('.', ',');

  return function avaliarDia({ vento, raj, precip, prob, trov, onda, per, ondaMin, ventoMin, dir }) {
    const sul = dir != null && dir > R.diaSulDe && dir < R.diaSulAte;
    const motivos = [];
    const vermelhos = { k: [], s: [] };

    // ----- Caiaque
    let k = 0;
    if (vento != null) {
      if (vento >= R.ventoVermelho || (raj != null && raj > R.rajadaVermelho)) {
        k = 2; motivos.push('vento/rajadas acima do limite do caiaque');
        if (vento >= R.ventoVermelho) vermelhos.k.push('vento de ' + fmt(vento) + ' nós (limite: ' + fmt(R.ventoVermelho) + ')');
        if (raj != null && raj > R.rajadaVermelho) vermelhos.k.push('rajadas de ' + fmt(raj) + ' nós (limite: ' + fmt(R.rajadaVermelho) + ')');
      }
      else if (vento > R.ventoAmarelo || (raj != null && raj > R.diaRajadaAmarela)) { k = Math.max(k, 1); motivos.push('vento moderado ou rajadas'); }
    }
    if (onda != null) {
      if (onda > R.ondaMax) { k = 2; motivos.push('ondas acima de ' + um(R.ondaMax) + ' m'); vermelhos.k.push('ondas de ' + fmt(onda) + ' m (limite: ' + fmt(R.ondaMax) + ' m)'); }
      else if (onda >= R.diaOndaAmarela) { k = Math.max(k, 1); motivos.push('ondas de até ' + um(onda) + ' m, perto do limite de ' + um(R.ondaMax) + ' m'); }
    }
    if (per != null && per < R.periodoCurto && vento >= R.diaPeriodoVento) { k = Math.max(k, 1); motivos.push('mar curto e batido'); }
    if (trov || (precip != null && precip >= R.diaChuvaVermelho)) {
      k = 2;
      if (trov) motivos.push('risco de trovoadas');
      if (precip != null && precip >= R.diaChuvaVermelho) motivos.push('chuva forte');
      if (trov) vermelhos.k.push('trovoada prevista');
      if (precip != null && precip >= R.diaChuvaVermelho) vermelhos.k.push('chuva de ' + fmt(precip) + ' mm no dia (limite: ' + fmt(R.diaChuvaVermelho) + ' mm)');
    }
    else if ((precip != null && precip >= R.diaChuvaAmarelo) || (prob != null && prob >= R.probChuva)) { k = Math.max(k, 1); motivos.push('pancadas de chuva'); }

    // ----- Surfe iniciante
    let s = 0;
    if (onda != null && onda < R.diaSurfOndaPouca) { s = 1; }
    if (onda != null && onda > R.surfOndaLimite) s = Math.max(s, 1);
    if (onda != null && onda > R.surfOndaGrande) { s = 2; vermelhos.s.push('ondas de ' + fmt(onda) + ' m (limite: ' + fmt(R.surfOndaGrande) + ' m)'); }
    if (vento != null && vento >= R.ventoVermelho) { s = 2; vermelhos.s.push('vento de ' + fmt(vento) + ' nós (limite: ' + fmt(R.ventoVermelho) + ')'); }
    else if (vento != null && vento > R.ventoAmarelo) s = Math.max(s, 1);
    if (trov || (precip != null && precip >= R.diaChuvaVermelho)) {
      s = 2;
      if (trov) vermelhos.s.push('trovoada prevista');
      if (precip != null && precip >= R.diaChuvaVermelho) vermelhos.s.push('chuva de ' + fmt(precip) + ' mm no dia (limite: ' + fmt(R.diaChuvaVermelho) + ' mm)');
    }
    else if ((precip != null && precip >= R.diaChuvaAmarelo) || (prob != null && prob >= R.probChuva)) s = Math.max(s, 1);

    const diverge = (onda != null && ondaMin != null && onda - ondaMin > R.divergeOnda) || (vento != null && ventoMin != null && vento - ventoMin > R.divergeVento);
    return { k, s, motivos, vermelhos, sul, diverge };
  };
}

export const avaliarDia = criarAvaliarDia(lerRegras());
```

3. No Terminal: `node --test`

**Deu certo:** `pass 123`, `fail 0`. Prova de que os números e os textos ficaram idênticos.
**Deu errado:** qualquer teste vermelho do `avaliar-dia.test.mjs`. Rode `git restore avaliar-dia.mjs` e me mande o nome do teste.

## Passo 5: o teste que prova a fonte única

1. File > New File. Salve como `regras-fonte.test.mjs` na pasta `climabaixada`.
2. Cole, Command+S:

```javascript
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { regrasDoTexto, lerRegras } from './carregar-regras.mjs';
import { criarAvaliarDia, avaliarDia } from './avaliar-dia.mjs';

const html = readFileSync(process.env.HTML || new URL('./index.html', import.meta.url), 'utf8');
const base = { vento: 6, raj: 9, precip: 0, prob: 10, trov: false, onda: 0.5, per: 8, ondaMin: 0.5, ventoMin: 6, dir: 0 };

test('regras do dia vêm do index.html e são imutáveis', () => {
  const R = lerRegras();
  assert.ok(Object.isFrozen(R));
  assert.equal(R.ventoVermelho, 15);
  assert.equal(R.diaChuvaVermelho, 10);
});

test('mudar a regra no index.html muda o veredito do dia (fonte única)', () => {
  const alt = html.replace('diaChuvaVermelho:10', 'diaChuvaVermelho:5');
  assert.notEqual(alt, html);
  assert.equal(avaliarDia({ ...base, precip: 6 }).k, 1);
  assert.equal(criarAvaliarDia(regrasDoTexto(alt))({ ...base, precip: 6 }).k, 2);
});

test('index.html sem marcadores ou com regra faltando = erro (nunca segue com regra velha)', () => {
  assert.throws(() => regrasDoTexto('<html></html>'), /SEMAFORO/);
  assert.throws(() => regrasDoTexto(html.replace('diaChuvaVermelho:10,', '')), /diaChuvaVermelho/);
});
```

3. No Terminal: `node --test`

**Deu certo:** `pass 126`, `fail 0`.
**Deu errado:** me mande o nome do teste que falhou.

## Passo 6: CHANGELOG, commit e prova na Action

1. Abra o `CHANGELOG.md`, coloque o cursor no topo (depois do título, se houver) e cole:

```
## 2026-11-29 · Fonte única das regras (dia e hora)

**Motivo:** os limites do dia estavam escritos à mão em `avaliar-dia.mjs`, separados do `REGRAS` do `index.html`. Mudar um lado e esquecer o outro era possível.

**Mudanças:**
- `REGRAS` (index.html) ganhou as chaves `dia*` e `diverge*`, com os mesmos valores que o dia já usava.
- Novo `carregar-regras.mjs`: lê `REGRAS` do `index.html` e falha se faltar bloco ou número.
- `avaliar-dia.mjs` agora usa `REGRAS`. Mesmo comportamento e mesmos textos.

**Sem mudança de regra de segurança:** os 123 testes anteriores passaram sem alteração.
**Testes novos:** 3 em `regras-fonte.test.mjs` (leitura, mudança no index muda o dia, falha quando falta regra). Total: 126.

**Como desfazer:** `git revert` do commit desta entrada.
```

2. No Terminal:

`git add index.html avaliar-dia.mjs carregar-regras.mjs regras-fonte.test.mjs CHANGELOG.md`
`git commit -m "refactor: regras do dia saem do REGRAS do index.html (fonte única)"`
`git pull --rebase`
`git push`

3. No GitHub: aba **Actions**, workflow **Atualizar dados.json**, botão **Run workflow**.

**Deu certo:** o job termina **verde**. O passo "Gerar dados.json" mostra `Gravado dados.json` (ele agora precisa achar o `index.html` na Action).
**Deu errado:** job vermelho com `Marcadores SEMAFORO` ou `REGRAS sem número válido`. O erro é claro e o `dados.json` anterior fica mantido. Me mande o texto do erro. Para desfazer: `git revert HEAD` e `git push`.

---

## Depois disto

Fica pendente decidir se o dia deve continuar um pouco mais cuidadoso que a hora (tabela acima). Se um dia quisermos igualar, é **mudança de regra**: muda o número no `REGRAS`, entra um teste que falha antes e passa depois, e entra no CHANGELOG. Não faça isso nesta etapa.