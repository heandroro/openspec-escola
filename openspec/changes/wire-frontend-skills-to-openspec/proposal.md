## Why

Este repositório já tem quatro skills de frontend instaladas (`react-patterns`, `frontend-design`, `react-testing`, `react-native-patterns` — documentadas em `README.md`, "Skills instaladas"), mas nenhuma conexão com o fluxo do OpenSpec: nada indica, na hora de planejar ou implementar uma change de frontend, que essas skills existem ou quando consultá-las. Ainda não existe nenhum app de frontend neste repositório — esta change registra a convenção agora, antes de existir trabalho de frontend de verdade, no mesmo espírito da guidance de CI escrita já prevendo "fácil de estender quando outros apps existirem".

## What Changes

- `operations.apply.guidance` em `openspec/config.yaml` ganha uma nova entrada (mantendo a já existente sobre branch+PR): ao implementar código de frontend, seguir `react-patterns` e `frontend-design`; testes de componentes seguem `react-testing`; código Expo/React Native segue `react-native-patterns`.
- `rules.design` (seção do `config.yaml` ainda não usada neste projeto) ganha uma regra: para changes de frontend, `design.md` deve referenciar explicitamente decisões de `react-patterns` (ex. árvore de decisão de state management, limites server/client) e `frontend-design` (direção estética) ao justificar arquitetura de UI.
- `AGENTS.md` ganha uma linha curta apontando pra essa convenção — sem duplicar a lista de skills (já no README) nem o texto da guidance (fica só no `config.yaml`).

## Capabilities

### New Capabilities

(nenhuma)

### Modified Capabilities

(nenhuma)

Esta change declara `skip_specs: true`. Diferente de `adopt-pr-workflow` (que tinha uma parte com comportamento real verificável — branch protection), esta change é inteiramente convenção de processo: orientar quais skills consultar durante implementação é seguido por julgamento do agente, não é comportamento observável do Sistema Escolar. Nenhuma capability precisa de delta spec, nem parcialmente.

## Impact

- **Afetado:** `openspec/config.yaml` (`operations.apply.guidance`, `rules.design`), `AGENTS.md`.
- **Fora de escopo:** criar o app de frontend em si (`apps/web` ou `apps/mobile`) — change futura separada, ainda não proposta. Esta change só prepara o terreno de convenção.
