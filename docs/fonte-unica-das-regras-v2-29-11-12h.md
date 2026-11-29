# Fonte única das regras (dia e hora): versão 2

**Data:** 29/11/2026 · **Responsável:** Alexandre
**Substitui** o documento "Fonte única das regras: passo a passo (29/11)". Não use mais o antigo: ele trocava o `avaliar-dia.mjs` inteiro por uma versão **sem o efeito canal**.
**Legenda:** ✅ confirmado · 🔎 inferência · ❓ não verificado

---

## 0. O que mudou em relação ao documento antigo

| Ponto | Documento antigo | Agora |
|---|---|---|
| Total de testes | 123 | ✅ **151 aprovados, 0 falhas** (`node --test`, 29/11) |
| `carregar-regras.mjs` e `regras-fonte.test.mjs` | seriam criados | ✅ **já existem**, commit `67f2342`, publicados. O leitor tem a função `carregarRegras`, que o teste usa |
| `avaliar-dia.mjs` | substituir inteiro por uma versão sem `canal` | ❌ **proibido.** O arquivo real tem `canal` e `vermelhos`. O Passo 5 só começa depois de eu ler o arquivo real |
| Teste novo | colar dentro de `regras-fonte.test.mjs` | vai em **arquivo novo** (`regras-fonte-unica.test.mjs`), sem mexer no guarda que já passa |
| Total esperado no fim | 126 | **154** (151 + 3) |
| Prova de "mesmo comportamento" | só os testes | testes **e** `diff` do `dados.json` antes e depois |
| Prova na Action | "job verde" | job verde **não basta** (ver Passo 7) |

## 1. Problema e solução

**Problema:** os limites do dia estão escritos à mão no `avaliar-dia.mjs`. Os da hora estão em `REGRAS` no `index.html`. Quem muda um lado pode esquecer o outro.

**Solução (princípio: fonte única de regra):** `REGRAS` no `index.html` passa a ser o único lugar com números. O `avaliar-dia.mjs` lê esses valores de lá.

**Regra desta etapa:** comportamento idêntico. Os 151 testes atuais não podem mudar nem falhar. Os limites que o dia usa hoje **não mudam**: eles só ganham nome.

**O que não muda:**
- Os limites de hora que já existem em `REGRAS`: `ventoAmarelo`, `ventoVermelho`, `rajadaVermelho`, `ondaIniciante`, `ondaMax`, `periodoCurto`, `chuvaCaiaque`, `canalVento`, `canalDirMin`, `canalDirMax`, `surf*`, `terral*`, `trovoadaCodigo` e `probChuva`.
- A regra do efeito canal em `avaliar-dia.mjs` (parâmetro `canal`, caiaque 🔴, motivo e detalhe em `vermelhos.k`, surfe intacto).

## 2. Nomes novos (o dia é, de propósito, um pouco mais cuidadoso que a hora)

| Regra | Hora (`REGRAS`) | Dia (hoje, fixo no código) | Nome novo |
|---|---|---|---|
| Rajada amarela (caiaque) | não tem | acima de 15 nós | `diaRajadaAmarela` |
| Onda amarela (caiaque) | acima de 0,8 m | a partir de 0,8 m | `diaOndaAmarela` |
| Mar curto + vento (caiaque) | vento acima de 10 nós | vento a partir de 8 nós | `diaPeriodoVento` |
| Chuva amarela / vermelha (dia) | usa mm/h | 2 mm / 10 mm no dia | `diaChuvaAmarelo` / `diaChuvaVermelho` |
| Pouca onda (surfe) | abaixo de 0,3 m | abaixo de 0,4 m | `diaSurfOndaPouca` |
| Vento sul (só aviso) | 112° a 248° | 101° a 259° (`> 100` e `< 260`) | `diaSulDe` (100) / `diaSulAte` (260) |
| Modelos divergem | não tem | onda 0,3 m / vento 4 nós | `divergeOnda` / `divergeVento` |

Os demais limites do dia reaproveitam nomes que já existem: `ventoAmarelo` (10), `ventoVermelho` (15), `rajadaVermelho` (20), `ondaMax` (1,0), `periodoCurto` (6), `probChuva` (60), `surfOndaGrande` (1,5) e `surfOndaLimite` (1,0).

🔎 Esses valores batem com os testes do dia que passam hoje. Mesmo assim, o Passo 5 só vale depois de eu ver o arquivo real.

---

## Passo 0: preparar

No Terminal, na pasta `climabaixada`, um comando por vez:

1. `git pull` (o `dados.json` muda sozinho pelo GitHub).
2. `git status -sb` → deve mostrar só `## main...origin/main`, sem arquivos pendentes.
3. `node --test` → no fim: **`pass 151`, `fail 0`**.
4. `cp avaliar-dia.mjs /tmp/avaliar-dia-backup.mjs` (a cópia fica fora do repositório).
5. `OUT=antes.json node gerar-dados.mjs` → deve terminar com `Gravado antes.json: 5 dias.`

**Se o total não for 151, ou o `git status` mostrar pendências:** pare e me mande o resultado.
**Se o passo 5 falhar:** pode ser rede do Open-Meteo. Espere 2 minutos e repita. Se persistir, me avise.
**Como desfazer qualquer passo antes do commit:** `git restore index.html avaliar-dia.mjs carregar-regras.mjs` e apague `regras-fonte-unica.test.mjs`, `antes.json` e `depois.json`.

## Passo 1: conferir o gerar-dados.mjs (só leitura)

`grep -n "avaliar-dia" gerar-dados.mjs`

**Esperado:** 1 linha, parecida com `import { avaliarDia } from './avaliar-dia.mjs';`.
Se aparecer outro número ou outro nome, **pare** e me mande a saída.

## Passo 2: dar nome aos números no index.html (não muda comportamento)

1. Abra o `index.html` no VS Code.
2. **Command+F** e procure: `terralDe:292,terralAte:68,`
3. **Deve aparecer 1 resultado.** Se der outro número, pare e me avise.
4. Selecione **só esse texto** e substitua pelo bloco abaixo. Não apague nenhuma outra linha. As linhas de baixo (`trovoadaCodigo...`) ficam como estão.

```
terralDe:292,terralAte:68,
  /* regras do DIA: o avaliar-dia.mjs lê daqui (nós, m, s, mm no dia, graus) */
  diaRajadaAmarela:15,diaOndaAmarela:0.8,diaPeriodoVento:8,
  diaChuvaAmarelo:2,diaChuvaVermelho:10,diaSurfOndaPouca:0.4,
  diaSulDe:100,diaSulAte:260,divergeOnda:0.3,divergeVento:4,
```

5. **Command+S**.
6. No Terminal: `node --test`

**Deu certo:** `pass 151`, `fail 0` (nada usa as chaves novas ainda).
**Deu errado:** `SyntaxError` ou vários testes falhando. Rode `git restore index.html` e me avise.

## Passo 3: ampliar o leitor das regras (o arquivo já existe)

O `carregar-regras.mjs` atual tem a função `carregarRegras`, usada pelo guarda. O arquivo novo mantém esse nome (nada quebra) e acrescenta `regrasDoTexto`, `lerRegras` e a conferência das chaves.

1. Abra o `carregar-regras.mjs` no VS Code.
2. **Command+A** (seleciona tudo) e cole **todo** o bloco abaixo. É substituição do arquivo inteiro.
3. **Command+S**.

```javascript
/* Lê o REGRAS direto do index.html (fonte única). Não copia número nenhum.
   Extrai o bloco entre SEMAFORO-INI e SEMAFORO-FIM, o mesmo método do semaforo.test.mjs.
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
  const { REGRAS } = new Function(m[1] + ';return {REGRAS}')();
  if (!REGRAS || typeof REGRAS !== 'object') throw new Error('REGRAS não encontrado no bloco do semáforo');
  const falta = CHAVES.filter(k => typeof REGRAS[k] !== 'number' || !isFinite(REGRAS[k]));
  if (falta.length) throw new Error('REGRAS sem número válido: ' + falta.join(', '));
  return REGRAS;
}

export function lerRegras(arquivo = process.env.HTML || new URL('./index.html', import.meta.url)) {
  return regrasDoTexto(readFileSync(arquivo, 'utf8'));
}

/* nome antigo, usado por regras-fonte.test.mjs: não apagar */
export const carregarRegras = lerRegras;
```

4. Confira a leitura:

`node -e "import('./carregar-regras.mjs').then(m=>console.log(m.lerRegras().diaChuvaVermelho))"`

**Deu certo:** imprime `10`.
**Deu errado:** aparece `Error:`. Me mande a mensagem.

5. `node --test` → **`pass 151`, `fail 0`**. Se falhar, `git restore carregar-regras.mjs` e me mande o nome do teste.

## Passo 4: criar o teste novo (ele precisa FALHAR)

1. No VS Code: **File > New File**. Salve como `regras-fonte-unica.test.mjs` na pasta `climabaixada`.
2. Cole todo o bloco abaixo e **Command+S**:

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

3. `node --test regras-fonte-unica.test.mjs`

**Deu certo (é o esperado):** o arquivo **falha**, com erro de importação (`criarAvaliarDia`) ou no teste "mudar a regra". Isso prova que o teste enxerga o problema.
**Deu errado:** se **passar** tudo, pare e me avise.

## Passo 5: avaliar-dia.mjs lê o REGRAS (leitura primeiro, depois eu devolvo o arquivo)

❓ Não tenho o `avaliar-dia.mjs` real e atual. O que eu tinha é de antes do efeito canal. Por isso este passo tem duas partes.

### 5a. Só leitura

No Terminal, cole a saída destes dois comandos aqui:

```bash
cat avaliar-dia.mjs
```

```bash
cat efeito-canal.mjs
```

### 5b. O que eu devolvo (e o que eu vou conferir)

Eu devolvo o `avaliar-dia.mjs` **inteiro**, num bloco só, escrito em cima do seu arquivo real. Ele terá:

- `export function criarAvaliarDia(R)` e, no fim, `export const avaliarDia = criarAvaliarDia(lerRegras());`. Os testes que já importam `avaliarDia` continuam funcionando.
- Cada número solto trocado pela chave de `REGRAS`, conforme a tabela da seção 2.
- **Preservado sem alteração:** o parâmetro `canal`, a condição `canal === true`, o 🔴 do caiaque, os textos de `motivos` e de `vermelhos`, o surfe sem mudança com `canal` e a ordem dos motivos.
- Os **mesmos textos**. Mudar uma frase quebraria os testes de motivos.

Eu mostro o resultado em tabela ("antes → depois" de cada número), para você conferir.

### 5c. Conferir depois de colar

1. **Command+S**.
2. `grep -nE "[0-9]+\.[0-9]+" avaliar-dia.mjs`

**Esperado:** só linhas de formatação de texto, como `Math.round(n * 100) / 100` e `toFixed(1)`. Nenhum limite de regra.
Se sobrar um limite solto, me mande a linha.

## Passo 6: os testes precisam PASSAR e nada pode ter mudado

1. `node --test`

**Deu certo:** **`pass 154`, `fail 0`** (151 + 3 novos).
**Deu errado:** qualquer teste vermelho. Rode `cp /tmp/avaliar-dia-backup.mjs avaliar-dia.mjs`, mande o nome do teste e **não faça commit**.

2. `OUT=depois.json node gerar-dados.mjs` → termina com `Gravado depois.json: 5 dias.`
3. `diff antes.json depois.json`

**Deu certo:** o `diff` mostra **só `avaliado_em`**. As linhas `k`, `s`, `vermelhos`, `canal` e os textos dos 5 dias ficam idênticas.
🔎 Se aparecerem linhas de vento, onda ou chuva diferentes, a previsão do Open-Meteo pode ter atualizado entre as duas rodadas. Cole o `diff` e eu avalio. Se mudarem `k`, `s` ou `vermelhos` **sem** mudança de previsão, é erro meu: desfaça e me avise.

4. Limpeza: `rm antes.json depois.json`

## Passo 7: CHANGELOG, commit e prova na Action

1. Abra o `CHANGELOG.md`. Coloque o cursor no começo da primeira entrada `## 2026-11-29` (acima dela) e cole:

```
## 2026-11-29 · Fonte única das regras (dia e hora)

**Motivo:** os limites do dia estavam escritos à mão em `avaliar-dia.mjs`, separados do `REGRAS` do `index.html`. Mudar um lado e esquecer o outro era possível. O guarda `regras-fonte.test.mjs` (commit `67f2342`) já impede que o dia fique mais otimista que a hora. Esta entrada tira a duplicação.

**Mudanças:**
- `REGRAS` (index.html) ganhou as chaves `dia*` e `diverge*`, com os mesmos valores que o dia já usava. Nenhuma chave de hora foi alterada.
- `carregar-regras.mjs` agora valida as chaves e exporta `regrasDoTexto` e `lerRegras` (`carregarRegras` continua existindo). Falha se faltar bloco ou número.
- `avaliar-dia.mjs` lê `REGRAS`. Mesmo comportamento e mesmos textos. O efeito canal (`canal`) foi preservado.

**Sem mudança de regra de segurança:** os 151 testes anteriores passaram sem alteração. O `dados.json` gerado antes e depois só difere em `avaliado_em`.
**Testes novos:** 3 em `regras-fonte-unica.test.mjs` (leitura, mudança no index muda o dia, falha quando falta regra). Total: 154.

**Ainda não coberto:** `efeito-canal.mjs` mantém os seus próprios limites (12 nós, 112° a 248°) em vez de ler `REGRAS`.

**Como desfazer:** `git revert` do commit desta entrada.
```

2. **Command+S** e confira: `grep -c "Fonte única das regras (dia e hora)" CHANGELOG.md` deve dar `1`.
3. Commit e publicação:

```bash
git add index.html avaliar-dia.mjs carregar-regras.mjs regras-fonte-unica.test.mjs CHANGELOG.md
```

```bash
git commit -m "refactor: regras do dia saem do REGRAS do index.html (fonte única)"
```

```bash
git pull --rebase
```

```bash
git push
```

4. No GitHub: aba **Actions**, workflow **Atualizar dados.json**, botão **Run workflow**.

### Como saber se a Action realmente funcionou

⚠️ 🔎 O workflow tem `continue-on-error: true` no passo "Gerar dados.json" (versão `workflow-dados-v3`). ❓ Confirme no seu arquivo com `grep -n "continue-on-error" .github/workflows/dados.yml`. Se for assim, o job pode ficar **verde mesmo com o gerador quebrado**. Por isso:

1. Abra a execução e **expanda o passo "Gerar dados.json"**.
2. **Deu certo:** aparece `Gravado dados.json: 5 dias.` (ou o número de dias do dia).
3. **Deu errado:** o passo tem aviso laranja, ou aparece `Marcadores SEMAFORO` / `REGRAS sem número válido`. O `dados.json` anterior fica mantido. Me mande o texto. Para desfazer: `git revert HEAD` e `git push`.

## Pendências (fora desta etapa)

- 🔎 `efeito-canal.mjs` repete 12 nós e 112° a 248°, que já existem em `REGRAS` (`canalVento`, `canalDirMin`, `canalDirMax`). É o próximo candidato à fonte única, depois que eu ler o arquivo (Passo 5a).
- ❓ **Prova de regressão do guarda:** copiar o `index.html` com um limite do dia mais otimista e ver o `regras-fonte.test.mjs` falhar.
- 🔎 Os 4 testes "DIVERGÊNCIA" ainda têm nome do problema antigo, embora verifiquem igualdade. É só nome, fica para outro commit.
- Decidir se o dia deve continuar mais cuidadoso que a hora (seção 2). Igualar é **mudança de regra**: muda o número em `REGRAS`, entra um teste que falha antes e passa depois, e entra no CHANGELOG. Não faça isso agora.

> Previsão de modelo não é certeza e não substitui a Marinha, a Defesa Civil, os Bombeiros nem o julgamento de quem vai à água. ⚪ é "sem avaliação", nunca "seguro".