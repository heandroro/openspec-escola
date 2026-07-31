## 1. Setup

- [ ] 1.1 Adicionar `@asteasolutions/zod-to-openapi`, `swagger-ui-express` e `@types/swagger-ui-express` em `apps/api/package.json`
- [ ] 1.2 Criar `apps/api/src/docs/registry.ts` com o `OpenApiRegistry` compartilhado e `extendZodWithOpenApi(z)`

## 2. Exportar e anotar schemas por módulo

- [ ] 2.1 anoLetivo: exportar os schemas Zod hoje privados em `anoLetivo.routes.ts`; criar `anoLetivo.openapi.ts` registrando paths (request + responses de sucesso e erro)
- [ ] 2.2 turma: exportar os schemas Zod hoje privados em `turma.routes.ts`; criar `turma.openapi.ts` registrando paths
- [ ] 2.3 aluno: exportar os schemas Zod hoje privados em `aluno.routes.ts`; criar `aluno.openapi.ts` registrando paths
- [ ] 2.4 matricula: exportar os schemas Zod hoje privados em `matricula.routes.ts`; criar `matricula.openapi.ts` registrando paths
- [ ] 2.5 Definir os schemas Zod de response por entidade (aluno, turma, anoLetivo, matricula), refletindo os shapes de `*.types.ts`, usados só para documentação
- [ ] 2.6 Registrar no registry os formatos padrão de erro (400 `{ error, fields }`, 404 `{ error }`, 409 `{ error }`) reutilizáveis entre os paths

## 3. Gerar e servir o documento

- [ ] 3.1 Criar `apps/api/src/docs/openapi.ts` que gera o documento OpenAPI 3.0.3 a partir do registry (importando os `*.openapi.ts` de cada módulo)
- [ ] 3.2 Criar `apps/api/src/docs/docs.routes.ts` expondo `GET /openapi.json` (documento cru) e `GET /docs` (Swagger UI via `swagger-ui-express`)
- [ ] 3.3 Montar as rotas de docs em `app.ts`, habilitadas por padrão apenas quando `NODE_ENV !== "production"`

## 4. Verificação

- [ ] 4.1 Rodar a API localmente e conferir `GET /openapi.json` retornando um documento OpenAPI válido cobrindo os 4 módulos
- [ ] 4.2 Conferir `GET /docs` renderizando a UI interativa com todos os endpoints
- [ ] 4.3 Conferir que um campo obrigatório num schema de request (ex.: `nomeCompleto` do aluno) aparece como obrigatório no documento gerado
- [ ] 4.4 Confirmar que, com `NODE_ENV=production`, `GET /docs` e `GET /openapi.json` não ficam acessíveis por padrão
- [ ] 4.5 Escrever teste de contrato (`apps/api/tests/`) comparando as rotas registradas no Express (`app._router`/introspecção equivalente) com os paths do documento OpenAPI gerado, falhando em caso de divergência em qualquer direção
- [ ] 4.6 Rodar `npm test` para garantir que nada de existente quebrou
