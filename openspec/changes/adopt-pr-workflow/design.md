## Context

Nenhuma branch protection existe hoje — verificado com `gh api repos/heandroro/openspec-escola/branches/main/protection`, retorna 404 "Branch not protected". O nome exato do check reportado pelo CI é `Test (apps/api)` (confirmado via `gh api .../commits/main/check-runs`), o mesmo nome já usado em `.github/workflows/ci.yml` (`name: Test (apps/api)` do job). O token do `gh` tem escopo `repo`, suficiente para configurar proteção via API. Ver `proposal.md` - Why para a motivação.

## Goals / Non-Goals

**Goals:**
- Toda change passa a ser implementada numa branch própria e submetida via pull request — hábito, não automação.
- Merge em `main` fica de fato bloqueado quando o check de testes falha ou está pendente — verificado empiricamente, não só configurado.
- Registrar a convenção em `AGENTS.md`/`config.yaml`, no mesmo padrão já usado para o doc-sync em `sync-repo-docs-on-archive`.

**Non-Goals:**
- Exigir aprovação de review de terceiros — projeto pessoal, um único mantenedor; exigir review criaria deadlock (ninguém mais para aprovar).
- Qualquer automação de deploy/CD.
- Mudar o workflow de CI em si (`.github/workflows/ci.yml` não é tocado).
- Restringir quem pode dar push na branch `main` além do que a branch protection já cobre (`restrictions: null` — sem lista de usuários/times restrita, desnecessário para um repo de um único mantenedor).

## Decisions

**Nome de branch: o próprio nome da change.**
Ex.: branch `add-openapi-docs` para a change `add-openapi-docs`. Simples, rastreável, sem prefixo (`feat/`, `change/`) que não agrega informação num repo onde toda branch é uma change por definição.

**Branch protection cobre só o essencial: status check obrigatório, sem review, sem restrição de push.**
Payload exato pra `PUT /repos/{owner}/{repo}/branches/main/protection`:
```json
{
  "required_status_checks": {
    "strict": true,
    "checks": [{ "context": "Test (apps/api)" }]
  },
  "enforce_admins": true,
  "required_pull_request_reviews": null,
  "restrictions": null
}
```
- `required_status_checks.strict: true` — exige que a branch esteja atualizada com `main` antes de mesclar, evitando mesclar código que nunca rodou CI contra o `main` atual.
- `enforce_admins: true` — a proteção vale inclusive para o dono do repo (que é quem eu uso pra mesclar via `gh pr merge`). Sem isso, a proteção seria contornável exatamente por quem mais vai mesclar, esvaziando o propósito.
- `required_pull_request_reviews: null` — nenhuma exigência de aprovação (ver Non-Goals).
- `restrictions: null` — sem lista de usuários/times restrita.

**Archive continua acontecendo depois do merge, direto em `main`.**
Mesmo padrão já usado em `add-ci-pipeline`: a implementação vai por PR, mas arquivar (mover arquivos de planejamento de `changes/<name>/` para `changes/archive/<data>-<name>/`) é de baixo risco e não precisa de outro PR — evita duplicar o ritual para uma operação que não é código.

**Merge de PR continua exigindo confirmação explícita do usuário.**
Não é uma decisão nova desta change — é a continuidade do padrão já seguido a sessão inteira para qualquer ação que afeta `main`/remoto (push, PR, merge). O que muda é que abrir branch+PR deixa de ser exceção; mesclar continua sendo ponto de decisão.

**Verificação real do branch protection, não só configuração.**
Mesmo método usado para validar o CI em si (`add-ci-pipeline`): abrir um PR de verificação, empurrar uma falha proposital, confirmar via `gh pr merge` que o merge é recusado pelo GitHub (não só que o check aparece vermelho), corrigir, confirmar que o merge passa a ser aceito.

## Risks / Trade-offs

- [Risco] `enforce_admins: true` pode bloquear até uma correção urgente que precise pular o CI → Mitigação: aceito conscientemente — o objetivo explícito desta change é que a proteção seja real, inclusive para quem mais vai usá-la; se precisar de exceção real no futuro, desabilitar a proteção é uma operação de um comando (`gh api .../protection -X DELETE`), não uma migração.
- [Risco] Convenção de branch+PR é seguida por julgamento do agente, sem enforcement — diferente da branch protection (que É enforcement real) → Mitigação: nenhuma estrutural; registrada em `AGENTS.md` para reforçar em sessões futuras, mas sem gate técnico (mesma limitação já reconhecida em `sync-repo-docs-on-archive`).
- [Trade-off] Todo PR passa a exigir uma rodada extra de espera pelo CI antes de poder mesclar (antes, commit direto em `main` era imediato) → Aceito conscientemente, é o próprio ponto da mudança.

## Migration Plan

1. Aplicar a configuração de branch protection via `gh api` (payload acima).
2. Verificar com um PR de verificação: falha proposital → merge bloqueado (confirmar via `gh pr merge`, não só visualmente) → corrigir → merge permitido.
3. Atualizar `AGENTS.md` (seção "Sempre": branch nomeada = nome da change, abrir PR; seção "Perguntar antes": mesclar PR continua ali).
4. Atualizar `operations.apply.guidance` em `openspec/config.yaml` refletindo que implementação vai para branch, não direto em `main`.

Rollback: `gh api repos/{owner}/{repo}/branches/main/protection -X DELETE` remove a proteção; reverter os commits de `AGENTS.md`/`config.yaml` desfaz a convenção documentada. Nenhum estado persistido envolvido.
