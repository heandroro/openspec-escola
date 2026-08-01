## 1. Corrigir a documentação OpenAPI

- [x] 1.1 Em `aluno.openapi.ts`: adicionar `404: errorResponses.notFound` nas responses de `PUT /alunos/{id}`
- [x] 1.2 Em `matricula.openapi.ts`: adicionar `404: errorResponses.notFound` nas responses de `PUT /matriculas/{id}`

## 2. Testes de 404

- [x] 2.1 Criar `apps/api/tests/naoEncontrado.test.ts` usando `buildInMemoryApp()` e o UUID zerado como id inexistente
- [x] 2.2 Cobrir `GET /alunos/{id}` — 404 com `{ error }`
- [x] 2.3 Cobrir `PUT /alunos/{id}` — corpo válido, 404 com `{ error }`
- [x] 2.4 Cobrir `GET /matriculas/{id}` — 404 com `{ error }`
- [x] 2.5 Cobrir `PUT /matriculas/{id}` — corpo válido, 404 com `{ error }`
- [x] 2.6 Cobrir `GET /alunos/{alunoId}/matriculas` — 404 quando o aluno pai não existe
- [x] 2.7 Cobrir `GET /turmas/{turmaId}/matriculas` — 404 quando a turma pai não existe

## 3. Verificação

- [x] 3.1 Confirmar que cada novo teste assere status **e** formato do corpo (`{ error }`, sem `fields`), distinguindo 404 de 400 — via `toEqual({ error: expect.any(String) })`, estrito o suficiente pra falhar se `fields` estivesse presente
- [x] 3.2 Rodar `npm test` completo e confirmar tudo passando (31/31)
- [x] 3.3 Verificar que os testes têm valor real: quebrado o mapeamento de `NotFoundError` (404→200) em `app.ts` temporariamente — os 6 testes novos falharam corretamente; revertido, suíte volta a 31/31
- [x] 3.4 Confirmar em `GET /openapi.json` que os dois `PUT` agora declaram a resposta 404 — `PUT /alunos/{id}` e `PUT /matriculas/{id}` ambos com responses `200, 400, 404`
- [x] 3.5 Rodar `npm run build` para confirmar que compila sem erros
