# Parecer Consolidado ao Proponente — `FYP_Proposal.pdf` (versão revisada)

**Proposta:** *AI-Based Smart Healthcare Monitoring System for Elderly Patients* — UET Peshawar, Dept. of Computer Systems Engineering, *CSE-311 Technical Writing*, submetida ao Dr. Laiq Hassan em 4 de maio de 2026.
**Equipe:** Muhrram Ali (`23PWCSE2279`, Team Lead), M Jalal Khan (`23pwcse2262`, Hardware & IoT), Jamal Ahmad (`23pwcse2252`, ML & Data Analysis).

**Legenda de fontes:** A = NotebookLM · B = INNER · C = CONSENSUS · D = KIMI K2.6 · E = OPUS · F = GPT · G = GEMINI (com as reescritas) · H = conferência contra o PDF · **[novo]** = ponto vindo dos pareceres derivados que faltava na versão anterior.

---

# PARTE I — Adequação do parecer

## I.1 Veredito
O parecer é **apropriado e tecnicamente aderente** ao PDF. Ele identifica corretamente:
- a arquitetura;
- as contradições de orçamento e de diagramação;
- os limites dos sensores e dos datasets;
- as lacunas de método, ética e privacidade;
- a necessidade de moderar as alegações clínicas.

Há três grupos de ajuste, detalhados em I.2 a I.4.

## I.2 Trechos sem respaldo no PDF (todos da avaliação D)
- **"Smartphone/Android 7.0+" e "dashboard ebd-sprems":** não constam no PDF. As Seções 4.4 e 2.2(2) preveem um painel web `React` acessível em desktop e celular ("mobile/web dashboard"). O sentido original desses termos não é presumido.
- **Supostos erros no PDF:**
  - "Smart Specialized System for Leisure Patients";
  - "Rlderly Patients";
  - nomes de autores distorcidos;
  - "UCI HOR";
  - "Federal Science Foundation" e "a5quidão técnica";
  - "idoosos".

  No arquivo anexado, título, índice, autores e `UCI HAR` estão corretos. Os supostos erros parecem ruído de OCR, como o próprio D admite. "Federal Science Foundation" e "a5quidão técnica" continuam **ambíguos**.
- **"Seção 9 só no sumário":** o título `9. Risk Analysis` aparece no corpo, sem texto, seguido de `10. Conclusion`. A Tabela 4 parte o segundo parágrafo da Conclusão.
- **"Datasets na Seção 3.4":** os datasets são citados na Seção 4.3.
- **Paginação:** as avaliações alternam entre a numeração interna e a do PDF (ex.: p. 5 vs. p. 7). Este parecer cita por seção.

## I.3 Afirmações a qualificar
- **"Custo zerado" (A):** a nota da Seção 8 trata só do *AWS Free Tier*. A omissão do custo do `Twilio` é real, mas dizer que ela "contradiz custo zero além do hardware" extrapola o PDF.
- **Case impermeável / impressão 3D (A; impressão 3D: [novo]):** a Tabela 3 já tem *Miscellaneous* (`PKR 2.000`, que inclui "enclosures") e PCB (`PKR 3.000`). O que falta é detalhar esses itens.
- **Caracterização dos datasets (G e [novo]):** o PDF não diz nada disto:
  - "UCI HAR com adultos jovens/saudáveis";
  - "smartphone na cintura";
  - "monitores hospitalares calibrados";
  - "nenhuma base fornece o PPG do `MAX30102`".

  São afirmações dos avaliadores sobre as fontes [6] e [7], a conferir.
- **Sugestões dos avaliadores, não do PDF:**
  - `ISO 810601-2`: grafia como no original, não verificada;
  - `Raspberry Pi Zero 2 W` e `MAX30205`;
  - Pan-Tompkins adaptado [novo].
- **"Familiaridade com o estado da arte" (D):** diverge das demais avaliações, que consideram a revisão curta.

## I.4 Inclusões necessárias
1. **Referências [4] e [5]:**
   - `[5]` traz ano 2021 e DOI `svn-2017-000101`. B e F pedem verificação, sem afirmar erro.
   - `[4]` é uma revisão ampla na *NEJM*. É preciso conferir se as métricas atribuídas a ela na Seção 3.3 vêm do próprio artigo ou de um estudo primário.
2. **Cobertura das reescritas:** cobrem só as Seções 1, 3, 4 e 7. Ficam sem modelo as Seções 2, 5, 6, 8, 9 e 10.
3. **Papéis da equipe:** não aparecem no método nem no cronograma. Não está definido quem fará `React`/`Node.js` e `Twilio`.
4. **Pontos do PDF não destacados nas avaliações (H, a confirmar):**
   - a Conclusão cita *"demonstrated prior work"*, mas a proposta não o apresenta;
   - a Seção 6(2) fala em *"validation dataset"* sem distinguir validação de teste;
   - "mobile/web dashboard" (Seção 2.2) vs. interface apenas web (Seção 4.4);
   - a Seção 3.1 diz que `[2]` "confirma valor em idosos", mas a fonte trata de *Medicare*.

---

# PARTE II — PARECER AO PROPONENTE

## 1. Síntese
- **Natureza:** é uma proposta, não um relatório. Não há sistema construído nem validado (B).
- **Arquitetura em quatro camadas:**
  1. `ESP32` + `MAX30102` / `DS18B20` / `MPU-6050`;
  2. Wi-Fi/MQTT (`Mosquitto`) até `Raspberry Pi 4`, com `AWS IoT Core` opcional;
  3. regras + *LSTM Autoencoder* (`Python 3.10`, `TF Lite`);
  4. `Twilio` + painel `React`.
- **Prazo e custo:** 32 semanas e `PKR 31.000`, com meta de custo unitário abaixo de `PKR 15.000`.
- **Público duplo:**
  - na avaliação, o docente e a banca;
  - no uso, idosos, cuidadores e profissionais de saúde (C, E, F, G).
- **Ressalva central:**
  - a proposta sustenta um **protótipo técnico integrado**, não desempenho clínico nem viabilidade unitária (B, C, D);
  - há desnível entre a ambição declarada e o rigor descritivo;
  - falta passar de uma proposta "arquitetural" para uma "metodologicamente verificável" (C).

| Dimensão | Avaliação | Fonte |
|:--|:--|:--|
| Problema | Forte | C |
| Arquitetura | Forte | A, C, E, G |
| Bibliografia | Limitada | B, C, E, G |
| Validação | Fraca | B, C, F |
| Economia | Inconsistente | A, C, D, F, G |

## 2. Pontos fortes
1. **Problema relevante:** a OMS projeta 2,1 bilhões de pessoas com 60 anos ou mais em 2050.
2. **Arquitetura modular:** pode ser testada por etapa e facilita a divisão de tarefas.
3. **IA híbrida:**
   - as regras são interpretáveis e servem de *baseline* para o LSTM (F);
   - B ressalva: "útil desde que cada estratégia seja justificada e validada".
4. **Sensores vinculados à relevância clínica** (Tabela 1).
5. **Bases públicas** (`MIMIC-III`, `UCI HAR`), com ressalva de adequação (ver 7.2).
6. **Metas quantitativas explícitas:**
   - bateria de pelo menos 12 h;
   - sensibilidade de pelo menos 90% e especificidade de pelo menos 85%;
   - alerta em menos de 5 s;
   - custo unitário abaixo de `PKR 15.000`.

   São verificáveis "em princípio" (F).
7. **Contexto do Paquistão** e foco em baixo custo.
8. **Cronograma em 7 fases e matriz de riscos** com mitigação inicial.
9. **Estrutura convencional e clara**, com linguagem objetiva.
10. **Atenção a** processamento de borda, privacidade, *buffer* local e bateria (B).

## 3. Escopo, objetivos e coerência

### 3.1 Escopo e pergunta de pesquisa
- **Escopo amplo demais para dois semestres** (B). A proposta reúne quatro sinais, quedas, ML, alertas, painel com relatórios, borda, nuvem e *benchmarks* clínicos.
- **Falta pergunta de pesquisa.** Cada resultado possível exige uma validação diferente:
  - medir sinais com confiabilidade;
  - detectar quedas;
  - identificar desvios individuais;
  - antecipar eventos;
  - ou demonstrar a viabilidade da arquitetura IoT.
- **Recomendação:** definir um objetivo principal mensurável e tratar os demais como secundários ou futuros.

### 3.2 Incoerências internas
- **Quedas:** estão nas Seções 3.2 e na Tabela 1, mas não nos objetivos da Seção 2.1. Também não têm algoritmo nem teste.
- **Predição de risco vs. anomalia:**
  - o objetivo 2.1(2) promete *"health-risk prediction"*, mas a Seção 4.3 só detecta desvios;
  - faltam desfecho, horizonte temporal e rótulo;
  - detectar uma leitura incomum não equivale a prever deterioração (B).
- **Relatórios exportáveis:** aparecem só na Seção 6, não nas Seções 4.4 e 5 (F).
- **Papéis da equipe:** ausentes do método e do cronograma (E, G).
- **Sugestão (F):** montar uma matriz Objetivo → Método → Entregável → Métrica → Teste.

### 3.3 Título *"AI-Based"* — divergência preservada
- **D:** o motor de regras "não é IA", então o título se apoia só no LSTM, descrito em poucas frases.
- **A, C, F e G:** valorizam a arquitetura híbrida.

### 3.4 Edge vs. fog (D, isolado)
A inferência ocorre no `Raspberry Pi`, o que caracteriza *fog* (gateway local). Só seria *edge* se houvesse inferência embarcada no `ESP32`.

## 4. Alegações e terminologia
- **Alegações a moderar** (B, E, F, G):
  - *"reliable virtual caregiver"*;
  - redução de internações;
  - *"lower overall cost"*;
  - *"improve quality of life"*;
  - *"clinical benchmarks"*.

  Uma simulação testa integração e latência, mas não segurança ou eficácia clínica. Apresente esses pontos como benefícios potenciais de longo prazo. Descreva o sistema como apoio e notificação a cuidadores humanos.
- **Termos a operacionalizar** (C): *"clinically meaningful"*, *"critical threshold"*, *"validation dataset"*.
- **Arritmia pelo `MAX30102`:**
  - PPG não substitui ECG;
  - falta algoritmo (picos, intervalos RR) e validação própria;
  - é preciso distinguir o que é medido do que é inferido (B, C, D, F).

## 5. Revisão de literatura

### 5.1 Diagnóstico
- **Baixa densidade:** 5 estudos e 7 referências, duas delas datasets citados só na Seção 4.3. Há um parágrafo por artigo, sem comparação, métricas, populações ou limitações.
- **Critérios de busca:** faltam critérios e período de busca, e não há tabela comparativa.
- **Desequilíbrio:** a Seção 5, de hardware, é bem mais detalhada que a Seção 3. Isso pesa numa disciplina de *Technical Writing* (E).
- **Lacuna da Seção 3.5:** é declaratória. Falta comparação com soluções existentes, como relógios com detecção de queda, `HealthyPi`, `BITalino` e telessaúde no Paquistão. Divergência: D a considera "maturidade argumentativa".
- **Desalinhamentos:**
  - `[2]` trata de *Medicare*/gestão administrativa: conferir a aderência ou substituir;
  - `[3]` usa câmera (`YOLOv5`), enquanto o projeto usa IMU. Falta o contraste:
    - câmera: cobertura visual, mas invasão de privacidade;
    - vestível: privacidade preservada (inclusive em espaços íntimos), mas depende de adesão e recarga.
- **Qualificações vagas** em `[3]` e `[4]`, sem métricas (precisão, sensibilidade, latência em ms, AUROC).
- **Sem respaldo bibliográfico:**
  - LSTM-AE em séries fisiológicas;
  - TinyML;
  - `ESP32`/MQTT;
  - Kalman/PPG;
  - justificativa do LSTM frente a métodos mais simples (C).

### 5.2 Auditoria bibliográfica
- Conferir autores, títulos, periódicos, volumes, páginas e DOIs de **todas** as referências.
- Atenção especial a `[4]` e `[5]`. `[5]` está num periódico de AVC/neurologia, o que gera desalinhamento temático.
- Conferir também as atribuições feitas nas Seções 3.2–3.4.
- Nenhuma avaliação presume que haja erro.

## 6. Hardware, sinais e comunicação

### 6.1 Arquitetura
A Figura 1 é texto entre colchetes. Não mostra onde os dados ficam armazenados, o que funciona offline nem como uma anomalia vira alerta.

### 6.2 Sensores
- **PPG (`MAX30102`):** é sensível a movimento e à baixa perfusão em idosos. Falta descrever:
  - a filtragem adaptativa/Kalman usando a IMU;
  - o cancelamento de luz ambiente;
  - a detecção de picos (ex.: **Pan-Tompkins adaptado [novo]**).

  Kalman e média móvel aparecem só na Tabela 4.
- **`DS18B20`:** falta definir o posicionamento, o contato térmico e a calibração da temperatura de pele para a central. Avaliar um sensor de baixo perfil (ex.: `MAX30205`) (G).
- **`MPU-6050`:** falta definir o posicionamento e o algoritmo:
  - limiar de magnitude/impacto/orientação [novo: orientação];
  - ou classificador separado;
  - ou o próprio autoencoder.

  Falta também como distinguir uma queda real de movimentos cotidianos.
- **Formato do vestível:** pulso, dedo, tórax ou cintura não estão definidos.
- **Itens transversais:** amostragem em $$\text{Hz}$$, calibração, sincronização `ESP32`–servidor, controle de qualidade e exclusão de segmentos.
- **HRV (A, D):** métricas como `RMSSD` ampliariam a capacidade diagnóstica sem custo de hardware.
- **Requisitos da Seção 5:**
  - faltam requisitos funcionais e não funcionais: precisão, disponibilidade, segurança, falha e **acessibilidade [novo]**;
  - faltam versões de protocolo, broker e bibliotecas DSP.

### 6.3 Enlace e energia — divergência preservada
- **A (alta prioridade):** o Wi-Fi contínuo ameaça a meta de 12 h com a `LiPo 2000 mAh`. Propõe BLE com o `Raspberry Pi` como gateway.
- **D:** pede BLE como *fallback* e análise de interferência em 2,4 GHz, perda de pacotes e latência com sinal fraco.
- **G:** "low-power" é impreciso sem *duty-cycle* ou *deep sleep*. Sugere explicitar `MQTTS`/TLS e o *buffer*.
- **F:** pede testes de perda de internet, desconexão e bateria baixa.
- **Buffer (A):** a RAM/Flash do `ESP32` é limitada para *buffers* longos. O *buffer* preserva o histórico, mas **não entrega alerta urgente** durante uma queda de rede (F).
- **Autonomia (D):** 12 h podem ser insuficientes para vigilância noturna, **quando eventos cardiorrespiratórios ocorrem com frequência durante o sono [novo]**. Falta plano de recarga ou troca, ou **bateria auxiliar [novo]**, e faltam as condições de teste.

## 7. IA, dados e validação

### 7.1 Pipeline
- **LSTM-AE:** descrito em duas frases. Faltam:
  - camadas, janela, amostragem e atributos;
  - função de perda, taxa de aprendizado e *early stopping*;
  - tratamento de dados ausentes e de desequilíbrio de classes;
  - escolha do percentil (ex.: curva ROC);
  - como os dados "normais" serão obtidos e confirmados;
  - definição de normalidade e de anomalia (B, C).
- **Integração regras × LSTM:** não está definido se é cascata, votação ou exclusão mútua, nem quando um aviso vira alerta crítico (D, F).

### 7.2 Datasets
- **Domínio diferente do cenário de uso:** `MIMIC-III` é de UTI e `UCI HAR` é reconhecimento de atividade, que não é queda. Nenhum dos dois é de idosos com vestível em casa.
- **Faltam:** mapeamento de variáveis, reamostragem e *domain adaptation*/*transfer learning*. Isso não inviabiliza as bases, mas exige justificativa (F).
- **Também faltam:** origem, tamanho, rótulos, quem rotula e o que conta como caso positivo ou negativo (B, C).
- **"Dados coletados na validação":** é ambíguo se servem para treino, ajuste ou teste. Separe as funções e use divisão por participante ou sessão (*leave-one-subject-out*, D) para evitar vazamento.
- **Comparações necessárias:** com regras simples, e análise de falsos positivos e falsos negativos (B, F).

### 7.3 Protocolo e métricas
- **Metas sem justificativa:** os 90%, 85% e 5 s não têm fundamentação, e não está definido:
  - o que é um evento positivo;
  - a unidade de análise: leitura, janela ou episódio. Por janela, o sistema pode parecer bom e ainda gerar avisos repetidos (F);
  - onde se mede a latência: aceitação pela API `Twilio` ou entrega no aparelho.
- **Desenho experimental:** faltam amostra e perfil (estudantes ou idosos), duração e cenário.
- **Instrumentos de referência [novo: exemplos]:** oxímetro certificado, termômetro clínico e ECG.
- **Métricas complementares:**
  - valor preditivo positivo (VPP);
  - falsos alertas por pessoa/dia;
  - eventos perdidos por tipo;
  - atraso de detecção;
  - dados ausentes;
  - desempenho por participante e por grupo.
- **Limites da simulação:** declare o que a simulação demonstra (transmissão, latência, perda de pacotes) e o que ela **não valida** (B).

## 8. Alertas, privacidade e ética

### 8.1 Alertas e usabilidade
- **Fadiga de alarmes:** a proposta cita falsos alarmes (Jiang), mas não define:
  - janela de confirmação e deduplicação;
  - prioridade;
  - confirmação de recebimento (*ack*), retentativa e escalonamento;
  - o que fazer se o alerta não for entregue ou atendido;
  - quem recebe cada tipo de alerta (C).
- **Usabilidade:**
  - fontes grandes, alto contraste e alerta sonoro;
  - comunicação da incerteza das medições;
  - *System Usability Scale* (A);
  - pesquisa com idosos e cuidadores sobre conforto e recarga (F).
- **Interoperabilidade:** `HL7`/`FHIR`, relevante se profissionais de saúde forem usuários (E).

### 8.2 Privacidade e segurança
- Classificar o risco de privacidade como "Low" não está justificado.
- `MQTTS`/TLS entre `ESP32` e `Mosquitto` não aparece na Seção 5.2.
- O SMS do `Twilio` não tem criptografia ponta a ponta.
- **Faltam:**
  - dados identificáveis coletados;
  - acesso ao painel e **autenticação [novo]**;
  - gestão de chaves;
  - conteúdo mínimo das mensagens e pseudonimização;
  - retenção e exclusão.
- **Sugestão de D:** aprendizado federado ou outras técnicas de preservação de privacidade.

### 8.3 Ética e regulação — divergência preservada
- **Ausências:**
  - aprovação de comitê de ética (IRB/ERC);
  - consentimento, inclusive de pessoas com limitações cognitivas;
  - responsabilidade por falha de resposta a alertas;
  - enquadramento como dispositivo médico/SaMD no Paquistão.
- **Leituras divergentes:**
  - **D e E:** a aprovação ética é imperativa antes de qualquer coleta;
  - **F:** o texto não esclarece se haverá coleta com humanos;
  - **A e G:** a exigência está ligada à validação com idosos;
  - **[novo]:** a aprovação é obrigatória se houver voluntários na Fase 6. Se forem só simulações da equipe, declare isso como limitação.
- **Condição (B):** se houver participantes idosos, supervisão clínica, equipamento de referência ou aprovação ética, explicite. Isso altera a viabilidade da validação.
- **Limiares clínicos (D):** não citam diretrizes (`ESC`, `GOLD`).

## 9. Orçamento
- **Contradição:**
  - a meta é custo unitário abaixo de `PKR 15.000`, mas o total é `PKR 31.000`;
  - o `Raspberry Pi 4` sozinho custa `PKR 18.000`;
  - o nó vestível (`1.000 + 3.500 + 2.500 + 3.000`) custa `PKR 10.000`; somado ao `Pi`, dá `PKR 28.000`.
- **Hipóteses de conciliação:**
  - **C:** separar a infraestrutura compartilhada de desenvolvimento;
  - **D e G:** gateway fixo compartilhado por residência ou entre residentes, com a meta valendo só para o nó;
  - **G:** usar borda mais barata (`Pi Zero 2 W`) ou inferência no `ESP32`.
- **Ação:** separar vestível, gateway, peças sobressalentes e custos recorrentes, e distinguir prototipagem de custo marginal de produção.
- **Custos omitidos:** SMS do `Twilio` e conectividade. O encapsulamento precisa ser detalhado (ver I.3).

## 10. Cronograma e riscos
- **Itens ausentes da Tabela 2:**
  - PCB (esquemático, layout, fabricação e soldagem);
  - montagem do *smart-home* simulado;
  - testes contra *benchmarks*;
  - análise de custo unitário;
  - testes-piloto e de usabilidade.
- **Execução linear:** um atraso de hardware comprime a Fase 3. Recomenda-se:
  - antecipar testes de medição e transmissão;
  - paralelizar ML/datasets e o painel `React`;
  - separar atividades de entregáveis;
  - marcar a transição de semestre (ex.: Semana 16);
  - vincular os papéis às fases.
- **Tabela 4:** faltam impacto, teste das mitigações e risco residual. Deve ganhar texto introdutório na Seção 9.

## 11. Apresentação formal
- A Tabela 3 aparece antes do título da Seção 8.
- A Seção 9 está vazia.
- A Tabela 4 corta a Conclusão em *"healthcare / infrastructure"*.
- Os números de registro na capa têm caixa inconsistente.
- A página 2 do PDF tem `ii` no topo e `i` no rodapé.
- A página 11 está em branco.
- A Figura 1 é um *placeholder*.
- A estrutura geral e o sumário são adequados (B, E).

## 12. Temas para a literatura
Selecione as fontes por relevância e qualidade (B). Faixas sugeridas: 10–15 referências (E), 15–25 (D), 10–25 (consolidação).

1. **Soluções comparáveis:** população, sensores, falsos alarmes, custo e dependência de internet. Incluir `HealthyPi` e `BITalino`.
2. **Metrologia de sensores:** PPG vs. ECG; artefatos, inclusive em Parkinson; temperatura de pele vs. central; uso prolongado; ergonomia geriátrica.
3. **DSP:** filtragem adaptativa, *detrending*, picos PPG/RR e HRV.
4. **Quedas por IMU** em condições realistas, comparadas com visão computacional.
5. **ML/TinyML:**
   - LSTM-AE, calibração do percentil e quantização em `TF Lite`;
   - *domain shift*, *leave-one-subject-out*, vazamento de dados;
   - desequilíbrio de classes, explicabilidade e comparação com limiares.
6. **Anomalia vs. previsão clínica:** desvio estatístico, evento já ocorrido e risco futuro.
7. **Fadiga de alarmes e métricas de alerta.**
8. **Privacidade e normas:**
   - *federated learning*;
   - `IEC 60601-1`, `ISO 810601-2` (a verificar), `ISO/IEEE 11073` e *SaMD*;
   - diretrizes `ESC`, `AHA` e `GOLD`;
   - HCI para idosos;
   - dados do Paquistão.
9. **Tipos de fonte:** revisões sistemáticas, estudos de validação de sensores, documentação dos datasets e guias metodológicos.

## 13. Plano de ação priorizado

**Alta prioridade**
1. **Delimitar o escopo e os objetivos** e montar a matriz Objetivo → Método → Entregável → Métrica → Teste. Divergência:
   - **B:** núcleo em aquisição e transmissão, com predição como trabalho futuro;
   - **F:** predição só com desfecho, horizonte e dados;
   - **E e G:** manter a arquitetura integrada e melhorar a especificação.
2. **Separar protótipo técnico de validação clínica.**
3. **Definir protocolo e métricas antes do treino.**
4. **Especificar IA, quedas e dados.**
5. **Revisar as alegações dos sensores** e definir critérios de alerta (B).
6. **Reconciliar o orçamento.**
7. **Corrigir diagramação, capa e paginação.**
8. **Ordem de D:** IA (P1), orçamento (P2), seção ELSI (P3), fadiga de alarmes (P4).

**Média prioridade**
9. Protocolo de coleta.
10. Enlace sem fio: BLE (A) **ou** Wi-Fi otimizado (G), com teste de 12 h.
11. Filtragem PPG.
12. Governança de alertas, segurança e privacidade.
13. Ética, *System Usability Scale* e testes-piloto.
14. Cronograma, riscos, requisitos e Figura 1.
15. Revisão da literatura. A prioridade diverge: alta (E), média (B, C), baixa (G), **baixa/média nos derivados [novo]**.
16. Limites clínicos do sistema.
17. Auditoria das referências e reavaliação de `[2]`.

**Baixa prioridade / condicionado**
18. Comparação com soluções comerciais.
19.
