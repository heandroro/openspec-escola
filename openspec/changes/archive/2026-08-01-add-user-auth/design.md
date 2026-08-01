## Context

`apps/api` segue um padrão consistente por módulo (`*.routes.ts`, `*.service.ts`, `*.types.ts`, `*.repository.memory.ts`, `*.repository.prisma.ts`, `*.openapi.ts`), erros de domínio centralizados em `domain/errors.ts` e mapeados para status HTTP num único error handler em `app.ts` (`ValidationError`→400, `NotFoundError`→404, `ConflictError`→409). Toda a suíte de testes usa `buildInMemoryApp()` (`tests/helpers/inMemoryApp.ts`) com repositórios em memória, sem banco. Nenhum model de usuário existe no Prisma hoje. Ver `proposal.md` - Why para a motivação.

## Goals / Non-Goals

**Goals:**
- Login/logout funcionais, sessão validada em todo endpoint de negócio existente.
- Migrar a suíte de testes existente para autenticar, sem reescrever a lógica de cada teste — só como eles se autenticam.
- Manter o padrão de módulo já estabelecido (`modules/auth/`), sem introduzir uma estrutura nova só para isso.

**Non-Goals:**
(ver proposal.md - Impact: RBAC, "esqueci minha senha", rate-limiting, self-signup, CRUD de usuários, frontend)
- Como o frontend (change futura) vai repassar/gerenciar esse cookie entre navegador e o servidor Next.js — decisão daquela change, não desta. Esta change entrega o mecanismo de sessão do lado da API, agnóstico de quem consome.
- Exigir sessão em `/docs` e `/openapi.json` — já ficam fora do ar em produção via `NODE_ENV` (decisão de `add-openapi-docs`); são ferramenta de desenvolvimento, não endpoint de negócio, e forçar login pra ver a doc adicionaria fricção sem benefício correspondente.

## Decisions

**Sessão: token opaco em tabela Postgres nova, não JWT.**
```prisma
model Usuario {
  id        String   @id @default(uuid())
  email     String   @unique
  senhaHash String   @map("senha_hash")
  criadoEm  DateTime @default(now()) @map("criado_em")
  sessoes   Sessao[]
  @@map("usuario")
}

model Sessao {
  id        String   @id @default(uuid())
  token     String   @unique
  usuarioId String   @map("usuario_id")
  usuario   Usuario  @relation(fields: [usuarioId], references: [id])
  criadaEm  DateTime @default(now()) @map("criada_em")
  expiraEm  DateTime @map("expira_em")
  @@index([token])
  @@map("sessao")
}
```
Token gerado com `crypto.randomBytes(32).toString("hex")` (256 bits de entropia). Revogar é apagar a linha — mais simples que gerenciar um secret de assinatura JWT e sua rotação. Expira em 7 dias da criação (fixo, não rolling, por simplicidade).

**Token de sessão armazenado em texto plano no banco, não hasheado.**
Diferente da senha (que precisa resistir a um dump de banco vazado, por isso hash lento), o token de sessão já nasce com alta entropia — o risco que um hash mitigaria (força bruta offline) não se aplica do mesmo jeito. Aceito conscientemente para este modelo de deployment (uma instância de banco por escola, não multi-tenant); ver Risks.

**Hash de senha: `bcryptjs`, custo reduzido em `NODE_ENV=test`.**
`bcryptjs` (puro JS, sem binding nativo) evita complicar o build/Docker que já existe. O custo adaptativo do bcrypt é *propositalmente* lento (proteção real) — mas isso viraria segundos de overhead multiplicados pela suíte de testes inteira se cada teste criar um usuário e logar. Decisão: custo padrão (12) em dev/produção, custo baixo (4) quando `NODE_ENV === "test"` — mesmo padrão usado por outros frameworks (ex. Devise no Rails) para manter suíte rápida sem comprometer segurança real.

**Middleware protege os routers de negócio, não `/health`, `/login`, `/logout`, `/docs`, `/openapi.json`.**
Aplicado na montagem de cada router em `app.ts` (`anos-letivos`, `turmas`, `alunos`, `matriculas` — incluindo os aninhados `/alunos/:id/matriculas` e `/turmas/:id/matriculas`), não globalmente antes de tudo — evita ter que listar exceções pra `/health`/`/login`/`/logout`/docs.

**Novo erro `UnauthorizedError` em `domain/errors.ts`, mapeado para 401 em `app.ts`.**
Mesmo padrão dos três erros existentes. Mensagem genérica ("Credenciais inválidas") tanto pra email inexistente quanto senha errada — não revela qual dos dois estava certo, evitando enumeração de usuários cadastrados.

**Migração da suíte existente: `supertest.agent` pré-autenticado, criado a cada teste via `beforeEach` — não uma vez por arquivo.**
Revisado durante a implementação: a ideia original era autenticar uma vez por arquivo pra evitar o custo de criar usuário + logar a cada `it()`. Mas fazer isso exigiria compartilhar o mesmo `app` (e os mesmos repositórios em memória) entre todos os testes de um arquivo via `beforeAll` — quebrando o isolamento que os testes existentes já assumem (vários criam um aluno chamado "Maria Silva" e esperam começar de um estado limpo). Medido depois de migrar todos os arquivos: a suíte inteira (36 testes, incluindo os 5 novos de auth) roda em ~540ms — o custo do bcrypt a `NODE_ENV=test` (rounds=4) por teste é irrelevante na prática. Ficou com `beforeEach` criando um usuário + logando a cada teste, preservando o isolamento original, sem a complexidade de compartilhar estado entre testes só por uma economia que não se mostrou necessária. Arquivos migrados: `cadastroAluno.test.ts`, `estruturaLetiva.test.ts`, `matricula.test.ts`, `transferencia.test.ts`, `naoEncontrado.test.ts`. `openapiContract.test.ts` não precisou de nenhuma mudança — só introspecciona o router, não faz requisição autenticada.

**Módulo `apps/api/src/modules/auth/`, seguindo o padrão já estabelecido.**
`auth.routes.ts` (login/logout), `auth.service.ts`, `auth.types.ts`, `usuario.repository.{memory,prisma}.ts`, `auth.openapi.ts` — mesma forma dos módulos existentes.

**Primeiro usuário via script de seed do Prisma**, não endpoint de criação.

## Risks / Trade-offs

- [Risco] Token de sessão em texto plano no banco → Mitigação: aceito para este modelo de deployment (ver Decisions); revisitar se o modelo de ameaça mudar (múltiplos tenants no mesmo banco, por exemplo).
- [Risco] Migrar toda a suíte existente para autenticar é a maior fonte de tasks desta change, com risco real de quebrar algo em massa → Mitigação: migrar arquivo por arquivo, rodando a suíte depois de cada um, não tudo de uma vez.
- [Trade-off] Custo de bcrypt reduzido em teste é uma pequena divergência entre ambiente de teste e produção → Aceito, é uma prática comum e o hash em si (não o custo) é o que está sob teste na maioria dos casos.

## Migration Plan

1. Adicionar `Usuario`/`Sessao` ao schema, gerar migration.
2. Criar `UnauthorizedError` e mapear em `app.ts`.
3. Criar o módulo `auth` (routes, service, types, repositórios memory+prisma, openapi).
4. Criar o middleware de sessão e aplicá-lo aos routers de negócio em `app.ts`.
5. Script de seed do primeiro usuário.
6. Migrar a suíte de testes existente, arquivo por arquivo, rodando `npm test` a cada um.
7. Verificar manualmente: login com credenciais corretas/incorretas, endpoint de negócio sem sessão (401) e com sessão (200), logout seguido de nova tentativa (401).

Rollback: reverter o commit e a migration (`prisma migrate` tem downgrade; sem dado real em produção ainda, risco baixo).
