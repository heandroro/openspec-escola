## Why

Das 6 changes implementadas nesta sessão, só uma (`add-ci-pipeline`) passou por branch e pull request — as outras 5 foram commitadas direto em `main`. Além disso, o `README.md` já registra que o check de CI existe mas não bloqueia merge: não há nenhum gate real hoje, só visibilidade.

## What Changes

Esta change tem duas partes de natureza diferente:

1. **Convenção de processo** (não altera o sistema, altera como o trabalho é conduzido): toda change passa a ser implementada numa branch própria (nome = nome da change) e submetida via pull request, em vez de commit direto em `main`. Arquivamento continua acontecendo depois do merge, direto em `main` — é só mover arquivos de planejamento, baixo risco.
2. **Comportamento real do repositório**: habilita *branch protection* em `main` exigindo que o status check `Test (apps/api)` passe antes de permitir merge — resolvendo o pendente já sinalizado no proposal de `add-ci-pipeline` ("habilitar a exigência de bloqueio de merge fica como passo manual").

## Capabilities

### New Capabilities

(nenhuma)

### Modified Capabilities

- `ci-pipeline`: novo requisito — merge em `main` fica bloqueado enquanto o status check de testes não passar. Isso é comportamento real e verificável do GitHub (merge permitido ou bloqueado é binário), diferente da convenção de branch+PR acima, que é processo seguido por julgamento do agente e não tem comportamento de sistema pra especificar.

## Impact

- **Afetado:** `openspec/config.yaml` (guidance de apply), `AGENTS.md` (seções "Sempre" e "Perguntar antes"), configuração de branch protection do repositório no GitHub (fora de arquivo versionado — vive nas settings do repo).
- **Fora de escopo:** exigir aprovação de review de terceiros (projeto pessoal, um único mantenedor — exigir review criaria deadlock); qualquer automação de deploy/CD; mudanças no workflow de CI em si.
- **Continua igual:** mesclar um PR sempre exige confirmação explícita do usuário antes de eu executar `gh pr merge` — isso não é novo, é o mesmo padrão já seguido a sessão inteira para qualquer ação que afeta `main`/remoto. O que muda é que criar branch+PR deixa de ser exceção e vira o padrão.
