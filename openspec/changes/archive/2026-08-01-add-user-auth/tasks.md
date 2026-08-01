## 1. Schema

- [x] 1.1 Adicionar `Usuario` e `Sessao` a `apps/api/prisma/schema.prisma` conforme design.md
- [x] 1.2 Gerar a migration (`prisma migrate dev`) — `20260801035803_add_usuario_sessao` aplicada com sucesso

## 2. Erro de autenticação

- [x] 2.1 Criar `UnauthorizedError` em `apps/api/src/domain/errors.ts`
- [x] 2.2 Mapear `UnauthorizedError` para 401 no error handler central de `app.ts`

## 3. Módulo auth

- [x] 3.1 `apps/api/src/modules/auth/auth.types.ts` — tipos de `Usuario`/`Sessao` e repositório
- [x] 3.2 `apps/api/src/modules/auth/usuario.repository.memory.ts` e `usuario.repository.prisma.ts`
- [x] 3.3 `apps/api/src/modules/auth/auth.service.ts` — hash de senha (bcryptjs, custo reduzido em `NODE_ENV=test`), geração de token (`crypto.randomBytes(32).toString("hex")`), login/logout
- [x] 3.4 `apps/api/src/modules/auth/auth.routes.ts` — `POST /login`, `POST /logout`
- [x] 3.5 `apps/api/src/modules/auth/auth.openapi.ts` — documentar os dois endpoints (incluindo 401); adicionado `errorResponses.unauthorized` (novo, faltava) e registrado em `docs/openapi.ts`

## 4. Middleware e proteção das rotas

- [x] 4.1 Middleware de sessão: lê o cookie, valida contra `Sessao` (token existe e não expirou) ou lança `UnauthorizedError`. Não anexa o usuário à request — nenhuma rota consome isso ainda (sem RBAC, ver Non-Goals), adicionar quando houver consumidor real
- [x] 4.2 Aplicar o middleware aos routers de negócio em `app.ts` (`anos-letivos`, `turmas`, `alunos`, `matriculas`, incluindo os aninhados `/alunos/:id/matriculas` e `/turmas/:id/matriculas`) — não em `/health`, `/login`, `/logout`, `/docs`, `/openapi.json`

## 5. Seed do primeiro usuário

- [x] 5.1 Script de seed do Prisma criando um usuário inicial (email/senha vindos de variável de ambiente ou valor fixo documentado) — testado rodando de verdade contra o Postgres local, usuário criado com sucesso

## 6. Migrar suíte de testes existente

- [x] 6.1 Criar helper de teste (`tests/helpers/authenticatedAgent.ts` ou similar) que cria um usuário de teste e retorna um `supertest.agent` já autenticado — `buildInMemoryApp` ganhou um parâmetro opcional de `usuarioRepo`, permitindo que `openapiContract.test.ts` continue chamando sem argumento nenhum
- [x] 6.2 Migrar `tests/cadastroAluno.test.ts` para usar o agente autenticado; rodar `npm test` — 7/7 passando
- [x] 6.3 Migrar `tests/estruturaLetiva.test.ts`; rodar `npm test` — 7/7 passando
- [x] 6.4 Migrar `tests/matricula.test.ts`; rodar `npm test` — 7/7 passando
- [x] 6.5 Migrar `tests/transferencia.test.ts`; rodar `npm test` — 3/3 passando
- [x] 6.6 Migrar `tests/naoEncontrado.test.ts`; rodar `npm test` — 6/6 passando (confirma que 401 só ocorre sem sessão; com sessão válida, 404 continua funcionando normalmente)
- [x] 6.7 Conferir `tests/openapiContract.test.ts` — não precisou de nenhuma mudança, como previsto; confirmado explicitamente que `POST /login`/`POST /logout` aparecem na lista de rotas Express e o middleware `requireSession` fica invisível ao walker (não é router nem tem `.route`, exatamente o comportamento esperado)

## 7. Testes novos de auth

- [x] 7.1 Criar `tests/auth.test.ts` cobrindo os 4 requisitos do spec: login válido cria sessão, login inválido (senha errada e email inexistente) rejeitado com mensagem genérica, endpoint de negócio sem sessão retorna 401, endpoint de negócio com sessão funciona, logout invalida a sessão — 5/5 passando

## 8. Verificação final

- [x] 8.1 Rodar `npm test` completo e confirmar tudo passando — 36/36 (7 arquivos), ~540ms; revisado o design.md (decisão de "uma vez por arquivo" trocada por `beforeEach` — medição real mostrou que a otimização original não era necessária, ver design.md)
- [x] 8.2 Rodar `npm run build` para confirmar que compila sem erros
- [x] 8.3 Rodar `openspec validate --specs --strict` e confirmar que a nova capability `autenticacao` aplica limpo — 5/5 specs principais válidos, e `openspec validate add-user-auth --strict` confirma a delta estruturalmente correta
- [x] 8.4 Verificação manual: contra o Postgres real (via `buildPrismaServices`, sem deixar servidor rodando), confirmado: sem sessão → 401; senha errada → 401 "Credenciais inválidas"; login correto → 200; endpoint protegido com sessão → 200; logout → 200; acesso após logout → 401
