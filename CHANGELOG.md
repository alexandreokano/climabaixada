# Changelog · Clima Baixada

Formato: o que mudou, quando e se foi confirmado.

## 2026-12-02 · Motivos do 🟡 por atividade (caiaque e surfe)

**Motivo:** o dia aparecia 🟡 sem dizer por quê. Antes, só o 🔴 tinha motivo. Segurança primeiro: o motivo sai das mesmas condições que pintam a cor, então não pode contradizê-la.

**Mudanças:**
- `avaliar-dia.mjs`: `avaliarDia` devolve `amarelos.k` (caiaque) e `amarelos.s` (surfe), com valor e limite. A lista só existe quando a atividade está 🟡; se estiver 🔴 (inclusive pelo efeito canal), fica vazia. Commit `a6e70c4`.
- `gerar-dados.mjs`: grava `amarelos` no `dados.json`.
- `index.html`: nova `motivosAmarelos(d, sub)`, no mesmo formato de `motivosVermelhos`. Surf mostra só os motivos do surfe e Caiaque só os do caiaque. As outras abas juntam os dois, sem repetir, com os rótulos "Caiaque:", "Surfe:" e "Caiaque e surfe:". Dia automático ou estendido nunca mostra motivo. A legenda da bola só chama a função quando o nível é 🟡.

**Testes:**
- `avaliar-dia-amarelos.test.mjs`: 19 casos. Antes da mudança, 8 falhavam.
- `motivos-amarelos.test.mjs`: 10 casos. Antes da troca da função, 5 falhavam.
- Suíte completa: 196 aprovados, 0 falhas (`node --test`, 02/12).

**Ainda não coberto:**
- ❓ A renderização da legenda na tela não tem teste automático.
- ❓ Só vale para dias vindos do `dados.json` gerado pela Action depois desta mudança. Dias gerados antes não têm o campo `amarelos` e ficam sem motivo (lista vazia).

**Como desfazer:** `git revert` dos commits desta entrada.


## 2026-12-02 · Motivos do 🟡 do surfe aparecem na legenda (sem mudar regra)

**Motivo:** a legenda da bola explicava o 🔴 com valor e limite, mas o 🟡 só trazia uma frase genérica. Segurança primeiro: quem vê "Alerta" precisa saber o que pede cautela.

**Mudanças:**
- `avaliar-dia.mjs` devolve `amarelos: { k: [], s: [...] }`, com os motivos do surfe 🟡 (ondas pequenas ou acima de 1,0 m, vento acima de 10 nós, chuva de 2 mm ou mais, chance de chuva de 60% ou mais). Os motivos saem das mesmas condições que definem a cor e usam os limites de `REGRAS`. `amarelos.k` fica vazio: a regra do caiaque 🟡 ainda não foi escrita.
- `gerar-dados.mjs` grava `amarelos` em cada dia do `dados.json`.
- `index.html`: nova `motivosAmarelos(d, sub)` ao lado da `motivosVermelhos`. A `legBola` mostra os motivos quando a bola é 🟡. Na aba Surf aparecem os motivos do surfe. No Resumão, Pesca, Navio e Praia aparecem com o rótulo "Surfe:". Na aba Caiaque não aparece nada. Dia automático, dia estendido e campo inválido não mostram motivo.

**Nenhum limite nem veredito mudou.** Só passou a existir texto novo.

**Testes:** `avaliar-dia-amarelos.test.mjs` (9 casos, inclui a prova de que 🟡 e motivo andam juntos), 1 caso de ligação em `gerar-dados-cola.test.mjs` e `motivos-amarelos.test.mjs` (7 casos). Todos falhavam antes e passam depois. Total: 183 aprovados, 0 falhas.

**Ainda não coberto:**
- ❓ A tela não tem teste automático. O teste cobre a regra e a chamada, não o desenho.
- ❓ Em dias que o `dados.json` ainda não tem `amarelos`, a legenda mostra só a frase genérica de sempre, sem erro.
- ⏳ Motivos do caiaque 🟡: próxima etapa.

**Como desfazer:** `git revert` dos commits desta entrada.


## 2026-12-01 · Janela de hoje e veredito automático com a mesma hora inicial

**Motivo:** o veredito automático (`autoLvl`) contava horas que já passaram, enquanto a janela (`melhorJanela`) começava na próxima hora cheia. Os dois podiam discordar. Depois das 17h, o `bestRun` devolvia 🔴 "nenhuma janela segura", o que passava a ideia de mar ruim quando o que acabou foi o dia útil.

**Decisões (01/12):** fim da janela às 18h. Com menos de 2 h úteis restantes hoje, o resultado é ⚪ "sem tempo útil hoje", nunca 🔴 e nunca 🟢. Dia manual 🔴 continua 🔴.

**Mudanças (`index.html`):**
- Nova `horaInicioJanela(di)`: hoje = próxima hora cheia; outros dias = 5h. É a fonte única da hora inicial.
- `melhorJanela` e `autoLvl` passam a usá-la.
- `bestRun`: quando a hora inicial passa de 16h, devolve ⚪ (`l:3`) em vez de 🔴.
- `autoDays`: o texto trata o ⚪ ("sem tempo útil hoje").

**Testes:** `janela-hoje.test.mjs`, 6 casos (3 falhavam antes e passam depois). Total: 166 aprovados, 0 falhas.

**Limites conhecidos:**
- Os dias vindos do `dados.json` (gerados pela Action) não conhecem o relógio. A regra vale para a janela e para os dias automáticos.
- ❓ Não conferido se o veredito automático é recalculado quando o relógio avança ou só quando os dados carregam.
- ❓ A tela depois das 16h não foi vista; só o teste cobre esse caso.
- 🔎 Não há teste explícito de 16h01. O teste de 16h30 cobre a mesma faixa.

**Como desfazer:** `git revert` do commit desta entrada.


## 2026-12-01 · Trava de valor do vento, rajada e ondas do dia (só teste, sem mudança de regra)

**Motivo:** igual à trava da chuva. Os testes que leem `R.xxx` acompanham o `REGRAS`, então mudar um limite de vento, rajada ou onda em um lugar só não os quebrava.

**Mudança:** 1 teste novo em `regras-fonte.test.mjs`, "vento, rajada e ondas do dia: valores travados", com números escritos à mão (nós e metros). O comentário no topo do arquivo foi corrigido: ele prometia que qualquer mudança de número falharia, e isso só vale para os testes de "valores travados".

**Nenhuma regra de segurança mudou.** `index.html` e `avaliar-dia.mjs` ficaram como estavam.

**Prova de regressão (01/12):** com `ventoVermelho:16` no `index.html`, o teste novo falhou (`1 !== 2`, linha 68) e os outros 7 de `regras-fonte.test.mjs` passaram. Com `15`, passa. O `index.html` foi restaurado com `git checkout`.

**Testes:** 160 aprovados, 0 falhas (`node --test`).

**Provas de regressão adicionais (01/12, feitas depois do commit `d8b2acf`):**
- `rajadaVermelho` de 20 para 21 no `index.html`: o teste "valores travados" falhou em `regras-fonte.test.mjs:73` (`1 !== 2`).
- `ondaMax` de 1,0 para 1,1 no `index.html`: o mesmo teste falhou em `regras-fonte.test.mjs:77` (`1 !== 2`).
- Com `ventoVermelho` de 15 para 16, já tinha falhado antes. Nos três casos o `index.html` foi restaurado com `git checkout` e `node --test` voltou a 160 aprovados, 0 falhas.

**Ainda não coberto:**
- 🔎 `surfVentoVermelho:18` e `surfVentoOnshoreVermelho:15` são limites da hora. O dia usa 15 para o surfe, então o 18 não é travado por nenhum teste do dia.
- ❓ `diaSurfOndaPouca`, `diaPeriodoVento` e `periodoCurto` não têm trava de valor.

**Como desfazer:** `git revert` do commit desta entrada.



## 2026-12-01 · Trava de valor da chuva do dia (só teste, sem mudança de regra)

**Motivo:** os testes de `regras-fonte.test.mjs` leem os limites de `REGRAS`, então só provam que o dia obedece à regra, não que o valor continua o mesmo. Mudar `diaChuvaVermelho` de 10 para 20 não quebrava nenhum teste.

**Mudança:** 1 teste novo com números escritos à mão: chuva vermelha a partir de 10 mm, amarela a partir de 2 mm e chance amarela a partir de 60%, para caiaque e surfe.

**Nenhuma regra de segurança mudou.** `index.html` e `avaliar-dia.mjs` ficaram como estavam.

**Prova de regressão (01/12):** com `diaChuvaVermelho:20` no `index.html`, o teste novo falhou (`1 !== 2`). Com `10`, passa. O `index.html` foi restaurado com `git checkout`.

**Testes:** 159 aprovados, 0 falhas (`node --test`).

**Ainda não coberto:** os limites de vento, rajada e onda do dia têm o mesmo ponto cego. O comentário das linhas 6 e 7 de `regras-fonte.test.mjs` ainda diz mais do que os testes provam.

**Como desfazer:** `git revert` do commit desta entrada.


## 2026-12-01 · Efeito canal lê os limites de REGRAS (fonte única)

**Motivo:** `efeito-canal.mjs` repetia 12 nós e 112° a 248°, que já existem em `REGRAS` (`canalVento`, `canalDirMin`, `canalDirMax`). Mudar um lado e esquecer o outro era possível.

**Mudanças:**
- `efeito-canal.mjs` ganhou `criarEfeitoCanal(R)` e usa `carregarRegras()` (index.html). Falta número válido em qualquer das 3 chaves = erro (nunca segue com regra faltando, o que deixaria o aviso mais otimista).
- Deixaram de ser exportados `LIM_VENTO_KT`, `DIR_MIN` e `DIR_MAX` (nenhum outro arquivo os usava). `HORA_INI` e `HORA_FIM` continuam no módulo: não são regra do semáforo por hora.
- `efeitoCanal`, `canalDoDia`, `estadoPadrao` e `horasVento` continuam exportados com o mesmo comportamento.

**Sem mudança de regra de segurança:** equivalência com o arquivo antigo em 7.680 combinações (vento, direção, maré, hora e dia), sem nenhuma diferença. Os testes anteriores passaram sem alteração.
**Testes novos:** 4 em `efeito-canal-regras.test.mjs` (mudar `canalVento` e as direções muda o resultado, chave faltando dá erro, sem limite solto no código).

**Como desfazer:** `git revert` do commit desta entrada.


## 2026-12-01 · Fonte única das regras (dia e hora), sem mudar nenhum limite

**Motivo:** os limites do dia estavam escritos à mão em `avaliar-dia.mjs`, separados do `REGRAS` do `index.html`. Mudar um lado e esquecer o outro era possível. Princípio: fonte única de regra.

**Mudanças (commit `7a6df28`):**
- `REGRAS` (index.html) ganhou as chaves `dia*` e `diverge*`, com os mesmos valores que o dia já usava. Nenhuma chave de hora foi alterada.
- `carregar-regras.mjs` lê `REGRAS` do `index.html` e valida as chaves. Se faltar o bloco do semáforo ou um número, dá erro. Nunca segue com regra velha ou faltando.
- `avaliar-dia.mjs` passou a usar `REGRAS`. Mesmos limites, mesmos textos, e o efeito canal (`canal`) foi preservado.

**Nenhuma regra de segurança mudou.** Os níveis 🟢🟡🔴 saem iguais aos de antes.

**Provas:**
- Uma cópia do `avaliar-dia.mjs` anterior foi comparada com a nova em cerca de 400 mil combinações, sem nenhuma diferença. Os arquivos temporários dessa comparação foram apagados.
- 3 testes novos em `regras-fonte-unica.test.mjs`: mudar `REGRAS` muda o veredito do dia, mudar uma regra compartilhada com a hora muda o dia, e `REGRAS` sem número dá erro.
- Suíte completa: **154 aprovados, 0 falhas** (`node --test`, 01/12/2026).
- A Action `Atualizar dados.json` rodou depois do push: os 4 modelos responderam e o log terminou com `Gravado dados.json: 5 dias.`, sem erro de `SEMAFORO` nem de `REGRAS`.

**Ainda não coberto:**
- ❓ `efeito-canal.mjs` mantém os próprios limites (12 nós, 112° a 248°) em vez de ler `REGRAS`.
- ❓ Se o log da Action veio de uma execução depois do commit `7a6df28`. Confira o commit no topo da execução.
- 🔎 O dia continua um pouco mais cuidadoso que a hora em alguns limites (nomes `dia*`). Igualar seria mudança de regra e exigiria teste novo.
- 🔎 Os 4 testes "DIVERGÊNCIA" ainda têm nome do problema antigo, embora verifiquem igualdade. É só o nome.

**Como desfazer:** `git revert 7a6df28`.


## 2026-11-29 · Texto do aviso de efeito canal (sem mudança de regra)

**Motivo:** o aviso no `dados.json` podia citar "se estiver vazante" mesmo quando o gerador já sabia, pela tábua de marés, que o efeito canal estava ativo. O texto foi acertado para não contradizer o cálculo.

**Mudanças (`gerar-dados.mjs`, commit `979c761`):**
- O aviso agora diz "acima de 12 nós", igual ao limite da regra.
- A frase genérica "se estiver vazante" só aparece quando **não** há `canalInfo` (sem canal calculado).

**Nenhuma regra de segurança mudou.** `avaliar-dia.mjs`, `efeito-canal.mjs` e o semáforo do `index.html` ficaram como estavam. Os níveis 🟢🟡🔴 não mudaram.

**Testes (commit `00e8569`):** 2 casos novos em `gerar-canal.test.mjs`, que travam a redação do aviso e a condição da frase genérica.
- Na versão antiga (`84824c6`): 1 passou e 2 falharam, como esperado.
- Na versão atual: 3 passaram, 0 falharam.
- Suíte completa: **145 aprovados, 0 falhas**.

**Conferido no `dados.json` publicado pelo workflow (commit `3406b7b`):**
- ✅ `grep -c "acima de 12 nós por volta das" dados.json` = 1.
- ✅ `grep -c "se estiver vazante" dados.json` = 0.
- Isso mostra que a Action leu `mares.json` e `efeito-canal.mjs` e gerou o aviso com horário.

**Como desfazer:** `git revert 979c761 00e8569`.


## 2026-11-29 · Efeito canal entra no veredito do dia (caiaque)

**Motivo:** a regra da hora já punha o caiaque em 🔴 com vazante e vento sul acima de 12 nós, mas o dia só escrevia um aviso e a cor não mudava. O dia podia sair mais otimista que as suas horas. Segurança primeiro: o dia nunca pode ser mais otimista que as suas horas.

**Mudanças:**
- `efeito-canal.mjs`: `efeitoCanal`, `canalDoDia`, `horasVento` e `estadoPadrao`. Vento acima de 12 nós, direção de 112° a 248°, maré avaliada no meio da hora, janela de 05h às 17h, pior caso entre os modelos.
- `avaliar-dia.mjs`: recebe `canal`; só `canal === true` sobe o caiaque para 🔴 (nunca desce, e o surfe não muda).
- `gerar-dados.mjs`: guarda as horas de vento de cada modelo, lê o `mares.json` e passa `canal` ao `avaliarDia`. Acrescenta aviso no texto do dia.
- Sem `mares.json` legível, a maré fica indefinida e conta como vazante (lado conservador).

**Efeito esperado:** o caiaque pode sair 🔴 onde antes saía 🟢 ou 🟡. Nenhum dia fica mais otimista. O surfe não muda.

**Testes:** `efeito-canal.test.mjs` (canalDoDia, horasVento), `avaliar-dia` com `canal` e `gerar-canal.test.mjs` (ligação com o gerador). Total: 143 aprovados, 0 falhas.
Comparação com o gerador antigo, com a mesma previsão: só 03/12 mudou, ganhando o motivo do efeito canal. `k`, `s` e `cetesb` ficaram iguais.

**Ainda não coberto:**
- 🔎 Nenhum dia real mostrou o canal subindo a cor, porque 03/12 já era 🔴. Essa subida só está provada pelos testes.
- 🔎 A janela do canal começa às 05h e o vento do dia, às 06h. Um vento sul forte às 05h pode ligar o 🔴 sem aparecer no vento mostrado do dia. É conservador.
- 🔎 O `mares.json` vai até 31/12/2027. Depois disso o estado é indefinido, vale como vazante, e todo dia com vento sul acima de 12 nós vira 🔴.
- ❓ O texto do dia repete o aviso de maré e arredonda o vento ("12 nós" para um valor acima de 12). Ajuste fica para outro commit.

**Como desfazer:** `git revert` do commit desta entrada.


## 2026-11-29 · dados.yml: execução fica vermelha quando a geração de dados falha

**Motivo:** em 29/11, às 04:42, o `gerar-dados.mjs` falhou (`UND_ERR_CONNECT_TIMEOUT` no `api.open-meteo.com`, 10 tentativas). O script manteve o `dados.json` anterior, como deveria. Mas, por causa do `continue-on-error`, o Actions mostrou ✅ verde, e ninguém foi avisado. A falha só foi percebida 6 h depois, pelo aviso DESATUALIZADO no site.

**Mudanças (`.github/workflows/dados.yml`):**
- O passo "Gerar dados.json" ganhou `id: gerar`.
- Novo passo final, "Avisar se a geração falhou". Se `steps.gerar.outcome == 'failure'`, ele registra um erro e termina com `exit 1`. A CETESB e a publicação continuam rodando antes disso.

**Testes:** sem teste automático, porque é configuração de workflow. Esta mudança não altera nenhuma regra de segurança.

**Ainda não verificado:** o caminho de falha (execução vermelha e e-mail) só será visto na próxima falha real do Open-Meteo.

**Como desfazer:** `git revert` do commit desta mudança.


## 2026-11-29 · Cartão "Avaliação do Capitão" do Resumão mostra o pior entre caiaque e surfe

**Motivo:** o cartão do topo do Resumão usava só o caiaque (`D.k`) na cor e no emoji. Com o surfe pior que o caiaque, o cartão ficava mais otimista que o veredito do surfe. Segurança primeiro: nenhum derivado pode ser mais otimista que o veredito.

**Mudanças (`index.html`, `resumo()`):**
- A cor e o emoji do cartão chamam `nivelDoDia(D,'resumo')`, a mesma função da bola do dia. 🔴 vence ⚪ e ⚪ nunca vira "seguro".
- Os cartões individuais Caiaque e Surfe não mudaram.

**Testes:** 1 caso novo em `nivel-dia.test.mjs` (falhava antes, passa depois). Total: 122 aprovados, 0 falhas.

**Ainda não coberto:** a renderização do cartão não tem teste automático. O teste cobre só a ligação.

**Como desfazer:** voltar ao `index-backup.html`.


## 2026-11-28 · Frase do dia: trovoada e chuva forte separadas (só texto)

**Motivo:** o motivo "risco de trovoadas ou chuva forte" aparecia mesmo quando só havia chuva acumulada de 10 mm ou mais, sem trovoada. O 🔴 estava certo, mas a frase sugeria raios que não estavam previstos. Segurança primeiro: o texto não pode afirmar um risco que a previsão não indica.

**Mudança (`avaliar-dia.mjs`, função `avaliarDia`):**
- Trovoada prevista gera "risco de trovoadas". Chuva de 10 mm ou mais no dia gera "chuva forte". Os dois juntos geram as duas frases.

**Não mudou:** nenhum limite, cor ou veredito. `k` e `s` continuam iguais, assim como os motivos da lista `vermelhos`.

**Testes:** `avaliar-dia.test.mjs` com 16 casos (1 novo: "trovoada e chuva forte têm frases separadas"; 2 antigos atualizados para a frase nova). Suíte completa: 121 aprovados, 0 falhas (`node --test`, 28/11). Prova de regressão: Prova de regressão feita em 28/11: com o `avaliar-dia.mjs` da versão anterior (`e5b8da4`), 3 testes falharam e 13 passaram; com a versão atual, 16 passaram e 0 falharam.

**Ainda não coberto:**
- ❓ O `dados.json` publicado ainda traz a frase antiga até a próxima rodada do `gerar-dados.mjs`.
- ❓ Conferir na tela, depois dessa rodada, que o 🔴 continua igual e a frase nova aparece.

**Como desfazer:** `git revert` do commit desta entrada.


## 2026-11-28 · Motivos do 🔴 com rótulo da atividade (só exibição)

**Motivo:** nas abas que juntam caiaque e surfe (Resumão, Pesca, Navio na Área e Praia), o mesmo texto aparecia duas vezes com limites diferentes (ex.: "ondas de 1,98 m (limite: 1 m)" e "(limite: 1,5 m)") sem dizer de qual atividade era cada um. Isso parecia repetição ou erro. Segurança primeiro: mostrar de qual atividade vem cada motivo, sem esconder nenhum.

**Mudança (`index.html`, função `motivosVermelhos`):**
- Nas abas que juntam as duas atividades, cada motivo leva rótulo: `Caiaque: ...` ou `Surfe: ...`.
- Se o texto for idêntico nas duas atividades, aparece uma vez só, como `Caiaque e surfe: ...`.
- Ordem: motivos do caiaque primeiro, depois os do surfe.
- Surf e Caiaque continuam **sem rótulo** (mostram só os próprios motivos).

**Não mudou:** nenhuma regra, limite, cor ou veredito. É só o texto que explica o 🔴.

**Testes:** `motivos-dia.test.mjs` atualizado e com 1 teste novo ("motivo só do surfe leva o rótulo Surfe"). `node --test` em 28/11: 120 aprovados, 0 falhas.

**Conferido na tela (28/11):** capturas mostraram os rótulos nas abas agregadas e nenhum rótulo em Surf e Caiaque.

**Ainda não coberto:**
- ❓ Prova de regressão não feita: ninguém viu o teste novo falhar antes da mudança.
- ❓ A renderização na tela não tem teste automático (o teste cobre a regra e a ligação com a legenda).
- 🔎 O commit `67f905c` versionou `motivos-dia-backup.bak`, um arquivo sem uso. Fica para remover num commit separado.

**Como desfazer:** `git revert` do commit desta entrada.


## 2026-11-28 · Texto da aba Navio na Área não sugere mais "remar nas horas verdes"

**Motivo:** a dica dizia "Prefira remar nas horas verdes". Mas o verde dessa faixa só indica estar fora das janelas estimadas de manobras de navios. Em dia 🔴 (ondas de 1,98 m e 18 mm de chuva) havia quadradinhos verdes, e o texto podia sugerir uma hora boa para remar. Segurança primeiro.

**Mudança (`index.html`, função `trafego`):** a frase passou a dizer: "Verde aqui só quer dizer menos navios, não que o mar está bom para remar. Confira o veredito do dia e, em qualquer hora, fique longe do canal."

**Não mudou:** nenhuma regra, limite ou cor. É só texto.

**Testes:** sem teste novo (não é regra de segurança). `node --test`: 119 aprovados, 0 falhas.

**Ainda não coberto:** nenhum teste verifica este texto. Confirmado por `grep`: 0 resultados para a frase antiga e 1 para a nova.

**Como desfazer:** `git revert` do commit desta entrada.


## 2026-11-28 · Motivo do 🔴 mostrado na tela (só exibição)

**Motivo:** em dia 🔴 o usuário via o veredito sem saber o porquê. Segurança primeiro: mostrar a causa real, sem inventar e sem suavizar.

**Mudanças:**
- `dados.json`: campo `vermelhos` (`{ "k": [...], "s": [...] }`) nos dias avaliados (5 dias na conferência).
- `index.html`: função `motivosVermelhos(d, sub)`. Surf e Caiaque mostram só os próprios motivos; as demais abas juntam os dois sem repetir. Não mostra nada em dia que não seja 🔴, em dia `auto`/`ext` ou com dado inválido.
- A legenda da bola do dia usa a mesma função (fonte única).
- Nenhuma regra de segurança foi alterada: nenhum veredito mudou, só o texto que explica.

**Testes:** `motivos-dia.test.mjs` (novo). Suíte completa: 119 de 119 passando.

**Conferência na tela (28/11):** Surf, Caiaque, Resumão, Navio na Área e Praia no dia 01/12. O Surf 🟡 não herdou o motivo do Caiaque 🔴.

**Limites e pendências:**
- A exibição na tela foi conferida só a olho, sem teste automático.
- Navio na Área mostra "ondas de 1,98 m" duas vezes (limites de 1 m e 1,5 m). É correto, mas pode parecer repetição.
- O texto "Prefira remar nas horas verdes" (Navio na Área) ainda não foi revisado para dia 🔴.


## 2026-11-27 · Regra do dia alinhada à regra da hora (mais conservadora)

**Motivo:** o veredito do dia (`avaliar-dia.mjs`) era mais otimista que o veredito por hora (`REGRAS` no `index.html`) em quatro faixas. Segurança primeiro: o dia nunca pode ser mais otimista que as suas horas.

**Mudanças (`avaliar-dia.mjs`):**
- Vento (caiaque e surfe): amarelo passa de `>= 11` para `> 10` nós. Vermelho passa de `> 15` para `>= 15` nós.
- Onda do surfe: amarelo passa de `> 1,2` para `> 1,0` m. Vermelho passa de `> 1,8` para `> 1,5` m.
- Efeito: um dia que antes saía 🟢 ou 🟡 pode sair 🟡 ou 🔴. Nenhum dia fica mais otimista.

**Testes:**
- 4 testes de `avaliar-dia.test.mjs` foram atualizados para os limites novos (10,0 nós verde e acima de 10 amarelo; 14,9 amarelo e 15 vermelho; onda 1,1 m amarela no surfe; acima de 1,5 m vermelha).
- `consistencia-dia-hora.test.mjs` (6 casos) agora passa, o que prova que dia e hora concordam nas 4 faixas.
- Total: 105 aprovados, 0 falhas (`node --test`, 27/11).

**Conferido (27/11):** `gerar-dados.mjs` rodou com a regra nova e o `diff` contra o `dados.json` não mostrou nenhuma mudança em `k` ou `s` nos 5 dias. As outras diferenças vieram da previsão.

**Ainda não coberto:**
- 🔎 Com vento terral, o dia fica mais rígido que a hora no surfe (a hora não penaliza terral; o dia ignora a direção). É conservador e foi aceito.
- ❓ Os nomes dos 4 testes "DIVERGÊNCIA" ainda descrevem o problema antigo, embora agora verifiquem a igualdade. Renomear fica para outro commit.
- ❓ Dia e hora ainda têm cópias separadas dos limites. A fonte única fica para depois.

**Como desfazer:** `git revert` do commit desta entrada.


## 2026-11-27 · Regra do dia extraída do gerador (sem mudar números)

**Motivo:** a regra do dia rodava solta no meio do `gerar-dados.mjs` e não tinha teste. Princípio: código testável.

**Mudanças:**
- Novo `avaliar-dia.mjs` com a função pura `avaliarDia`. O `gerar-dados.mjs` apenas a chama.
- **Nenhum limite mudou.** Conferido com `diff` entre a saída antes e depois: só `avaliado_em` difere.

**Testes:** novo `avaliar-dia.test.mjs` com 15 casos de travamento. Total: 99 aprovados, 0 falhas (`node --test`, 27/11, antes e depois da troca). Não houve caso que falhasse antes, porque não houve mudança de regra.

**Conferido (27/11):**
- ✅ `antes.json` gerado com o código antigo e `depois.json` com o código novo (4 modelos responderam nas duas rodadas). O `diff` mostrou só a linha `avaliado_em`. Vento, ondas, chuva, `k` e `s` dos 5 dias ficaram idênticos.
- ✅ `node --check gerar-dados.mjs` sem erro.
- ✅ `git status --short` vazio ao final.

**Ainda não coberto:**
- ❓ Limites do dia divergem do `REGRAS` do `index.html` (vento 10,0 a 10,9 nós, vento exato de 15 nós, onda do surfe de 1,0 a 1,2 m e de 1,5 a 1,8 m). Ficam para o 2c, com teste novo.
- ❓ `avaliarDia` devolve 🟢 se todos os dados forem nulos. O gerador descarta esse dia antes de usá-lo; o teste de consistência dia × hora (2b) deve cobrir isso.
- ❓ A frase "trovoadas ou chuva forte" aparece também só com chuva ≥ 10 mm. O nível 🔴 está certo, o texto será ajustado depois.

**Como desfazer:** Revert dos commits do 2a.


## 2026-11-27 · Bola do dia: pior nível entre caiaque e surfe

**Motivo:** nas abas Resumão, Pesca, Navio e Praia a bola do dia mostrava só o caiaque. Segurança primeiro: com duas atividades avaliadas, a bola não pode ser mais otimista que nenhuma delas.

**Mudanças (`index.html`):**
- Nova `nivelDoDia(d, sub)` no bloco `SEMAFORO-INI/FIM`. Surf mostra o surfe, Caiaque mostra o caiaque, as demais abas mostram o pior dos dois. 🔴 vence ⚪; ⚪ nunca vira "seguro".
- `render()`: a bola do dia chama `nivelDoDia(d,S.sub)`.
- `infoHTML`: o card da hora mostra só o ícone e a bola da aba (🏄 em Surf, 🛶 em Caiaque). As outras abas mostram os dois. Mudança só de exibição, não altera nenhuma regra de segurança.

**Testes:** `nivel-dia.test.mjs`, 5 casos novos (regra e ligação com a tela). Total da suíte: 84 aprovados, 0 falhas (`node --test`, 27/11).

**Conferido na tela (27/11):** o Console mostrou, para cada dia, os níveis de caiaque, surfe e de cada aba. No dia com caiaque 🔴 e surfe 🟡, Surf deu 🟡, Caiaque deu 🔴 e as demais abas deram 🔴. O card da hora mostra só 🏄 em Surf e só 🛶 em Caiaque.

**Ainda não coberto:** a renderização da bola e do card da hora não tem teste automático (o teste cobre a regra e a ligação). Não foi conferido o caso com surfe pior que caiaque.

**Como desfazer:** voltar ao `index-backup.html`.


## 2026-11-26 · Fechamento da Etapa 0 (verificações)

**Motivo:** encerrar as pendências de verificação antes de mexer em novas regras de segurança (`nivelDoDia`). Nenhuma regra mudou nesta entrada.

**Conferido:**
- ✅ `node --test`: 79 testes aprovados, 0 falhas (local).
- ✅ `git status --short`: vazio (árvore limpa naquele momento).
- ✅ `melhorJanela(`: 3 ocorrências no `index.html` (definição na linha 929; usos em `resumo()` na linha 1118, para `kw` e `sw`, e em `tripBox` na linha 1155).
- ✅ Texto "lám baixo" (erro de digitação) corrigido: 0 ocorrências. "lá embaixo": 1.
- ✅ `periodo.test.mjs`: commit `ba18b6e` de 2026-11-25. A data dos cards de período neste CHANGELOG está correta.
- ✅ `mares.json` (commit `d7d29ac`, 2026-11-25): publicado no site, com `2027-12-31` como último dia. Marés 2026 e 2027 conferidas por Alexandre.
- ✅ `sw.js` local: versão `clima-v19`, rede primeiro (`cache: 'no-cache'`) e cache só como fallback offline.
- ✅ sw.js publicado: clima-v19 (conferido em climabaixada.com.br/sw.js em 26/11/2026).

**Observação:** o seletor de hora do Android (Saída/Volta) é nativo do sistema, não é bug do app.

**Ainda não coberto:**
- ❓ Ligação de `limitaHora` e `melhorJanela` com a tela: coberta por `hora-ligacao.test.mjs`, mas não conferida na tela em todos os casos (🟡 e 🟢).

**Como desfazer:** voltar ao `index-backup.html`. Esta entrada é só documentação.


## 2026-11-26 · Hora a hora nunca mais otimista que o veredito do dia

**Motivo:** o semáforo por hora (Surf e Caiaque) podia mostrar 🟢 ou 🟡 em dia com veredito manual do Capitão 🔴. A hora e o dia se contradiziam. Em 26/11, o surfe estava 🔴 no dia (`s: 2`), mas a hora de onda de 1,4 m aparecia 🟡 pela regra automática.

**Mudanças (`index.html`):**
- Nova função `limitaHora(nivelDia, h)` dentro do bloco `SEMAFORO-INI/FIM`. Se o dia for pior que a hora, a hora sobe para o nível do dia e ganha o motivo "veredito do Capitão para o dia é pior que esta hora".
- Hora sem dados continua sem dados. Veredito ⚪ ou inválido não altera nada.
- `hourInfo()` aplica `limitaHora` a `k` (caiaque) e `s` (surfe) só quando o dia tem veredito manual (`!D.auto && !D.ext`). Dia automático nasce das próprias horas e não é limitado.
- Como `bestRun`, `strip`, `infoHTML` e `tripBox` leem `hourInfo`, todos passam a respeitar a trava.
- O aviso de efeito canal (`warn`) é preservado.

**Testes:**
- 5 casos novos de `limitaHora` em `semaforo.test.mjs`.
- Arquivo novo `hora-ligacao.test.mjs`, com 9 testes que cobrem a ligação real entre `hourInfo()` e o semáforo: controle sem veredito, dia manual 🔴, dia manual 🟡, `k` e `s` separados, dia ⚪, dias `auto` e `ext`, bairro sem mar e dia inexistente.
- Resultado: 79 testes passando no total (`node --test`), 0 falhas.

**Prova de regressão (26/11, 9h40):** gerei uma cópia do `index.html` sem as duas chamadas `limitaHora(D.k,k)` e `limitaHora(D.s,s)` e rodei `hora-ligacao.test.mjs` nela. Resultado: 6 passaram e 3 falharam (dia manual 🔴, dia manual 🟡 e vereditos separados de caiaque e surfe). Isso prova que os testes detectam a remoção da ligação. A cópia foi apagada e o `git status` ficou limpo.

**Conferido também na tela (26/11):** 🔴 em todas as horas de dia (05h–18h) no Surf e no Caiaque.

**Como desfazer:** voltar ao `index-backup.html`.


## 2026-11-25 · Cards de período (Manhã, Almoço, Tarde, Noite): limites e dicas

**Motivo:** os cards avisavam chuva tarde demais ou de menos. Segurança primeiro: na dúvida, o aviso sobe.

**Mudanças (`index.html`, `periodoInfo`):**
- Chuva forte (card vermelho): a partir de **1 mm** na soma das horas (antes, 2 mm).
- Chuva fraca (card amarelo): chance **≥ 40%** ou chuva **≥ 0,3 mm** (antes, chance ≥ 30%).
- Chance ≥ 60% com pelo menos 0,3 mm também é nível forte.
- Sem chance de chuva informada = ⚪ (nunca verde).
- Dicas novas: rajada ≥ 45 km/h (amarelo), blusa com mínima ≤ 23 °C, protetor solar só de dia com calor ≥ 30 °C (a sensação térmica vale mais que a temperatura).

**Testes:** `periodo.test.mjs` com 13 casos, passando (parte dos 79 do `node --test`).

**Ainda não conferido:**
- ❓ Se os testes falhavam antes da mudança (prova de regressão não feita).
- ✅ Data confirmada pelo `git log`: commit `ba18b6e`, 25/11/2026.

**Como desfazer:** voltar ao `index-backup.html`.


## 2026-11-25 (regra de segurança)
- Maré: `parada` (estofa, diferença menor que 10 cm) agora conta como vazante em `tratarComoVazante`.
- Motivo: na estofa o aviso de efeito canal (vazante + vento sul acima de 12 nós) não disparava, e o semáforo ficava mais otimista que a regra.
- Teste: novo caso em `mare-tendencia.test.mjs`.


## 2026-11-25 · Efeito canal sem tábua de maré

**Motivo:** quando a maré era desconhecida, `tideAt` devolvia `null` e a regra do efeito canal era ignorada. Vento sul de 13 nós com maré ausente dava 🟡, e deveria dar 🔴.

**Mudança (`index.html`, `kayakV`):**
- Maré ausente passa a ser tratada como vazante (segurança primeiro).
- O motivo exibido é "sem tábua de maré (tratado como vazante) + vento sul >12 nós".

**Teste:** 1 caso novo em `semaforo.test.mjs`. Falhava antes (`1 !== 2`) e passa depois.

**Confirmado no Terminal (25/11):** 25 testes, 25 aprovados, 0 falhas.

**Ainda não conferido:**
- ❓ Na tela, com a maré fora da tábua.
- ❓ Se `surfV` e as outras telas precisam da mesma regra (surfe não usa maré).

**Como desfazer:** voltar ao `index-backup.html`.


## 2026-11-22 · Janela de horário nunca mais otimista que o veredito

**Motivo:** o "Melhor hora" podia mostrar 🟢 ou 🟡 num dia com veredito 🔴. Às 20h34, com dia 🔴, o painel mostrava "🔴 05h–11h", que parecia uma recomendação. Segurança primeiro: a janela é derivada do veredito e nunca pode ser mais otimista que ele.

**Mudanças (`index.html`):**
- Nova função `limitaJanela(nivel, janela)`, dentro do bloco `SEMAFORO-INI`/`SEMAFORO-FIM`. Dia 🔴 devolve janela 🔴. Dia ⚪ ou inválido devolve `null` (sem janela). Nunca melhora um nível pior.
- `melhorJanela` (que usa `bestRun`) só considera horas que ainda não passaram.
- `resumo()`: `kw` e `sw` passam por `limitaJanela` com `D.k` e `D.s`.
- `tripBox`: `best` passa por `limitaJanela` (caiaque usa `.k`, surfe usa `.s`).
- `autoLvl` **não foi alterada** de propósito. Ela gera o veredito automático a partir do `bestRun`, então é a origem e não um derivado.

**Testes:** 3 casos novos de `limitaJanela` em `semaforo.test.mjs` (janela com dia 🔴, nunca mais otimista, ⚪/inválido/sem janela). Total lido no Terminal em 22/11: 23 passando, 0 falhas.

**Conferido na tela (22/11, 19:54, celular):** dia 🔴 mostra "nenhum horário seguro hoje" em Caiaque e Surfe.

**Ainda não coberto:**
- ❓ Sem teste automático da ligação entre `limitaJanela` e `resumo()`/`tripBox`, que ficam na interface.
- ❓ Sem teste que prove que `melhorJanela` ignora horas passadas.
- ❓ Casos 🟡 e 🟢 não conferidos na tela.
- 🔎 Dia ⚪ mostra "sem dados ao vivo" no `resumo()`. É conservador, mas o texto é impreciso. Possível melhoria futura: "sem avaliação".

**Como desfazer:** voltar ao `index-backup.html`.


## [21/11/2026]

### Confirmado
- ✅ Testes das regras do semáforo (`semaforo.test.mjs`): **31 aprovados, 0 falhas** (maré, caiaque, surfe, trovoada e chance de chuva).
- ✅ Workflow **Atualizar dados.json #20** rodou à mão, no `main`, com sucesso (18 s).
- ✅ **pages build and deployment** #451 e #452 concluídos com sucesso depois dessa execução.

### Publicado (confirmado em 26/11)
- ✅ `gerar-dados.mjs`: `get()` com **5 tentativas**, limite de 30 s e pausas de 3, 6, 12 e 24 s. Erros 4xx (exceto 429) não são repetidos. Entrou no commit `96aff79` (21/11, 10:52). Motivo: em 20/11 houve `CONNECT_TIMEOUT` nos modelos de vento/chuva (`ecmwf_ifs025`, `gfs_seamless`). O script recusou gravar dados incompletos e manteve o `dados.json` anterior, que é o comportamento correto.
- ✅ `dados.yml`: o cron mudou duas vezes em 21/11. Às 09:36 (`446cc7f`) saiu da hora redonda para 06h23 e 18h23, com reserva às 08h47. Às 16:23 (`aad9c03`) passou a 6 horários por dia: 21h23, 06h23, 09h23, 12h23, 15h23 e 18h23 (Brasília), mais a reserva das 08h47. A hora redonda foi evitada porque o GitHub fica mais cheio nela.
- ✅ Execuções #38 a #47 do workflow (23/11 a 26/11): todas concluídas com sucesso.

### Observado, sem causa confirmada
- 🔎 Execuções agendadas atrasam ou são puladas. Na lista de 26/11: 24/11 das 07:05 às 18:33 (11 h 28 min sem rodar) e 25/11 das 05:51 às 16:26 (10 h 35 min). A reserva das 08h47 não aparece nas 10 execuções vistas.
- ❓ A execução de 25/11 às 05:51 é anterior ao primeiro horário do cron (06h23). Sem explicação.
- 🔎 Mitigação existente: o selo DESATUALIZADO após 6 h no painel. ❓ Não conferido na tela nesses dias.

### Publicado e depois alterado (noticias.yml, confirmado em 26/11)
- ✅ 21/11 09:44 (`bdba43b`): cron trocado de `0 */3 * * *` para `41 */3 * * *`, como recomendado.
- ✅ 21/11 16:25 (`007cc84`): substituído por `7,37 * * * *` (a cada 30 min, fora da hora cheia). O commit anterior, `6131738` (16:20), já tinha removido o `41 */3`.
- ✅ 22/11 09:13 (`98dcf42`): acrescentada a reserva `22,52 * * * *`. Hoje são 4 execuções por hora (minutos 7, 22, 37 e 52 UTC).
- ✅ Execuções do `noticias.yml` vistas em 26/11: #71 (agendada, 09:54) e #72 (manual), ambas concluídas com sucesso. Só essas duas foram conferidas; as demais não.
- 🔎 Nessa mesma tela não apareceu nenhuma execução agendada entre 09:54 e a manual, embora o cron preveja 4 por hora. O `schedule` do GitHub é "melhor esforço" e pula horários.

### Correção de código
- No `index.html`, trecho da nota do Resumão: `onst` → `const`, "têm" → "tem", "lám baixo" → "lá embaixo". ✅ Confirmado em 26/11: `grep -c "lám baixo"` deu 0 e `grep -c "lá embaixo"` deu 1.

### Conhecido
- Os horários do `schedule` do GitHub Actions são "melhor esforço" e podem atrasar.
