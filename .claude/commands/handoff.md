---
name: "Handoff"
description: "Consolida o estado atual do trabalho no AGENTS.md e prepara um resumo para compactar ou trocar de sessão"
allowed-tools: Bash(git log:*), Bash(git status:*), Bash(git branch:*), Bash(openspec list:*), Bash(gh pr list:*), Bash(gh pr view:*), Read, Edit
category: "Workflow"
tags: ["contexto", "handoff", "documentacao"]
---

Consolide o estado atual do trabalho no `AGENTS.md` e prepare um resumo de handoff.

**Este comando não dispara `/compact` nem qualquer outro slash command.** Isso não é possível no Claude Code: nenhum comando ou hook consegue invocar outro slash command. Não tente — apenas instrua o usuário a rodar `/compact` no final.

## Passos

### 1. Levantar o estado real

Rode estes comandos (todos read-only) e use a saída — não confie na memória da conversa:

```bash
git branch --show-current
git status --porcelain
git log --oneline -15
openspec list --json
gh pr list --state open --json number,title,headRefName
```

Se houver PR aberto, cheque também se está mesclável: `gh pr checks <n>` e `gh pr view <n> --json mergeable,mergeStateStatus`.

Para o histórico de changes concluídas, liste `openspec/changes/archive/`.

### 2. Reescrever apenas duas seções do AGENTS.md

Atualize **somente** `## Histórico de Alterações Recentes` e `## Próximos Passos Recomendados`, no final do arquivo.

**Não toque** nas seções curadas acima delas: `O projeto`, `Onde as coisas vivem`, `Ciclo de vida de uma change`, `Convenção skip_specs` e `Limites de comportamento para agentes`. Elas são conteúdo revisado à mão e não são geradas.

- **Histórico**: uma linha por change arquivada, com data e o que ela entregou em linguagem de comportamento (não de implementação). Ordem cronológica reversa. Mantenha curto — se a tabela passar de ~12 linhas, remova as mais antigas.
- **Próximos Passos**: o que está genuinamente pendente — change ativa com tasks abertas, PR aguardando decisão, trabalho já explorado mas ainda não proposto. Se não há nada pendente, diga isso explicitamente em vez de inventar sugestões.

Ambas as seções mantêm a nota de que são geradas por este comando.

### 3. Imprimir o resumo de handoff

No chat (não em arquivo), escreva um resumo estruturado e curto:

- **Onde parou** — a última coisa concluída e se foi verificada.
- **Estado do repo** — branch, working tree limpa ou não, PRs abertos.
- **Decisões em aberto** — o que depende de resposta do usuário.
- **Próximo passo concreto** — uma ação, não uma lista de opções.

Inclua o que uma sessão nova não conseguiria descobrir sozinha lendo o repo. Não repita o que já está no `AGENTS.md` ou no `README.md` — aponte para eles.

### 4. Fechar

Termine com:

> Handoff gravado no `AGENTS.md`. Rode `/compact` agora para liberar contexto mantendo esta sessão, ou `/clear` se for começar um assunto novo.

## Limites

- Não commitar. O usuário decide quando commitar (ver `AGENTS.md`).
- Não editar nenhum arquivo além do `AGENTS.md`.
- Não marcar tasks nem mexer em artefatos do OpenSpec — para isso existem os comandos `/opsx:*`.
