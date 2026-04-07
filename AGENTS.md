# FocoFlow MVP - Documentação do Projeto

## Visão Geral

SaaS de educação minimalista, seguro e altamente motivador para estudantes com dificuldade de foco (TDAH).

## Comandos de Execução

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Linting
npm run lint
```

## Variáveis de Ambiente (.env.local)

```env
NEXT_PUBLIC_SUPABASE_URL=https://ivrutvkmnndfcfvjeswc.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_mfoHxnbbarP4cSgHe0RoiQ_9wXwSaaw
GEMINI_API_KEY=
```

## Estrutura do Projeto

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── layout.tsx                  # Root layout com fonts
│   ├── globals.css                 # Tailwind + variáveis de cor
│   ├── auth/
│   │   ├── login/page.tsx          # Login com email + Google
│   │   ├── signup/page.tsx         # Cadastro
│   │   └── callback/page.tsx       # Callback OAuth
│   ├── dashboard/
│   │   ├── layout.tsx              # Sidebar + navegação
│   │   └── page.tsx               # Dashboard principal
│   ├── chat/page.tsx               # Tutor IA
│   ├── missions/
│   │   ├── page.tsx               # Lista de missões
│   │   └── new/page.tsx           # Criar missão
│   └── sos/page.tsx                # Modo SOS (emergência)
├── components/                     # Componentes reutilizáveis
├── lib/
│   ├── supabase-client.ts          # Cliente Supabase client-side
│   ├── supabase.ts                 # Cliente Supabase server-side
│   ├── gemini.ts                   # Integração Gemini
│   └── utils.ts                    # Utilitários (cn)
├── actions.ts                      # Server Actions
└── middleware.ts                   # Proteção de rotas
```

## Paleta de Cores TDAH-Friendly

| Variável | Cor | Uso |
|----------|-----|-----|
| `--color-bg-primary` | #F5F3EE | Fundo principal (Cool Linen) |
| `--color-bg-secondary` | #EAF1F6 | Fundo secundário (Mist Blue) |
| `--color-text-primary` | #2F3E4E | Texto principal (Deep Blue-Gray) |
| `--color-text-auxiliary` | #4A6A85 | Texto auxiliar (Slate Blue) |
| `--color-accent` | #D4A24C | Destaque (Muted Amber) |
| `--color-mission-card` | #EEF3EF | Cards de missão |
| `--color-mission-border` | #6B86A5 | Bordas |
| `--color-xp-bar` | #5E7461 | Barra de XP (Verde Musgo) |

## Tipografia

- **Inter**: UI do sistema
- **Lexend**: Conteúdos de estudo (leitura otimizada para TDAH)

## Autenticação

- **Provedor**: Supabase Auth
- **Métodos**: Email/senha + Google OAuth
- **Proteção**: Middleware Next.js
- **RLS**: Row Level Security ativo em todas as tabelas

## Banco de Dados (Supabase)

### Tabelas

1. **profiles** - Perfil do usuário (xp, level, interests, is_premium)
2. **missions** - Missões diárias/semanais
3. **study_logs** - Logs de estudo
4. **tutor_conversations** - Histórico do chat com IA

### Políticas RLS

- Dados privados por usuário (apenas owner pode ver)
- Profiles visíveis publicamente (somente username)

## Funcionalidades

### Dashboard de Missões
- Grid de cards com progresso de XP
- Barra de progresso em Verde Musgo
- Missões priorizadas por urgência

### Chat do Tutor
- Sidebar 20% à esquerda (herdada do layout)
- Bolhas: IA (#EAF1F6) | Usuário (#FFFFFF)
- Histórico persistido no banco

### Motor de IA (Gemini 1.5 Flash)
- Técnica de Ancoragem de Conhecimento
- Analogias baseadas em interesses do usuário
- Respostas curtas e diretas (otimizadas para TDAH)

### Modo SOS
- Para provas em 3 dias ou menos
- Princípio de Pareto (80/20)
- Lista tópicos prioritários automaticamente

### Cronograma Adaptativo
- Sistema de metas automáticas
- Recalcula baseado no progresso

## Schema SQL

O arquivo `supabase_schema.sql` contém:
- Criação de todas as tabelas
- Políticas RLS
- Triggers para autoprovisionamento de perfis
- Índices para performance