# FocoFlow MVP - Contexto Completo Para Analise por IA

## 1. Resumo Executivo

Este projeto e um SaaS educacional minimalista chamado **FocoFlow**, pensado para estudantes com dificuldade de foco, especialmente TDAH, universitarios, concurseiros e autodidatas.

A proposta central nao e ser apenas um "portal de estudos", mas um **Navegador de Atencao**:

- reduzir a carga cognitiva de decidir o que estudar
- guiar o usuario para o proximo passo
- transformar estudo em blocos curtos e claros
- usar a tecnica de Feynman para consolidacao
- manter motivacao por XP, missao, revisao e progresso visivel

O produto hoje ja possui:

- autenticacao com Supabase
- dashboard com foco em uma unica missao
- tutor contextualizado com historico
- memorizacao estilo Feynman
- logs de estudo
- modo SOS
- navegacao mais suave entre paginas
- estrutura inicial de grupos de estudo/trabalho

## 2. Stack e Arquitetura

### Frontend

- Next.js 16 com App Router
- React 19
- Tailwind CSS 4
- Lucide React

### Backend

- Supabase Auth
- Supabase Postgres
- RLS nas tabelas principais
- Server Actions em Next.js

### IA

- Gemini via `@google/generative-ai`
- Uso principal em:
  - geracao de missao
  - cronograma adaptativo
  - tutor Feynman
  - analise de explicacao do aluno

## 3. Estrutura Principal do Projeto

### Rotas principais

- `/`
  - landing page
- `/auth/login`
  - login email/senha + Google
- `/auth/signup`
  - cadastro
- `/auth/callback`
  - callback OAuth
- `/dashboard`
  - painel principal
- `/missions`
  - lista de missoes
- `/missions/new`
  - criacao de missao
- `/chat`
  - tutor contextualizado
- `/sos`
  - modo emergencia para prova
- `/groups`
  - salas de estudo/trabalho em grupo

### Arquivos centrais

- `src/actions.ts`
  - server actions do app
- `src/app/dashboard/dashboard-focus-screen.tsx`
  - dashboard principal
- `src/components/focus-mission-control.tsx`
  - controle da missao atual
- `src/app/chat/contextual-chat-screen.tsx`
  - chat Feynman contextualizado
- `src/lib/learning.ts`
  - logica de memoria e revisao
- `src/app/dashboard/minimal-app-shell.tsx`
  - shell da area logada
- `src/components/sidebar-nav-link.tsx`
  - links ativos na navegacao
- `src/components/page-transition.tsx`
  - transicao entre paginas
- `supabase_schema.sql`
  - schema atual do banco

## 4. Fluxos Internos Atuais

### 4.1. Fluxo de Autenticacao

1. Usuario entra por email/senha ou Google.
2. Supabase autentica.
3. Middleware/protecao impede acesso a rotas privadas sem sessao.
4. Usuario autenticado entra no dashboard.

Observacao:
- login Google pode falhar com `redirect_uri_mismatch` se o painel do Google Cloud / Supabase nao estiver configurado corretamente.

### 4.2. Fluxo do Dashboard

Arquivo principal:
- `src/app/dashboard/dashboard-focus-screen.tsx`

Ao abrir o dashboard:

1. busca perfil do usuario
2. busca missoes ativas
3. busca logs de estudo
4. busca memorias Feynman
5. calcula:
   - proxima missao
   - minutos estudados hoje
   - media de sessao
   - revisoes urgentes
   - topicos relacionados
   - XP e progresso
6. monta a tela com foco em uma unica acao principal

### 4.3. Fluxo da Missao

Arquivo principal:
- `src/components/focus-mission-control.tsx`

Fluxo:

1. usuario ve a proxima missao
2. faz check-in de energia
3. sistema adapta foco e pausa
4. usuario inicia sprint
5. entra overlay de deep work
6. ao terminar:
   - salva log de estudo
   - opcionalmente salva reflexao Feynman
   - opcionalmente conclui missao

### 4.4. Fluxo do Tutor Feynman

Arquivo principal:
- `src/app/chat/contextual-chat-screen.tsx`

Fluxo:

1. carrega conversa persistida
2. busca perfil e interesses
3. busca missoes ativas
4. busca logs recentes
5. busca memorias Feynman
6. monta um `studyContext`
7. envia perguntas para `chatWithAI` em `src/actions.ts`
8. salva a conversa em `tutor_conversations`

Problema atual importante:
- quando a Gemini falha, o usuario recebe:
  - "Desculpe, o servico esta temporariamente indisponivel. Tente novamente em instantes."
- ainda falta um fallback local inteligente para impedir indisponibilidade total do tutor

### 4.5. Fluxo de Memoria Feynman

Arquivos principais:
- `src/actions.ts`
- `src/lib/learning.ts`

Fluxo:

1. usuario explica o que entendeu
2. `saveFeynmanMemory` analisa a explicacao
3. sistema salva:
   - resumo simplificado
   - lacunas
   - topicos relacionados
   - prompts de pratica
   - score de dominio
   - proxima revisao
4. dashboard e chat passam a usar isso como memoria ativa

### 4.6. Fluxo de Missoes

Arquivos principais:
- `src/app/missions/missions-screen.tsx`
- `src/actions.ts`

Fluxo:

1. usuario cria missao ou usa geracao assistida
2. sistema salva em `missions`
3. lista ordena por prioridade/urgencia
4. dashboard puxa a missao mais importante

### 4.7. Fluxo SOS

Arquivo:
- `src/app/sos/page.tsx`

Fluxo:

1. usuario informa materia, data e topicos
2. sistema aplica principio de Pareto
3. gera plano emergencial minimalista

### 4.8. Fluxo de Grupos

Arquivos principais:
- `src/app/groups/groups-screen.tsx`
- `src/lib/groups.ts`
- `src/actions.ts`
- `supabase_schema.sql`

Fluxo atual:

1. usuario cria uma sala
2. define:
   - nome
   - foco
   - descricao
   - modo (`study` ou `work`)
3. sistema gera codigo de acesso
4. salva owner em membros
5. opcionalmente registra convites por nome/label
6. outro usuario entra com o codigo

Status:
- o fluxo de UI e actions existe
- o schema de grupos foi adicionado ao SQL
- e necessario aplicar o SQL no Supabase para a feature funcionar no banco real

## 5. Modelo de Dados Atual

### Ja existentes

- `profiles`
  - dados do usuario, XP, level, interesses
- `missions`
  - missoes de estudo
- `study_logs`
  - registros de estudo
- `tutor_conversations`
  - historico do chat
- `learning_memories`
  - memoria Feynman e revisoes

### Adicionados para grupos

- `study_groups`
  - salas
- `study_group_members`
  - membros da sala
- `study_group_invites`
  - convites preparados

## 6. Experiencia de Navegacao Atual

Melhorias recentes implementadas:

- transicao visual entre paginas
- loading global no App Router
- links laterais com estado ativo
- shell mais clean e estavel

Arquivos:

- `src/components/page-transition.tsx`
- `src/components/sidebar-nav-link.tsx`
- `src/app/loading.tsx`
- `src/app/layout.tsx`
- `src/app/dashboard/minimal-app-shell.tsx`

## 7. O Que Ja Esta Bom

- proposta de produto clara
- dashboard orientado a foco unico
- tecnica de Feynman integrada ao estudo
- logs + memoria + revisao fazem sentido entre si
- design mais leve que o inicio do projeto
- navegacao mais fluida entre paginas
- build e lint conseguem fechar quando o lock da `.next` nao interfere

## 8. Principais Gaps e Pendencias

### Criticos

1. **Tutor Feynman instavel**
- se a Gemini falha, o tutor cai em mensagem generica
- falta fallback local robusto

2. **Dependencia operacional de provider externo**
- chat, cronograma e geracao de missao dependem da chave Gemini
- sem fallback forte, experiencia quebra

3. **Groups dependem de SQL aplicado**
- UI existe, mas sem migracao no Supabase a feature nao fecha ponta a ponta

### Importantes

4. **Upload de imagem/arquivo ainda nao implementado**
- o usuario pediu isso
- ainda falta no chat

5. **Conhecimento externo no tutor ainda nao operacional**
- foi pedido que o tutor tivesse conhecimento externo
- isso ainda nao foi consolidado em producao

6. **Texto/encoding inconsistente em algumas telas**
- ha trechos com acentuacao quebrada em partes do codigo/textos

7. **Warning de deprecacao do middleware**
- o build mostra:
  - `The "middleware" file convention is deprecated. Please use "proxy" instead.`

### Evolucao de produto

8. **Grupos ainda sao MVP**
- sem chat da sala
- sem sessao coletiva com timer
- sem presenca em tempo real
- sem metas compartilhadas
- sem tarefas colaborativas

9. **Loop de habito ainda incompleto**
- faltam notificacoes reais
- faltam gatilhos automaticos
- faltam lembretes inteligentes recorrentes

10. **Tutor proativo ainda pode crescer**
- check-in automatico mais forte
- leitura de contexto de arquivos/fotos
- sugestao ativa de revisao com base em calendario real

## 9. Problemas Recentes e Descobertas

### Build

O build falhava repetidamente por lock em `.next`.

Causa identificada:
- processos `next dev` / `node` ainda rodando no mesmo workspace

Resultado final:
- apos encerrar processos do projeto e limpar `.next`, o build passou

### Build warning ainda existente

- warning de `middleware` -> `proxy`

### Feynman

O principal problema funcional atual relatado pelo usuario:

- tutor responde:
  - "Desculpe, o servico esta temporariamente indisponivel. Tente novamente em instantes."

Hipotese mais provavel:
- falha do provider Gemini
- ambiente publicado sem variavel correta
- erro de rede/provider sem fallback local no `chatWithAI`

## 10. Estado Atual do Chat Feynman

Hoje o `chatWithAI`:

- monta historico
- injeta interesses
- injeta contexto de estudo
- chama Gemini 1.5 Flash
- retorna texto simples

Limites atuais:

- nao usa anexos
- nao usa grounding externo confiavel em producao
- nao retorna fontes
- nao faz fallback local baseado em memoria/logs
- cai em mensagem generica quando a IA falha

## 11. Melhorias Recomendadas em Ordem

### Prioridade 1

Resolver de vez o tutor Feynman:

- implementar fallback local em `chatWithAI`
- usar `studyContext`, logs e memorias para montar respostas uteis sem Gemini
- diferenciar erros:
  - missing api key
  - rate limit
  - provider offline
  - resposta vazia

### Prioridade 2

Terminar a feature de grupos:

- aplicar SQL no Supabase
- validar criacao e entrada com codigo
- mostrar salas no dashboard com mais destaque

### Prioridade 3

Adicionar analise de arquivo/foto:

- upload no chat
- PDF/imagem/texto
- resumo, explicacao, extração de topicos e perguntas Feynman

### Prioridade 4

Melhorar colaboracao em grupo:

- timer compartilhado
- quadro de metas da sala
- checklist do trabalho
- status de membros

### Prioridade 5

Evoluir o loop de habito:

- notificacoes
- lembretes por nivel/XP
- revisao automatica por agendamento

## 12. Arquivos Mais Importantes Para Revisao por Outra IA

### Core de produto

- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/src/actions.ts`
- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/src/lib/learning.ts`
- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/src/lib/attention.ts`

### Dashboard e foco

- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/src/app/dashboard/dashboard-focus-screen.tsx`
- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/src/components/focus-mission-control.tsx`
- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/src/app/dashboard/minimal-app-shell.tsx`

### Tutor

- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/src/app/chat/contextual-chat-screen.tsx`
- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/src/app/chat/chat-screen.tsx`

### Missoes e SOS

- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/src/app/missions/missions-screen.tsx`
- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/src/app/sos/page.tsx`

### Grupos

- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/src/app/groups/groups-screen.tsx`
- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/src/lib/groups.ts`

### Infra e banco

- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/supabase_schema.sql`
- `C:/Users/welli/OneDrive/Documentos/APP_ESTUDOS_MVP/src/middleware.ts`

## 13. Pedido de Analise Sugerido Para Outra IA

Voce pode enviar este projeto para outra IA pedindo algo como:

> Analise este projeto como produto e como arquitetura. Identifique:
> 1. gargalos do fluxo do usuario
> 2. problemas de estabilidade do tutor Feynman
> 3. lacunas entre a proposta de "Navegador de Atencao" e a implementacao atual
> 4. melhorias de UX e arquitetura
> 5. roadmap priorizado para tornar o produto realmente utilizavel em producao

## 14. Resumo Final

O projeto ja tem um nucleo muito promissor:

- identidade clara
- proposta forte
- fluxo de estudo orientado a foco
- boa base de dados
- IA integrada em varios pontos

O que mais falta agora nao e "mais tela", e sim **confiabilidade e profundidade do fluxo principal**:

- tutor Feynman nunca deveria ficar indisponivel
- grupos precisam fechar ponta a ponta
- anexos e conhecimento externo precisam entrar no fluxo real
- o sistema precisa agir mais como tutor operacional e menos como interface bonita

