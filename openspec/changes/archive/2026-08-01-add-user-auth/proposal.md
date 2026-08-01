## Why

A API não tem nenhum traço de autenticação hoje — verificado em `apps/api/prisma/schema.prisma`: nenhum model de usuário existe, todo endpoint de negócio (`anos-letivos`, `turmas`, `alunos`, `matriculas`) é completamente aberto. Isso já foi sinalizado como risco desde `add-openapi-docs`: a API trafega dado pessoal de aluno (nome, data de nascimento — LGPD) sem proteção nenhuma. Além disso, a entrega de frontend planejada para a Secretaria/Coordenação depende de um login existir — sem isso, não há como a tela distinguir quem está usando o sistema.

## What Changes

- Novo model `Usuario` no Prisma (email único + hash de senha).
- `POST /login`: credenciais válidas criam uma sessão; inválidas são rejeitadas.
- `POST /logout`: encerra a sessão.
- Middleware protegendo todos os endpoints de negócio existentes (`anos-letivos`, `turmas`, `alunos`, `matriculas`) — hoje 100% abertos, passam a exigir sessão válida (401 sem ela). `/health` continua aberto (healthcheck).
- Primeiro usuário criado via seed script do Prisma — não uma capability de gerenciar usuários.

## Capabilities

### New Capabilities
- `autenticacao`: a API exige uma sessão válida para acessar os endpoints de negócio; login cria a sessão, logout encerra. Cross-cutting, no mesmo padrão de `ci-pipeline` e `documentacao-api` — não modifica o texto de nenhuma capability de negócio existente (`cadastrar aluno` continua significando a mesma coisa; só passa a exigir uma sessão válida como pré-condição transversal).

### Modified Capabilities

(nenhuma — ver nota acima)

## Impact

- **Código afetado:** `apps/api/prisma/schema.prisma` (novo model + migration), novo módulo `apps/api/src/modules/auth/` (ou similar), `apps/api/src/app.ts` (middleware protegendo as rotas existentes), script de seed novo.
- **Dependências novas:** biblioteca de hash de senha (`bcryptjs`).
- **Fora de escopo (non-goals):** RBAC/papéis de usuário (Secretaria/Coordenação/Professor tratados igual por enquanto — distinção de papel só ganha regra de verdade a partir da Entrega 3); fluxo de "esqueci minha senha"; rate-limiting/proteção de força bruta no login; self-signup; CRUD de usuários além do seed inicial; qualquer trabalho de frontend (change seguinte, que vai depender desta).
