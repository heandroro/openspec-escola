## 1. Branch protection

- [x] 1.1 Confirmar estado atual (`gh api repos/heandroro/openspec-escola/branches/main/protection` deve retornar 404)
- [x] 1.2 Aplicar a proteção via `gh api .../branches/main/protection -X PUT` com o payload definido no design.md (status check obrigatório, `enforce_admins: true`, sem review, sem restrições)
- [x] 1.3 Confirmar a configuração aplicada — `required_status_checks.contexts: ["Test (apps/api)"]`, `strict: true`, `enforce_admins.enabled: true`, nenhum `required_pull_request_reviews` presente (= sem exigência de review, como esperado). Efeito colateral bem-vindo do GitHub: `allow_force_pushes`/`allow_deletions` ficaram `false` por padrão, protegendo `main` contra force-push/deleção também

## 2. Verificação real do bloqueio

- [x] 2.1 Criar branch e PR de verificação com uma falha proposital de teste (mesmo método usado em `add-ci-pipeline`) — PR #2
- [x] 2.2 Confirmar que `gh pr merge` é recusado pelo GitHub enquanto o check está falho — recusado com "the base branch policy prohibits the merge"; `gh` só ofereceu seguir via `--admin`, confirmando que `enforce_admins: true` está valendo até para o dono do repo
- [x] 2.3 Reverter a falha proposital, confirmar que o check passa a verde
- [x] 2.4 Confirmar que `gh pr merge` passa a ser aceito — `gh pr view --json mergeable,mergeStateStatus` retorna `MERGEABLE`/`CLEAN`, sem tentar mesclar de fato ainda (isso é a 2.5, que pede confirmação)
- [x] 2.5 Mesclar o PR de verificação (pede confirmação ao usuário antes) — confirmado, mesclado sem precisar de `--admin`

## 3. Documentar a convenção

- [x] 3.1 Atualizar `AGENTS.md` — item novo em "Sempre" (branch nomeada + PR, nunca commit direto em main); "Perguntar antes" ajustado de "abrir ou mesclar" para só "mesclar" (abrir passou a ser rotina)
- [x] 3.2 Atualizar `operations.apply.guidance` em `openspec/config.yaml` — verificado via `openspec instructions apply --json`, guidance aparece corretamente

## 4. Verificação final

- [x] 4.1 Rodar `openspec validate --specs --strict` e confirmar que a delta de `ci-pipeline` aplica limpo — 5/5 specs principais válidos, e `openspec validate adopt-pr-workflow --strict` confirma a change (incluindo a delta) estruturalmente correta
- [x] 4.2 Revisar `AGENTS.md` e `README.md` juntos — encontrada e corrigida uma contradição real: README.md ainda dizia que o branch protection estava "Pendente (manual)"; atualizado para refletir que já está habilitado, e adicionada referência ao fluxo de branch+PR
