# Efeito canal na fonte única + jogo de 02/12: Passo 0

**Data:** 01/12/2026, ~05h · **Responsável:** Alexandre
**Legenda:** ✅ confirmado · 🔎 inferência · ❓ não verificado

## 1. O que já está confirmado

| Item | Estado |
|---|---|
| Action de 01/12 | ✅ Usou o commit `7a6df28` |
| Git | ✅ `## main...origin/main` (limpo e sincronizado) |
| `efeito-canal.mjs` | ✅ Li o arquivo real (colado por você hoje) |
| Limites dele | ✅ `LIM_VENTO_KT = 12` (vento **acima de** 12), `DIR_MIN = 112`, `DIR_MAX = 248` (inclusivos) |
| Limites no `REGRAS` | ✅ `canalVento:12`, `canalDirMin:112`, `canalDirMax:248`. Os números são **idênticos** |
| Fora do `REGRAS` | ✅ `HORA_INI = 5` e `HORA_FIM = 17` só existem em `efeito-canal.mjs`. **Não mexer agora** (não são regra do semáforo por hora) |

## 2. Prioridade (sugestão do Capitão)

1. **Jogo de 02/12 (Botafogo) é amanhã.** É dado, não regra de segurança. Resolva primeiro.
2. **Efeito canal na fonte única.** Refactor sem mudar comportamento.
3. **E-mail para a DHN.** Posso redigir quando você pedir.
4. **Itens ❓ da Etapa 3 e da seção 5A:** como você não lembra, **não vamos presumir**. Conferimos no arquivo real depois (comandos abaixo).

## 3. Passo 0: só leitura (nada é alterado)

No Terminal, na pasta `climabaixada`, **um comando por vez**, e cole a saída de cada um aqui.

**A. Quem usa o efeito canal**

```bash
grep -rn "efeito-canal\|LIM_VENTO_KT\|DIR_MIN\|DIR_MAX" --include=*.mjs --include=*.yml --include=*.html .
```

Cole tudo o que aparecer. Não sei o número esperado: preciso ver.

**B. O teste atual do efeito canal**

```bash
ls *efeito*
```

✅ Esperado: aparecer `efeito-canal.mjs` e `efeito-canal.test.mjs`.

```bash
cat efeito-canal.test.mjs
```

**C. O leitor de regras (preciso do arquivo real, não do que lembro)**

```bash
cat carregar-regras.mjs
```

**D. As chaves no index.html**

```bash
grep -n "canalVento\|canalDirMin\|canalDirMax" index.html
```

🔎 Devem aparecer a linha do `REGRAS` e a linha da regra por hora (`kayakV`). Cole o que vier.

**E. O jogo de amanhã**

```bash
cat jogos.json
```

```bash
grep -n "Belmiro\|local_confirmado\|ESTADIOS" index.html
```

Preciso ver como o app guarda o local do jogo antes de mexer. 🔎 O `jogos.json` que vi antes só tinha `date`, `time`, `opp` e `lbl`, e o app avisa "local ainda não confirmado" quando falta o local. ❓ Não sei o nome exato do campo: não vou inventar.

**F. Conferência final**

```bash
node --test
```

✅ Esperado: `pass 154`, `fail 0`.

## 4. O que eu devolvo depois do Passo 0

**Efeito canal** (um commit só, mesmo método do dia):

1. **Teste de equivalência temporário:** uma cópia do arquivo antigo comparada com o novo em milhares de combinações de vento, direção, maré e hora. Esse arquivo é apagado antes do commit.
2. `carregar-regras.mjs` passa a exigir as 3 chaves do canal.
3. `efeito-canal.mjs` ganha `criarEfeitoCanal(R)`. Os nomes `efeitoCanal`, `canalDoDia`, `horasVento` e `estadoPadrao` continuam exportados, então o `gerar-dados.mjs` não quebra.
4. Teste novo que **falha antes e passa depois**: mudar `canalVento` no `index.html` muda o resultado.
5. Entrada no `CHANGELOG.md`, sem mudança de limite.

**Critério de deu certo:** `node --test` sem falhas (154 + testes novos) e a equivalência sem nenhuma diferença.
**Como desfazer:** `git restore` antes do commit. Depois do commit, `git revert`.

**Jogo de 02/12:** eu devolvo a alteração mínima, com o local **Vila Belmiro**, depois de ver a saída do item E. Antes, vou conferir no arquivo se o campo existe.

## 5. Sobre a seção 5A (abas, ícones, "Ao vivo 12:20", vírgula decimal)

❓ Não há registro de que foi feito. Para não presumir, depois do efeito canal conferimos item por item no `index.html`, com Command+F e o número de resultados esperado.

> Previsão de modelo não é certeza e não substitui a Marinha, a Defesa Civil, os Bombeiros nem o julgamento de quem vai à água. ⚪ é "sem avaliação", nunca "seguro".