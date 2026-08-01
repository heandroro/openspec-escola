## Context

`openspec/config.yaml` já tem duas seções de guidance em uso, ambas verificadas nesta sessão via `openspec instructions <artifact|apply|archive> --change "<name>" --json`: `operations.apply.guidance` (convenção de branch+PR, `adopt-pr-workflow`) e `operations.archive.guidance` (doc-sync, `sync-repo-docs-on-archive`). A seção `rules` (per-artifact) existe no arquivo só como comentário de exemplo — nunca foi usada de verdade neste projeto. Ver `proposal.md` - Why para a motivação.

## Goals / Non-Goals

**Goals:**
- Uma change de frontend futura, ao chegar em `/opsx:apply`, já encontra orientação de quais skills seguir — sem precisar redescobrir que elas existem.
- Uma change de frontend futura, ao escrever `design.md`, já é lembrada de fundamentar decisões de UI nas skills certas.
- Verificar que as duas guidances aparecem corretamente via `openspec instructions`, mesmo padrão de rigor já aplicado às guidances anteriores.

**Non-Goals:**
- Criar o app de frontend em si (ver proposal.md - Impact).
- Cobrir `coding-standards` (já é cross-project, não específica de frontend) ou `technical-documentation` (já tem seu próprio gancho em `operations.archive.guidance`).
- Definir agora qual das duas plataformas (web/mobile) vem primeiro — isso é decisão da change de frontend em si, não desta.

## Decisions

**Texto exato de `operations.apply.guidance` (nova entrada, mantendo a existente):**
> "Ao implementar código de frontend, siga `react-patterns` e `frontend-design`; testes de componentes seguem `react-testing`; código Expo/React Native segue `react-native-patterns`."

**Texto exato de `rules.design` (seção nova em uso pela primeira vez):**
> "Para changes de frontend, referencie decisões de `react-patterns` (ex. árvore de decisão de state management, limites de componente server/client) e `frontend-design` (direção estética) ao justificar arquitetura de UI."

**Por que `rules.design` e não `rules.proposal` ou `rules.tasks`.**
Decisões de arquitetura de UI (state management, limites de componente, direção estética) são exatamente o tipo de conteúdo que já vive em `design.md` nas changes deste projeto (ver `Decisions` de qualquer change arquivada) — `proposal.md` é sobre o quê/por quê, `tasks.md` é checklist de execução. `design.md` é onde a justificativa técnica mora.

**`AGENTS.md` ganha um ponteiro, não uma cópia.**
Uma linha na seção "Onde as coisas vivem" ou próxima, algo como: "Convenções de skills de frontend (quando/quais consultar) vivem em `openspec/config.yaml` (`operations.apply.guidance`, `rules.design`)." Sem repetir a lista de skills (já em `README.md`) nem o texto das guidances (só em `config.yaml`) — mesmo princípio de "autor uma vez" já seguido no resto do arquivo.

## Risks / Trade-offs

- [Risco] Guidance consultiva, sem enforcement — uma change de frontend futura pode simplesmente não seguir → Mitigação: nenhuma estrutural, mesma limitação já reconhecida em `sync-repo-docs-on-archive` e `adopt-pr-workflow` (a parte de convenção). O ponteiro em `AGENTS.md` reforça em sessões futuras.
- [Trade-off] `rules.design` sendo genérico ("para changes de frontend") em vez de escopado por path (`apps/web/**`) significa que o agente decide, na hora de escrever `design.md`, se a change é "de frontend" ou não — não há verificação automática. Aceito: o mesmo padrão consultivo já usado em toda guidance deste projeto até aqui.

## Migration Plan

Mudança aditiva, só configuração e documentação:
1. Adicionar a nova entrada em `operations.apply.guidance`.
2. Adicionar `rules.design` (primeira vez que essa seção é usada).
3. Adicionar o ponteiro em `AGENTS.md`.
4. Verificar via `openspec instructions apply --change "wire-frontend-skills-to-openspec" --json` e `openspec instructions design --change "wire-frontend-skills-to-openspec" --json` que as duas guidances aparecem corretamente.

Rollback: reverter o commit — nenhum código ou estado persistido envolvido.
