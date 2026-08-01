## Context

`apps/api` já implementa sessão via cookie httpOnly (`escola_session`, ver `auth.routes.ts`/`session.middleware.ts`) e expõe REST para ano letivo, turma, aluno e matrícula — nenhuma rota nova é necessária para esta change (ver proposal.md). Não existe ainda nenhum app de frontend; `apps/web` nasce do zero.

Um protótipo visual (HTML/CSS estático) já foi construído e ajustado iterativamente com o usuário, cobrindo as 5 telas do escopo (login, painel, turmas, alunos, matrícula/transferência): esquema de 3 superfícies (moldura de navegação, área de conteúdo, cartões de destaque), carimbos de status (ativa/encerrada/sem matrícula) e uma linha de margem como elemento de assinatura visual. Esse protótipo é a referência de layout e hierarquia visual para a implementação — não um componente a ser embutido literalmente.

Decisões de stack já registradas em `openspec/config.yaml` e no histórico do projeto: Next.js, Server Components + Server Actions sem React Query/SWR, tipos duplicados entre API e web (não compartilhados nem gerados nesta fase).

## Goals / Non-Goals

**Goals:**
- Estrutura inicial de `apps/web` (Next.js, App Router) com as 5 telas de `frontend-web` (specs desta change)
- Autenticação end-to-end contra `apps/api`, repassando o cookie de sessão entre navegador e API
- Tradução do protótipo visual (hierarquia de superfícies, carimbos de status, navegação persistente) para componentes reais, sem depender de um design system externo

**Non-Goals:**
- Frontend mobile (Expo/React Native) — fase futura
- Pacote de tipos compartilhado ou gerado a partir dos schemas Zod da API — fase futura
- Diferenciação de UI por perfil de usuário (Secretaria/Coordenação/Professor) — `Usuario` ainda não tem campo de perfil no modelo de dados da API; navegação é única para qualquer usuário autenticado nesta fase
- Novas rotas ou mudanças de contrato em `apps/api`

## Decisions

**Server Components + Server Actions, sem biblioteca de data fetching client-side.**
Por [react-patterns](../../../../.claude/skills/react-patterns): as 5 telas são leituras e mutações sequenciais simples (listar, matricular, transferir), sem necessidade de cache client-side, atualização otimista ou revalidação em background — o caso de uso não justifica a complexidade de React Query/SWR. Cada tela busca dados no servidor (Server Component) e mutações passam por Server Actions que chamam `apps/api` diretamente. Nenhuma das 5 telas do protótipo exige estado client-only, então a expectativa é zero (ou quase zero) componentes marcados `'use client'` nesta entrega.

**Sessão repassada via cookie, não via header custom.**
`apps/api` já seta e lê o cookie httpOnly `escola_session`. Server Components/Actions em `apps/web` leem esse cookie da requisição recebida (via `cookies()` do Next.js) e o repassam manualmente nas chamadas `fetch` a `apps/api`; no login, o `Set-Cookie` da resposta da API é repassado ao navegador. Evita reimplementar sessão no lado do Next.js.

**Tipos duplicados manualmente em `apps/web`.**
Reafirma decisão já registrada: sem pacote compartilhado ou gerado nesta fase. Custo aceito é divergência silenciosa entre o shape real da API e o tipo espelhado em `apps/web` — mitigado observando o teste de contrato OpenAPI já existente em `apps/api` como referência ao escrever os tipos manualmente.

**Sistema visual do protótipo traduzido em tokens simples, não framework de UI.**
Por [frontend-design](../../../../.claude/skills/frontend-design): o motivo (moldura/tela/cartão, carimbos, linha de margem) validado no protótipo é reimplementado como CSS (ou CSS Modules) próprio da entrega, não uma lib de componentes de terceiros — mantém a identidade visual já aprovada sem introduzir uma dependência nova.

## Risks / Trade-offs

- [Risco] Sem campo de perfil no `Usuario`, não há como restringir/adaptar a navegação por papel → Mitigação: navegação idêntica para todo usuário autenticado nesta fase; revisitar se/quando houver requisito de RBAC.
- [Risco] Tipos duplicados podem divergir do schema real da API sem aviso automático → Mitigação: nenhuma automação nesta fase; tasks.md deve incluir conferência manual contra `apps/api/src/modules/*/,*.types.ts` ao implementar cada tela.
- [Risco] Ainda não há testes definidos para `apps/web` → Mitigação: tasks.md inclui ao menos um teste do fluxo crítico (login) usando [react-testing](../../../../.claude/skills/react-testing); CI de `apps/web` fica para uma change futura se o escopo crescer além disso.
