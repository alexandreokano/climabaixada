# Recapitulação consolidada: Clima Baixada

**Data:** 28/11/2026 (sábado), 18h10 · **Responsável:** Alexandre
**Substitui** a recapitulação de 26/11 (16h30), o "Próximos passos" de 27/11 (10h29), o handoff de 21/11 e o relatório de 21/11. Guarde os antigos como histórico e não os edite.
**Legenda:** ✅ confirmado · 🔎 inferência ou registrado antes, sem reverificação · ❓ não verificado

---

## 1. Como o novo chat deve agir

1. Peça os arquivos reais (`index.html` completo, `gerar-dados.mjs`, `semaforo.test.mjs`, workflows, `sw.js`) antes de editar. Nunca altere de memória.
2. Não invente dados de tempo, maré ou CETESB.
3. Alexandre é leigo e usa Mac: passo a passo numerado, com Command+F (e quantos resultados esperar), Command+S e Command+Shift+R.
4. Segurança primeiro: ⚪ é "sem avaliação", nunca "seguro".
5. Uma mudança por vez, com backup (`index-backup.html`), critério de "deu certo / deu errado" e teste quando mexer em regra.

---

## 2. Estado em 28/11

| Item | Estado |
|---|---|
| Testes (`node --test`) | ✅ **120 aprovados, 0 falhas** |
| `git status -sb` | ✅ `## main...origin/main`, sem alterações pendentes |
| Motivos do 🔴 com rótulo da atividade (`Caiaque:`, `Surfe:`, `Caiaque e surfe:`) | ✅ Feito e conferido nas capturas de tela |
| Entrada no CHANGELOG dessa mudança | ✅ Feita |
| `motivos-dia-backup.bak` | ✅ Removido e sincronizado |
| Prova de regressão dos rótulos (o teste falha sem a mudança?) | ❓ Não feita |
| **Passo 1:** cartão "Avaliação do Capitão da Baixada" no Resumão usar `nivelDoDia(d,'resumo')` | ❓ Não sei se foi feito |
| **Passo 4:** frase "risco de trovoadas ou chuva forte" (`gerar-dados.mjs`, ~linha 163) | ❓ Não sei se foi feita |

**Evolução da contagem de testes:** 79 (26/11) → 84 → 120 (28/11). 🔎 Os valores intermediários (99 e 105) foram citados em respostas anteriores e não foram reverificados. Daqui em diante, registrar a contagem real a cada commit.

---

## 3. Regras vigentes

**Caiaque (`REGRAS`)**
- 🟡 vento > 10 nós ou onda > 0,8 m.
- 🔴 vento ≥ 15 nós, rajada > 20 nós ou onda > 1,0 m.
- **Efeito canal:** 🔴 com aviso grave com vazante (maré parada, indefinida ou ausente contam como vazante), vento de 112° a 248° e acima de 12 nós.

**Surfe (iniciante)**
- 🔴 onda > 1,5 m, vento ≥ 18 nós, ou ≥ 15 nós onshore.
- 🟡 onda > 1,0 m ou < 0,3 m.

**Trovoada e chuva:** código ≥ 95 é 🔴. Chance de chuva ≥ 60% é 🟡.

**Cards de período:** chuva 🔴 a partir de 1 mm (ou chance ≥ 60% com ≥ 0,3 mm). 🟡 com chance ≥ 40% ou ≥ 0,3 mm. Chance ausente = ⚪. Rajada ≥ 45 km/h sobe para 🟡.

**Regras do dia (`avaliarDia`, `gerar-dados.mjs`)**
- 🔎 Foram alinhadas ao mais conservador de cada linha, com teste de consistência entre dia e hora. Registrado em 27/11, não reverificado nesta recapitulação.
- ❓ Ainda **existem em duas cópias** (`REGRAS` no `index.html` e `avaliarDia` no script). Falta a fonte única.

---

## 4. Decisões que valem (não desfazer sem aprovação)

| Decisão | Motivo |
|---|---|
| PWA agora; lojas e notificações (Capacitor) depois | Menor custo e manutenção |
| Publicar `index.html` e `dados.json` juntos quando ambos mudarem | Evita dado novo com tela antiga |
| `gerar-dados.mjs` recusa gravar dado incompleto e mantém o arquivo anterior | Segurança |
| Maré parada, indefinida ou ausente = vazante | Segurança |
| `limitaHora` e `limitaJanela`: nenhum derivado mais otimista que o veredito | Coerência |
| **Bola do dia nas abas agregadas (Resumão, Pesca, Navio, Praia) = pior nível entre caiaque e surfe** (`nivelDoDia`, opção A) | Substitui a regra antiga "usa só o caiaque" |
| Em Surf e Caiaque, a bola e os motivos são da própria atividade, sem rótulo | Clareza |
| Nas abas agregadas, os motivos do 🔴 levam o rótulo da atividade | Evita confundir surfe com caiaque |
| Cache do GitHub primeiro (máx. 3 h), depois Open-Meteo direto | Menos chamadas |
| `sw.js` busca na rede primeiro | Usuário vê a versão nova |
| Preferências só no aparelho; GoatCounter para medir uso | LGPD e métricas |
| Previsão de modelo não substitui Marinha, Defesa Civil, Bombeiros nem o bom senso | Segurança |

---

## 5. Entregáveis

### ✅ Concluído
- **Semáforo:** `kayakV`, `surfV`, trovoada, chance de chuva, dado incompleto nunca verde.
- **`nivelDoDia(d, sub)`** com teste (`nivel-dia.test.mjs`, 5 casos em 27/11).
- **Motivos do 🔴 por atividade** (28/11), com legenda da bola do dia.
- **Maré:** `mare-tendencia.mjs` com testes.
- **Janelas:** `limitaJanela` (22/11), `limitaHora` (26/11) e `hora-ligacao.test.mjs`.
- **Cards de período:** `periodoInfo` com `periodo.test.mjs` (13 casos).
- **Dados automáticos:** `gerar-dados.mjs` com 5 tentativas (`96aff79`), `atualizar-cetesb.mjs`, `atualizar-cptec.mjs`, `atualizar-cache.mjs` v2, `atualizar-noticias.mjs`.
- **Crons:** `dados.yml` (6 horários mais reserva), `noticias.yml` (minutos 7, 22, 37 e 52 UTC), `cache-clima` (`7 * * * *`) e CPTEC (`20 */3 * * *`).
- **Marés 2026 e 2027:** publicadas, até `2027-12-31`. Conferidas por você.
- **Interface:** rolagem, ícones das abas, Jogo do Santos, notícias com 4 fontes.
- **PWA:** manifest com ícones `?v=5`. `sw.js` `clima-v19` no repositório (26/11).

### ❓ Sem confirmação
- Passo 1 (cartão do Resumão) e Passo 4 (frase de trovoada). Ver seção 2.
- **Aviso de efeito canal na aba Surf:** é regra de caiaque. Antes de decidir se é bug, ver onde `x.k.warn` é exibido (Command+F `x.k.warn`, anotar o número de resultados).
- **`pstR` e `resumoDia`** só com horas futuras (passos de 25/11): sem confirmação de aplicação.
- **Conselho caiçara** (`momBox`, `chuvaCaicara`): há várias versões no canvas. Não se sabe qual está no arquivo real.
- **Rolagem do clique em Grêmio x Santos** até as notícias: proposta de 21/11, não sei se foi aplicada.
- **Botão do YouTube** (logo em fundo branco e frase abaixo): conferir HTML e CSS reais antes de mexer.
- **Service worker ativo no navegador** ser o `clima-v19` (DevTools, Application, Service Workers).
- **Aba Issues do Console** (subiu de 37 para 41 em 26/11; sem erro vermelho visto).
- **Arquivos Open-Meteo `23745_45950.json`:** dois anexos com o mesmo nome (um marinho, outro atmosférico). Confirmar se estão em pastas diferentes ou se um sobrescreveu o outro.
- **CPTEC, `ws` = 0,4 às 18h de 20/11:** conferir unidade e conversão (m/s para nós).

### ⏳ Pendente
- **Fonte única das regras** entre `gerar-dados.mjs` e `REGRAS` (B1: arquivo de regras lido pelo app e pelo script, com teste de igualdade).
- **Janelas passadas:** `autoDays` pode citar horas que já passaram hoje. Falta o marcador de "agora" e a "próxima janela".
- **Noite em cinza com 🌙** e cor reservada ao semáforo.
- **Veredito acima da dobra** (A1: "Meu horário" recolhível, abaixo do veredito).
- **Ler `boletim_cetesb` do JSON** em todos os textos fixos.
- **Dividir o `index.html`** em `index.html`, `style.css` e `app.js`.
- Painel de métricas, estrutura de "região", termos de uso e privacidade.
- **Acessibilidade fase 2:** `.strip` por teclado, `aria-live` e emojis soltos.
- **Melhorias de baixa prioridade no `validar-mares.mjs`:** rejeitar datas impossíveis e detectar chaves duplicadas com mais precisão. Preservar a regra de não corrigir à mão sequências oficiais da DHN.

---

## 6. Riscos e lacunas

1. **Regras duplicadas** em dois lugares: mesmo alinhadas hoje, podem voltar a divergir.
2. **Cards de período:** os testes cobrem a lógica (`periodoInfo`), não a renderização (`period()`). Prova de regressão nunca feita.
3. **Crons do GitHub atrasam ou pulam execuções** (24/11: 11 h 28 min sem rodar; 25/11: 10 h 35 min). A reserva das 08h47 não apareceu nas 10 execuções vistas.
4. **Open-Meteo gratuito** é só para uso não comercial. Resolver antes de monetizar ou captar.
5. **DHN:** as páginas de maré têm restrição de reprodução. ❓ Falta autorização. Posso redigir o e-mail.
6. **Rótulos A/B de 2027** vêm de PDF sem essa coluna. O validador confere estrutura, não correção.
7. **Canvas × site real:** a linha do `tailwind.js` e os fallbacks `canvas-asset:` não pertencem ao site. ❓ Conferir se saíram do arquivo no ar.
8. **Sem informação:** número de usuários, orçamento, prazo de captação, quem mantém o app na sua ausência, revisão jurídica.

---

## 7. Etapas

| Etapa | Assunto | Situação |
|---|---|---|
| 0 | Verificações | ✅ Fechada. Restam só conferências (seção 5, ❓) |
| 1 | Confirmar estado real | ✅ Feita |
| 2 | Fechar CHANGELOG | ✅ Fechada |
| 3 | Coerência de números e frases | 🟡 Quase: faltam o Passo 1 (❓), o Passo 4 (❓) e a fonte única |
| 4 | Janelas passadas e "agora" | ⏳ **Próxima**, depois de fechar a 3 |
| 5 | Noite em cinza | ⏳ |
| 6 | Marés no ar | 🟡 Publicadas; falta autorização da DHN |
| 7 | Layout do veredito (A1) | ⏳ |
| 8 | Automação: atrasos dos crons, ler `boletim_cetesb` | ⏳ |
| 9 | Dividir o código, "região" | ⏳ Depende de 3, 6 e 8 |
| 10 | Jurídico e comercial | ⏳ |
| 11 | Qualidade e acessibilidade | ⏳ |

---

## 8. Próximo passo sugerido

**Fechar os dois ❓ da Etapa 3 só com leitura**, sem alterar nada. Estes comandos descobrem o estado real:

1. Command+F no `index.html` por `function resumo()` (esperado: **1 resultado**). Mande a função inteira.
2. Command+F por `nivelDoDia(` (anote quantos resultados). Se o cartão do Resumão usa a função, ela aparece dentro de `resumo()`.
3. No Terminal: `grep -n "trovoadas ou chuva forte" gerar-dados.mjs`. Mande a saída.
4. No Terminal: `git log -1 --format='%h %ad %s' --date=short -- gerar-dados.mjs`. Se o commit for `96aff79` ou posterior, o arquivo do repositório é o certo.

Com isso eu digo, com ✅ ou ❌, o que falta do Passo 1 e do Passo 4.

> Previsão de modelo não é certeza e não substitui a Marinha, a Defesa Civil, os Bombeiros nem o julgamento de quem vai à água. ⚪ é "sem avaliação", nunca "seguro".