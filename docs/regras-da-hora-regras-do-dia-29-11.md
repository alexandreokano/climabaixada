# Regras da hora (index.html) × regras do dia (avaliar-dia.mjs)

Fonte: os trechos `REGRAS`, `kayakV`, `surfV` e `avaliarDia` que você colou hoje. Nada foi editado.

## A. O dia é MAIS OTIMISTA que a hora (precisa de decisão)

| # | Caso | Hora (index.html) | Dia (avaliar-dia.mjs) | Risco |
|---|------|-------------------|------------------------|-------|
| 1 | **Efeito canal**: vento de S/SE/SO acima de 12 nós, caiaque | 🔴 (sem tábua de maré, trata como vazante) | Só escreve um aviso no texto; a cor não muda. Com vento de 13 nós o dia fica 🟡 | **Alto**: manchete 🟡 e todas as horas 🔴 |
| 2 | **Surfe, período da onda abaixo de 6 s** | 🟡 | Ignora o período; o dia pode ficar 🟢 | Médio |
| 3 | **Caiaque, chuva de 1 a 1,9 mm numa hora** | 🟡 (limite de 1 mm/h) | Só avalia o total do dia (limite de 2 mm) e a chance de 60% | Baixo |

## B. O dia é MAIS CONSERVADOR que a hora (aceitável, só documentar)

| Caso | Hora | Dia |
|------|------|-----|
| Rajada acima de 15 nós, caiaque | sem faixa amarela | 🟡 |
| Onda de exatamente 0,8 m, caiaque | 🟢 (usa `>0,8`) | 🟡 (usa `>=0,8`) |
| Período curto (menos de 6 s) com vento | só acima de 10 nós | a partir de 8 nós |
| Surfe, onda abaixo de 0,3 m | 🟡 | 🟡 já abaixo de 0,4 m |
| Surfe, vento de 15 nós ou mais | 🔴 só se não for terral | 🔴 sempre (a direção do dia é uma média) |
| Chuva de 10 mm ou mais no dia | sem 🔴 por chuva acumulada | 🔴 |

## C. Pontos menores

- `gerar-dados.mjs` usa `sul && vento >= 12` para o aviso. O `REGRAS` do index usa `> 12`. Hoje o aviso aparece com 12,0 cravado e a regra da hora não dispara. É mais conservador, mas é uma divergência.
- O dia só olha as horas 06h–17h. O semáforo da hora olha as 24 h. Trovoada de madrugada ou à noite não entra no veredito do dia.
- A hora usa 1 modelo (ao vivo ou cache). O dia usa ECMWF + GFS e vale o pior caso. Isso é intencional.

## D. Ordem sugerida (um assunto por vez, cada um com teste novo e entrada no CHANGELOG)

1. **Caso 1 (efeito canal).** Em `avaliarDia`, vento de sul acima de 12 nós passa o caiaque para 🔴, como a regra da hora. Fica registrado que sem tábua de maré tratamos como vazante.
2. **Caso 2 (surfe, período).** Período abaixo de 6 s passa o surfe para 🟡.
3. **Caso 3 (chuva por hora).** Só depois dos outros. Precisa de uma decisão sua, porque o dia hoje não enxerga a hora mais chuvosa.
4. **Fonte única.** Só depois dos 3 casos fechados vale criar o `regras.mjs` compartilhado. O `index.html` hoje é um arquivo único, sem `import`.

## E. Verificação dos nomes dos testes (Passo 0, só leitura)

No Terminal, dentro da pasta do projeto:

1. `ls *.test.mjs *.teste.mjs`
2. `grep -n '"test"' package.json`

Me mande as duas saídas.