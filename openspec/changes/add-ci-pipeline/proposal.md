## Why

Hoje nenhuma automação roda a suíte de testes antes de código entrar no repositório — não há `.github/workflows`, nem hook de pre-commit ativo (só o `pre-commit.sample` padrão do git, desativado). Isso ficou concreto durante a change `add-openapi-docs`: ela introduz um teste de contrato pensado justamente para pegar automaticamente divergências em endpoints futuros (Entregas 2-4) sem precisar lembrar de atualizar o teste — mas essa garantia só é estrutural se a suíte de testes de fato rodar antes de qualquer merge, o que hoje depende só de alguém lembrar de rodar `npm test` manualmente.

## What Changes

- Adiciona um workflow de CI (GitHub Actions) que roda `npm test` (via Vitest, usando repositórios em memória — não depende de banco real) em todo push e pull request contra `main`.
- Cobre `apps/api`, hoje o único app com suíte de testes; a estrutura do workflow deve ser fácil de estender quando outros apps (frontend web/mobile) existirem.

## Capabilities

### New Capabilities
- `ci-pipeline`: o repositório executa automaticamente a suíte de testes em todo push/PR contra `main`, reportando o resultado como status check.

### Modified Capabilities

(nenhuma — não altera comportamento de nenhuma capability de negócio existente.)

## Impact

- **Código afetado:** novo arquivo `.github/workflows/*.yml`; nenhuma mudança em `apps/api`.
- **Fora de escopo / passo manual não coberto por código:** tornar o status check **obrigatório** para merge (branch protection rule) é uma configuração feita na UI/API do GitHub, não em arquivo versionado — esta change entrega o workflow que roda os testes e reporta o status; habilitar a exigência de bloqueio de merge fica como passo manual a ser feito por quem administra o repositório no GitHub.
