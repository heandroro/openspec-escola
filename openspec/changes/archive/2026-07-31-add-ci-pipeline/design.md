## Context

O repositório está hospedado no GitHub (`origin` aponta para `github.com/heandroro/openspec-escola`). `apps/api` já tem `npm test` (Vitest) funcionando com repositórios em memória — não depende de banco de dados real (ver `README.md` - Como rodar). Não existe hoje `.github/workflows/` nem qualquer outra automação de CI. Ver `proposal.md` - Why para a motivação.

## Goals / Non-Goals

**Goals:**
- Rodar `npm test` de `apps/api` automaticamente em todo push e pull request contra `main`, usando o script já existente — sem depender de banco de dados (os testes já usam repositórios em memória).
- Reportar o resultado como status check visível no pull request.
- Manter o workflow simples o bastante para ser estendido facilmente quando outros apps (frontend web/mobile) existirem.

**Non-Goals:**
- Tornar o status check obrigatório para merge (branch protection rule) — configuração manual no GitHub, já registrada como fora de escopo em `proposal.md` - Impact.
- Lint ou type-check como steps separados de CI — não foi pedido; fica como possível expansão futura do mesmo workflow.
- Deploy/CD — esta change cobre só a execução de testes.
- Rodar testes de apps que ainda não existem (frontend web/mobile).

## Decisions

**Plataforma: GitHub Actions.**
O repositório já está no GitHub; usar a automação nativa evita depender de um serviço externo (CircleCI, GitLab CI etc.) que exigiria configuração de acesso separada.

**Gatilhos: `push` e `pull_request`, ambos restritos à branch `main`.**
Cobre os dois cenários da spec (push direto em `main` e pull requests com destino `main`) sem rodar CI em toda branch de feature a cada commit — evita gastar minutos de CI em trabalho ainda em andamento; o feedback relevante pro autor já aparece assim que o PR é aberto.

**Instalação via `npm ci`, não `npm install`, usando o `package-lock.json` de `apps/api`.**
`npm ci` garante instalação reprodutível a partir do lockfile já commitado, falhando explicitamente se o lockfile estiver dessincronizado — comportamento mais seguro em CI do que `npm install`, que aceitaria resolver diferenças silenciosamente.

**Versão do Node: fixada explicitamente no workflow (LTS mais recente disponível no momento da implementação), via `actions/setup-node`.**
O `package.json` de `apps/api` não declara `engines` hoje; em vez de adicionar essa restrição ao pacote (mudança de escopo maior, fora desta change), a versão fica fixada só no workflow como referência única de CI por enquanto.

**Sem serviço de banco de dados no workflow.**
Os testes de `apps/api` usam repositórios em memória (não Prisma/Postgres) — não há necessidade de subir um container de Postgres no CI, o que manteria o workflow mais lento e mais complexo sem necessidade real hoje.

## Risks / Trade-offs

- [Risco] O check existe mas não é obrigatório nesta change (branch protection não configurada) — alguém pode mesclar ignorando uma falha → Mitigação: já sinalizado como passo manual explícito em `proposal.md`; recomenda-se configurar a branch protection logo após esta change ser mesclada.
- [Risco] Versão do Node fixada no workflow diverge da versão usada localmente por algum desenvolvedor, mascarando incompatibilidades → Mitigação: manter a versão do workflow como referência única documentada; considerar declarar `engines` em `apps/api/package.json` numa change futura, se isso virar problema real.
- [Risco] Workflow cobre só `apps/api` hoje; ao adicionar frontend web/mobile, alguém precisa lembrar de estender o CI → Mitigação: nenhuma estrutural nesta change (está fora de escopo); registrar como lembrete para quando essas entregas começarem.

## Migration Plan

Mudança aditiva, sem migração de dados nem de código de produção:
1. Criar `.github/workflows/ci.yml` com os gatilhos `push`/`pull_request` restritos a `main`.
2. Configurar o job: checkout do repositório, `actions/setup-node` com a versão fixada e cache de npm, `npm ci` e `npm test` com `working-directory: apps/api`.
3. Abrir um pull request de verificação e confirmar que o status check aparece e reflete o resultado real (passar com testes ok, falhar propositalmente uma vez para confirmar que o CI pega falha).
4. (Fora desta change, manual) Habilitar branch protection em `main` exigindo esse status check antes de permitir merge.

Rollback: remover `.github/workflows/ci.yml` — nenhum estado persistido envolvido.
