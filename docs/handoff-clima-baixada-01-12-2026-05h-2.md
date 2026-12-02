# Handoff: Clima Baixada

**Gerado em 01/12/2026 ~05h; atualizado às 09h24 (seção 5A e mudanças de interface da manhã)·
**Responsável:** Alexandre
**Substitui** o handoff de 21/11. Para detalhes de etapas, riscos e decisões, a recapitulação de 28/11 e o registro "Fonte única das regras" de 01/12 continuam valendo. Aqui está o estado atual e o que mudou desde 21/11.

**Legenda:** ✅ confirmado · 🔎 inferência · ❓ não verificado

## 1. Como o novo chat deve agir
1. Peça os arquivos reais (`index.html` **completo**, `dados.json`, `gerar-dados.mjs`, `avaliar-dia.mjs`, `efeito-canal.mjs`, os workflows e `sw.js`) antes de editar. Nunca altere de memória.
2. Não invente dados de tempo, maré ou CETESB.
3. Alexandre é leigo e usa Mac: passo a passo numerado, com Command+F (e quantos resultados esperar), Command+S e Command+Shift+R.
4. Segurança primeiro: ⚪ é "sem avaliação", nunca "seguro". Na dúvida, vale o mais conservador.
5. Um assunto por vez, com backup (`index-backup.html`), critério de "deu certo / deu errado" e como desfazer.
6. Mudança em regra de segurança exige teste que falha antes e passa depois, mais entrada no `CHANGELOG.md`.
7. **Documentos de 29/11 são só histórico. Não use como roteiro:**
   - "Fonte única das regras: passo a passo (29/11)": ❌ trocava o `avaliar-dia.mjs` inteiro por uma versão **sem o efeito canal** e contava 123 testes (esperava 126).
   - "Fonte única das regras (dia e hora): versão 2" (29/11, 12h): era o plano, com 151 testes e 154 esperados. Foi executado.
   - Vale o **registro de 01/12** ("Registro: Fonte única das regras (dia e hora)"), que descreve o que de fato foi feito e confirmado.
8. **Outros documentos antigos que viram histórico (não são roteiro):**
   - "Próximos passos" de 27/11, 10h29: os Passos 2 e 3 (extrair `avaliarDia` e alinhar limites) já foram feitos em 27/11. O Passo 1 (cartão do Resumão) e o Passo 4 (frase de trovoada) seguem ❓ (item 5.5).
   - Análises de 22/11 (painéis e prints do celular) e o roteiro da "versão 2" de 21/11: o que ainda vale está na **seção 5A**. O resto foi resolvido ou superado (ex.: "tábua acaba em 16/11 ou 30/11" não vale mais, o `mares.json` vai até 31/12/2027).

## 2. Situação em 01/12
| Item | Estado |
| --- | --- |
| Motivo da hora no campo de informação (infoHTML, linha do const mot=) | ✅ Aparece em 🟡 e 🔴 na aba Surf (prints: 15h "trovoada prevista, chance de chuva 86%"; 11h "ondas 1.1 m: no limite"; 12h "ondas 1.0 m: no limite"). ❓ Caiaque não verificado: hoje não há hora 🟡 nessa aba (vai de verde direto para 🔴) |
| Commit "Mostra o motivo das horas 🟡 e 🔴 no campo da hora" | ❓ Não sei se foi feito e publicado. Conferir com git status -sb e git log -1 |
| Resumão: "remar" e "surfar" no lugar de "cair na água" (linhas 1153 e 1154) | ❓ O artefato foi entregue, mas não há confirmação de que foi aplicado. Conferir com grep -n "Melhor hora pra" index.html (esperado: 2 linhas) |

| Item | Estado |
|---|---|
| Testes (`node --test`) | ✅ **154 aprovados, 0 falhas** (01/12) |
| Fonte única das regras (dia lê `REGRAS` do `index.html`) | ✅ Concluída e publicada. Commit do código `7a6df28`. Nenhum limite mudou |
| CHANGELOG dessa mudança | ✅ Commits `6a1fd73` e `a3fd7c9` (data corrigida para 01/12). Push concluído |
| Equivalência antes × depois | ✅ Cerca de 400 mil combinações, sem diferença |
| Action "Atualizar dados.json" | ✅ Rodou: 4 modelos `OK` (`ecmwf_ifs025`, `gfs_seamless`, `meteofrance_wave`, `ncep_gfswave025`). Terminou com `Gravado dados.json: 5 dias. CETESB mantida do boletim 2026-11-26.` |
| A Action usou o commit `7a6df28` ou posterior? | ❓ Conferir o hash no topo da execução |
| `diff` do `dados.json` antes e depois da troca | ❓ Não há registro |
| `git status -sb` depois do último push | ❓ Esperado: `## main...origin/main` (se `[behind 1]`, é o robô: `git pull --rebase`) |
| Efeito canal no veredito do dia | ✅ Publicado em 29/11 (`gerar-dados.mjs` + `efeito-canal.mjs` + `mares.json`). Texto do aviso ajustado (`979c761`, teste `00e8569`) |
| Crons `dados.yml` | ✅ 21h23, 06h23, 09h23, 12h23, 15h23 e 18h23 (Brasília) + reserva 08h47 (`aad9c03`) |
| Crons `noticias.yml` | ✅ Minutos 7, 22, 37 e 52 (UTC) |
| Outros crons | ✅ cache-clima `7 * * * *` · CPTEC `20 */3 * * *` |
| `gerar-dados.mjs` com 5 tentativas | ✅ Publicado (`96aff79`) |
| Marés 2026 e 2027 | ✅ Publicadas até `2027-12-31`; conferidas por Alexandre (26/11) |
| `sw.js` | ✅ `clima-v19` no site (conferido em 26/11) |
| Nota do Resumão ("lám baixo") | ✅ Corrigida (26/11) |

**Evolução da contagem de testes:** 79 (26/11) → 84 → 120 (28/11) → 145 (29/11, após o canal) → 151 (29/11) → **154 (01/12)**. 🔎 Os valores intermediários não foram todos reverificados. Registrar a contagem real a cada commit.

## 3. O que mudou desde 21/11 (resumo)
- **Interface, 01/12:** o campo da hora mostra o motivo (v.r, a mesma lista do pop-up) quando o nível é 🟡 ou 🔴. Verde não mostra. Só exibição: não mexe em regra, então não exige teste novo nem CHANGELOG.
- **Janelas e horas:** `limitaJanela` (22/11) e `limitaHora` (26/11): nenhum derivado é mais otimista que o veredito. Cobertos por testes (`hora-ligacao.test.mjs`, com prova de regressão).
- **Cards de período:** `periodoInfo` com `PERIODO` congelado e `periodo.test.mjs` (25/11). ❓ Prova de regressão da renderização nunca feita.
- **Maré:** `mare-tendencia.mjs`. Maré parada, indefinida ou ausente conta como vazante (segurança).
- **Bola do dia:** `nivelDoDia(d, sub)`. Em Surf e Caiaque, a atividade; nas demais abas, o pior dos dois (🔴 vence ⚪).
- **Motivos do 🔴:** `motivosVermelhos` e legenda da bola, por atividade, com rótulo nas abas agregadas (28/11).
- **Regra do dia:** extraída para `avaliar-dia.mjs`, alinhada à da hora (27/11), com efeito canal (29/11) e agora lendo `REGRAS` (01/12).
- **Guarda:** `regras-fonte.test.mjs` impede o dia de ficar mais otimista que a hora.

## 4. Regras vigentes (`REGRAS` no `index.html`)
- **Caiaque:** 🟡 vento > 10 nós ou onda > 0,8 m. 🔴 vento ≥ 15 nós, rajada > 20 nós ou onda > 1,0 m.
- **Efeito canal:** 🔴 com aviso grave com vazante (maré parada, indefinida ou ausente contam como vazante), vento de 112° a 248° e acima de 12 nós.
- **Surfe (iniciante):** 🔴 onda > 1,5 m, vento ≥ 18 nós, ou ≥ 15 nós onshore. 🟡 onda > 1,0 m ou < 0,3 m.
- **Trovoada:** código ≥ 95 é 🔴. Chance de chuva ≥ 60% é 🟡.
- **Cards de período:** chuva 🔴 a partir de 1 mm (ou chance ≥ 60% com ≥ 0,3 mm). 🟡 com chance ≥ 40% ou ≥ 0,3 mm. Chance ausente = ⚪. Rajada ≥ 45 km/h sobe para 🟡.
- **Dia (chaves `dia*` e `diverge*`):** o dia é, de propósito, um pouco mais cuidadoso que a hora (rajada amarela > 15 nós, onda amarela ≥ 0,8 m, mar curto com vento ≥ 8 nós, chuva 2 mm / 10 mm, surfe com onda < 0,4 m, sul entre 100° e 260°). Igualar seria mudança de regra.

## 5. Pendências (por prioridade)
1. **Fechar a conferência de 01/12:** hash da execução da Action (❓), `git status -sb` (❓) e, se quiser, `diff` do `dados.json`.
2. **`efeito-canal.mjs` ainda tem limites próprios** (12 nós e 112° a 248°), embora existam `canalVento`, `canalDirMin` e `canalDirMax` em `REGRAS`. Próximo candidato à fonte única. Antes de qualquer proposta: `cat efeito-canal.mjs` e colar a saída. Método: teste de equivalência, troca, teste novo, CHANGELOG.
3. **Prova de regressão do guarda** `regras-fonte.test.mjs` (copiar o `index.html` com limite do dia mais otimista e ver o teste falhar). Nunca feita.
4. **Renomear os 4 testes "DIVERGÊNCIA"** (o nome descreve o problema antigo; hoje verificam igualdade). Commit separado.
5. **Itens da Etapa 3 sem confirmação (estado de 28/11):** cartão do Resumão usar `nivelDoDia(d,'resumo')` (❓) e a frase "risco de trovoadas ou chuva forte" no `gerar-dados.mjs`, ~linha 163 (❓). Conferir com `grep -n "trovoadas ou chuva forte" gerar-dados.mjs` e `Command+F` em `nivelDoDia(`.
6. **Etapa 4:** janelas passadas e "agora" (`autoDays` pode citar horas já passadas hoje; falta "próxima janela").
7. **`jogos.json`:** 🔎 tinha Grêmio (23/11, já passou) e Botafogo (02/12, amanhã). ❓ Confirmar se o mando e a lista estão atualizados.
8. **CETESB:** 🔎 a Action manteve o boletim de 26/11. Conferir o boletim vigente (semanal) e os textos fixos do HTML. Meta: ler `boletim_cetesb` do JSON em todos os textos.
9. **Demais pendências:** ver a seção 5A (interface e produto) e, ainda, acessibilidade fase 2 (`.strip` por teclado, `aria-live`, emojis soltos).
10. **Fechar a conferência do motivo no Caiaque.** Basta tocar numa barra 🟡 quando houver um dia assim (vento de 11 a 14 nós ou onda de 0,8 a 1,0 m) e mandar um print. 🔎 O código é o mesmo do Surf, então deve funcionar.
11. **Rótulo "hoje" em dia futuro:** o texto "Melhor hora pra remar/surfar hoje" aparece também em dias como Qua 02. Decidir se vira "neste dia" quando o dia não for hoje.
12. 🔎**Coerência hora × dia no Caiaque:** a hora pode ficar 🟡 com onda no limite de 1,0 m, enquanto o dia pode estar mais conservador. Não é contradição (o dia é mais cuidadoso de propósito), mas vale conferir com um caso real.

## 5A. Pendências de interface e produto (análises de 21 a 25/11, ainda abertas)

Origem: análise dos painéis e dos prints do celular (22/11) e roteiro da "versão 2" (21/11). Só entram itens que **não** foram resolvidos. Nada aqui foi reverificado no `index.html` atual: ❓ confirmar cada um com Command+F antes de mexer (regra anti-gambiarra 1).

### A. Texto e coerência (mexem em derivados: mesma função do veredito, teste e CHANGELOG)

| # | Pendência | Estado | Decisão já recomendada |
|---|---|---|---|
| 1 | Números e frases divergentes no mesmo dia (ondas, chuva em mm, rajada em nós × km/h) sem explicar a origem (ponto, modelos, janela de horas) | 🔎 a frase de onda do `gerar-dados.mjs` já cita o valor real (visto em 26/11), mas a origem dos números segue sem legenda | Linha de legenda em cada cartão |
| 2 | Decimais com ponto ("0.8 m") junto de vírgula ("1,5 mm") | ❓ | Padronizar vírgula (pt-BR) |
| 3 | Rótulos "(manual)" × "(automático)" e texto "faz 0 h" | ❓ | Revisar texto; o dia hoje vem do script |
| 4 | "Mar de boa" aparece antes de "🔴 Água imprópria" em "E a praia?" | ❓ | Informação mais restritiva no topo |
| 5 | Aviso genérico "Confirme a tábua de marés" repetido, embora o app já mostre a tábua | ❓ | Remover ou trocar por dado real |
| 6 | Ícone do dia 🌧️ passa mais alarme que o texto ("só uns pingos") | ❓ | Ícone derivado da mesma regra de chuva do card |
| 7 | Verde à noite no semáforo pode ser lido como "pode ir" | ⏳ Etapa 5 | **D1:** cinza com 🌙 e legenda |
| 8 | Amarelo usado como destaque de texto e bordas de card sem legenda | ⏳ | Verde, amarelo e vermelho só para o semáforo, sempre com emoji e texto |
| 9 | Veredito abaixo da dobra em Surf e Caiaque | ⏳ Etapa 7 | **A1:** "Meu horário" recolhível abaixo do veredito; A2 (chips) só depois de testar |
| 10 | Janelas passadas e "agora" (`autoDays` hoje) | ⏳ Etapa 4 | **C3:** riscar a passada e mostrar a "próxima janela" |

### B. Visual (só interface, risco baixo, um item por vez)

| # | Pendência | Estado |
|---|---|---|
| 11 | Borda da aba ativa "vaza" da grade e o texto do Meu Dia fica ~2 px mais alto | ❓ proposta: mesma espessura de borda e anel por fora (`box-shadow`) |
| 12 | Campo Bairro corta o nome ("Ponta d…") | ❓ |
| 13 | "🟢12:20" sem espaço e sem dizer o que é | ❓ proposta: "🟢 Ao vivo 12:20" |
| 14 | Selects e botões do planejador "Vai pra onde?" com bordas e larguras diferentes | ❓ |
| 15 | Caixas de nota claras puxam o olho; cards dentro de cards | ❓ |
| 16 | Sub-abas muito altas; ícones de estilos mistos; rodapé de fontes longo | ❓ rodapé: recolher em "Ver fontes" (toque ≥ 44 px) |
| 17 | Ícone de calendário mostra "July 17" | ❓ trocar por 📅 |

✅ Já resolvido (não repetir): campos Saída e Volta abrem o seletor de hora nativo do Android (26/11).
🔎 Os ajustes de ícones e altura das abas (`TICON`, `TW`, `TI`) foram trabalhados entre 13 e 26/11. Conferir o estado real antes de propor novos.

### C. Roteiro "versão 2" (plano para captar investidores, 21/11)

| Tarefa | Estado |
|---|---|
| 1. `TIDES` fora do HTML (`mares.json`) | ✅ feito, 2026 e 2027 |
| 2. Semáforo por código, sem depender de avaliação manual diária | ✅ em grande parte: `kayakV`, `surfV` e `avaliarDia` automáticos, `dados.json` gerado pela Action |
| 3. Dividir `index.html` em `index.html`, `style.css`, `app.js` | ⏳ cuidado: `atualizar-cache.mjs` lê `PLACES` e `VB` do HTML por regex |
| 4. `boletim_cetesb` lido do JSON em todos os textos | ⏳ patch no canvas, aplicação ❓ |
| 5. Painel de métricas (abas mais usadas, instalações PWA) | ⏳ GoatCounter já instalado |
| 6. Estrutura de "região" (cidade, ponto, fonte de maré e de balneabilidade) | ⏳ pré-requisito para sair da Baixada |
| 7. Termos de uso, privacidade (LGPD), revisão dos termos das fontes e advogado | ⏳ essencial antes de captar |

Pontos para investidor: a CETESB cobre só SP (outros estados têm outros órgãos, ex.: INEA no RJ, IMA em SC); a tábua da Marinha é por porto; um app que diz "pode remar" traz responsabilidade legal. Notificações e lojas (Capacitor) ficam para quando houver tração ou verba.

## 6. Decisões que valem (não desfazer sem aprovação)
- PWA agora; lojas e notificações (Capacitor) depois.
- Publicar `index.html` e `dados.json` juntos quando ambos mudarem.
- `gerar-dados.mjs` recusa gravar dado incompleto e mantém o arquivo anterior.
- Maré parada, indefinida ou ausente = vazante.
- Nenhum derivado (hora, janela, aviso, bola do dia) é mais otimista que o veredito.
- A avaliação vira ⚪ depois de 48 h; entre 24 e 48 h aparece "papo velho"; selo "desatualizado" após 6 h. 🔎 Os dois últimos prazos estão registrados em documentos diferentes: conferir no código.
- Cache do GitHub primeiro (máx. 3 h), depois Open-Meteo direto. `sw.js` busca na rede primeiro.
- Preferências só no aparelho; GoatCounter para medir uso.
- Previsão de modelo não substitui Marinha, Defesa Civil, Bombeiros nem o bom senso.

## 7. Riscos e lacunas
1. **Crons do GitHub atrasam ou pulam execuções** (24/11: 11 h 28 min sem rodar; 25/11: 10 h 35 min). A reserva das 08h47 não apareceu nas execuções vistas.
2. **Job verde não prova nada:** se o passo "Gerar dados.json" tiver `continue-on-error: true` (❓ confirmar com `grep -n "continue-on-error" .github/workflows/dados.yml`), abra o passo e confira `Gravado dados.json`.
3. **Open-Meteo gratuito** é só para uso não comercial. Resolver antes de monetizar ou captar.
4. **DHN:** as páginas de maré têm restrição de reprodução. ❓ Falta autorização.
5. **Marés 2027:** rótulos A/B vêm de PDF sem essa coluna; o validador confere estrutura, não correção. A tábua acaba em `2027-12-31` (o `validar-mares.mjs` avisa 45 dias antes).
6. **Canvas × site real:** a linha do `tailwind.js` e os fallbacks `canvas-asset:` não pertencem ao site. ❓ Conferir se saíram do arquivo no ar.
7. **Sem informação:** número de usuários, orçamento, prazo de captação, quem mantém o app na sua ausência, revisão jurídica.

## 8. Perguntas para o Alexandre
1. Qual commit aparece no topo da execução da Action de 01/12 (`7a6df28` ou posterior)?
2. O que mostra `git status -sb` agora?
3. Pode rodar `cat efeito-canal.mjs` e colar a saída?
4. Os itens ❓ da Etapa 3 (cartão do Resumão e frase de trovoada) já foram feitos?
5. O `jogos.json` está certo para o jogo de 02/12 (Botafogo)?
6. Há autorização da DHN para uso das marés?
7. Dos itens da seção 5A, algum já foi feito nos ajustes de 13 a 26/11 (abas, ícones, "Ao vivo 12:20", vírgula decimal)?
8. Qual item da seção 5A você quer atacar primeiro, depois de fechar `efeito-canal.mjs`?
9. O commit do motivo nas horas 🟡 e 🔴 foi publicado? O site mostra o motivo depois do Command+Shift+R?
10. A troca "remar"/"surfar" no Resumão foi aplicada?

> Previsão de modelo não é certeza e não substitui a Marinha, a Defesa Civil, os Bombeiros nem o julgamento de quem vai à água. ⚪ é "sem avaliação", nunca "seguro".