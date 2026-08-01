## 1. Rotas e validação

- [x] 1.1 Em `matricula.routes.ts`: adicionar `matriculasPorAlunoRoutes(service)` — `Router({ mergeParams: true })` com `GET /` chamando `service.listarPorAluno(req.params.alunoId)`
- [x] 1.2 Em `matricula.routes.ts`: adicionar `matriculasPorTurmaRoutes(service)` — `Router({ mergeParams: true })` com `GET /` chamando `service.listarAtivasPorTurma(req.params.turmaId)`
- [x] 1.3 Remover o `GET /` antigo (union de query) e `listarPorQuerySchema` de `matricula.routes.ts`

## 2. Montagem em app.ts

- [x] 2.1 Montar `app.use("/alunos/:alunoId/matriculas", matriculasPorAlunoRoutes(services.matriculaService))`
- [x] 2.2 Montar `app.use("/turmas/:turmaId/matriculas", matriculasPorTurmaRoutes(services.matriculaService))`
- [x] 2.3 Confirmar que o mount de `/matriculas` (POST, GET/PUT `/:id`, POST `/transferencias`) continua intacto

## 3. Documentação OpenAPI

- [x] 3.1 Em `matricula.openapi.ts`: remover o `registerPath` de `GET /matriculas` e o schema `listarMatriculasQuerySchemaDoc`
- [x] 3.2 Adicionar `registerPath` para `GET /alunos/{alunoId}/matriculas` (params simples, response 200 array de `matriculaResponseSchema`, 404 `errorResponses.notFound`)
- [x] 3.3 Adicionar `registerPath` para `GET /turmas/{turmaId}/matriculas` (mesma forma, com `turmaId`)

## 4. Teste de contrato

- [x] 4.1 Generalizar `mountPrefixFromRegexp` em `apps/api/tests/openapiContract.test.ts` para suportar mounts com parâmetro (usando `layer.keys`), conforme decisão no design.md
- [x] 4.2 Rodar o teste de contrato e confirmar que os dois novos endpoints aparecem corretamente como `/alunos/{alunoId}/matriculas` e `/turmas/{turmaId}/matriculas`

## 5. Testes e verificação manual

- [x] 5.1 Atualizar `apps/api/tests/matricula.test.ts`: trocar a listagem por aluno para `GET /alunos/{alunoId}/matriculas`
- [x] 5.2 Atualizar `apps/api/tests/matricula.test.ts`: trocar a listagem por turma para `GET /turmas/{turmaId}/matriculas`
- [x] 5.2.1 (não previsto no plano) `tests/transferencia.test.ts` também consumia o endpoint antigo para checar o histórico do aluno — migrado para `GET /alunos/{alunoId}/matriculas`
- [x] 5.3 Confirmado 200 nos dois novos endpoints e 404 quando o aluno/turma pai não existe — verificado com requisições HTTP reais contra a app (Supertest em processo, repositórios em memória) em vez de servidor de longa duração + Postgres; cobre também que a rota antiga `GET /matriculas?alunoId` deixou de existir
- [x] 5.4 Rodar `npm test` completo (suíte + teste de contrato) e confirmar tudo passando
- [x] 5.5 Rodar `npm run build` para confirmar que compila sem erros
