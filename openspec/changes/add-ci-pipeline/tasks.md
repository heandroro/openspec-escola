## 1. Workflow de CI

- [x] 1.1 Criar `.github/workflows/ci.yml` com gatilhos `push` e `pull_request` restritos à branch `main`
- [x] 1.2 Adicionar step de checkout do repositório
- [x] 1.3 Adicionar step `actions/setup-node` com versão do Node fixada e cache de npm apontando para `apps/api/package-lock.json`
- [x] 1.4 Adicionar step `npm ci` com `working-directory: apps/api`
- [x] 1.5 Adicionar step `npm test` com `working-directory: apps/api`

## 2. Verificação

- [x] 2.1 Abrir um pull request de verificação e confirmar que o status check aparece
- [x] 2.2 Confirmar que o CI passa quando os testes passam
- [x] 2.3 Introduzir uma falha proposital (temporária) e confirmar que o CI reporta falha corretamente; reverter antes de mesclar
- [x] 2.4 Documentar no README (ou em comentário do workflow) que habilitar branch protection exigindo esse check é um passo manual pendente no GitHub
