# Registro: Fonte única das regras (dia e hora)

**Data:** 01/12/2026, 04h53 · **Responsável:** Alexandre
**Situação:** ✅ **concluída e publicada.**
**Substitui** o plano "Fonte única das regras (dia e hora): versão 2" (29/11). Aquele documento era um plano. Este registra o que foi feito. Guarde o antigo como histórico e não o use mais como roteiro.
**Legenda:** ✅ confirmado · 🔎 inferência · ❓ não verificado

---

## 1. Resultado em uma frase

O `avaliar-dia.mjs` não tem mais limites escritos à mão. Ele lê os números de `REGRAS` no `index.html`, a mesma fonte da regra por hora. **Nenhum limite mudou.** Esta etapa foi só um refactor.

## 2. O que foi confirmado

| Item | Resultado |
|---|---|
| Testes antes da troca | ✅ **151 aprovados, 0 falhas** |
| Equivalência antes × depois | ✅ Foi feita com uma cópia temporária do arquivo antigo. Passou em cerca de **400 mil combinações**, incluindo `canal`, `vermelhos`, textos e níveis de caiaque e surfe |
| Valores das chaves no `REGRAS` | ✅ As 19 chaves que o dia usa foram conferidas, inclusive `surfVentoOnshoreVermelho = 15` e as novas `dia*` e `diverge*` |
| Limites soltos no `avaliar-dia.mjs` | ✅ `grep -nE "(>=?\|<) ?[0-9"` não achou nenhum limite numérico |
| Estrutura do `avaliar-dia.mjs` | ✅ Exporta `criarAvaliarDia(R)` e `avaliarDia`. Lê as regras por `carregarRegras` |
| Efeito canal | ✅ Preservados: parâmetro `canal`, 🔴 do caiaque, `motivos`, `vermelhos` e surfe intacto |
| Teste novo | ✅ `regras-fonte-unica.test.mjs`, **3 testes** |
| Total de testes | ✅ **154 aprovados, 0 falhas.** Chegou a 156 enquanto os dois arquivos temporários de equivalência existiam. Depois de apagá-los, voltou a 154 |
| Commit do código | ✅ `7a6df28` (01/12/2026): `refactor: avaliar-dia.mjs lê os limites de REGRAS (fonte única)`. Push com sucesso |
| CHANGELOG | ✅ Entrada publicada no commit `6a1fd73`. A data foi corrigida de 29/11 para **01/12** no commit `a3fd7c9` (`grep` deu 1, `git diff --stat` mostrou 1 linha alterada, push `6a1fd73..a3fd7c9`) |
| Action "Atualizar dados.json" | ✅ Rodou. `OK` nos 4 modelos (`ecmwf_ifs025`, `gfs_seamless`, `meteofrance_wave`, `ncep_gfswave025`). Terminou com `Gravado dados.json: 5 dias. CETESB mantida do boletim 2026-11-26.` |

## 3. O que não foi confirmado

| Item | Situação |
|---|---|
| A execução da Action usou o commit `7a6df28` ou um posterior? | ❓ Você não informou o commit que aparece no topo da execução. Para confirmar, abra a execução e leia o hash ao lado do título |
| `diff` do `dados.json` antes e depois (Passo 6 do plano) | ❓ Não há registro de que foi feito. A equivalência foi provada pelas 400 mil combinações, que é uma prova mais forte para a regra, mas não substitui o `diff` do arquivo gerado |
| Conteúdo dos 3 testes de `regras-fonte-unica.test.mjs` | ❓ Este registro descreve o objetivo deles: mudar a regra altera o veredito do dia, e regra ausente ou inválida dá erro. Confira com `grep -n "^test(" regras-fonte-unica.test.mjs` se quiser o texto exato |
| `index.html` (chaves `dia*`) e `carregar-regras.mjs` no mesmo commit | ❓ O título do `7a6df28` cita só o `avaliar-dia.mjs`. As chaves estão no `REGRAS` (conferidas), mas não sei em qual commit entraram |
| Estado final do Git | ❓ Falta rodar `git status -sb` depois do último push. Esperado: só `## main...origin/main` |

## 4. Regras vigentes do dia (nomes e valores)

Os valores não mudaram. Só ganharam nome.

| Regra | Hora (`REGRAS`) | Dia | Nome |
|---|---|---|---|
| Rajada amarela (caiaque) | não tem | acima de 15 nós | `diaRajadaAmarela` |
| Onda amarela (caiaque) | acima de 0,8 m | a partir de 0,8 m | `diaOndaAmarela` |
| Mar curto + vento (caiaque) | vento acima de 10 nós | vento a partir de 8 nós | `diaPeriodoVento` |
| Chuva amarela / vermelha | usa mm/h | 2 mm / 10 mm no dia | `diaChuvaAmarelo` / `diaChuvaVermelho` |
| Pouca onda (surfe) | abaixo de 0,3 m | abaixo de 0,4 m | `diaSurfOndaPouca` |
| Vento sul (só aviso) | 112° a 248° | acima de 100° e abaixo de 260° | `diaSulDe` / `diaSulAte` |
| Modelos divergem | não tem | onda 0,3 m / vento 4 nós | `divergeOnda` / `divergeVento` |

O dia reaproveita estes nomes que já existiam: `ventoAmarelo`, `ventoVermelho`, `rajadaVermelho`, `ondaMax`, `periodoCurto`, `probChuva`, `surfOndaGrande` e `surfOndaLimite`.

## 5. Como desfazer

`git revert 7a6df28` e depois `git push`. A entrada do CHANGELOG (`6a1fd73` e `a3fd7c9`) é só documentação. Se reverter o código, ajuste ou remova a entrada num commit separado.

## 6. Pendências (fora desta etapa)

1. **`efeito-canal.mjs`**: 🔎 ainda repete 12 nós e 112° a 248°, que já existem em `REGRAS` (`canalVento`, `canalDirMin`, `canalDirMax`). É o próximo candidato. ❓ Eu ainda não vi o arquivo. Rode `cat efeito-canal.mjs` e cole a saída antes de qualquer proposta. Método: teste de equivalência primeiro, depois a troca, depois o teste novo e o CHANGELOG.
2. **Prova de regressão do guarda `regras-fonte.test.mjs`**: ❓ copiar o `index.html` com um limite do dia mais otimista e ver o teste falhar. Nunca foi feita.
3. **Nomes antigos nos 4 testes "DIVERGÊNCIA"**: 🔎 só o nome descreve o problema antigo, e eles já verificam igualdade. Renomear num commit separado.
4. **O dia ser mais cuidadoso que a hora (seção 4)**: igualar é **mudança de regra**. Exige mudar o número em `REGRAS`, um teste que falha antes e passa depois, e entrada no CHANGELOG. Não fazer sem decisão sua.
5. **Registrar a contagem de testes** a cada commit. Sequência conhecida: 79 (26/11) → 84 → 120 (28/11) → 151 (29/11) → **154 (01/12)**.

## 7. Conferências rápidas (só leitura)

```bash
git status -sb
```

✅ Esperado: `## main...origin/main`. Se aparecer `[behind 1]`, é o robô do `dados.json`: rode `git pull --rebase`.

```bash
node --test
```

✅ Esperado: `pass 154`, `fail 0`.

> Previsão de modelo não é certeza e não substitui a Marinha, a Defesa Civil, os Bombeiros nem o julgamento de quem vai à água. ⚪ é "sem avaliação", nunca "seguro".