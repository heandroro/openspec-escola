## 1. Corrigir a documentação OpenAPI

- [ ] 1.1 Em `aluno.openapi.ts`: adicionar `404: errorResponses.notFound` nas responses de `PUT /alunos/{id}`
- [ ] 1.2 Em `matricula.openapi.ts`: adicionar `404: errorResponses.notFound` nas responses de `PUT /matriculas/{id}`

## 2. Testes de 404

- [ ] 2.1 Criar `apps/api/tests/naoEncontrado.test.ts` usando `buildInMemoryApp()` e o UUID zerado como id inexistente
- [ ] 2.2 Cobrir `GET /alunos/{id}` — 404 com `{ error }`
- [ ] 2.3 Cobrir `PUT /alunos/{id}` — corpo válido, 404 com `{ error }`
- [ ] 2.4 Cobrir `GET /matriculas/{id}` — 404 com `{ error }`
- [ ] 2.5 Cobrir `PUT /matriculas/{id}` — corpo válido, 404 com `{ error }`
- [ ] 2.6 Cobrir `GET /alunos/{alunoId}/matriculas` — 404 quando o aluno pai não existe
- [ ] 2.7 Cobrir `GET /turmas/{turmaId}/matriculas` — 404 quando a turma pai não existe

## 3. Verificação

- [ ] 3.1 Confirmar que cada novo teste assere status **e** formato do corpo (`{ error }`, sem `fields`), distinguindo 404 de 400
- [ ] 3.2 Rodar `npm test` completo e confirmar tudo passando
- [ ] 3.3 Verificar que os testes têm valor real: quebrar o mapeamento de `NotFoundError` em `app.ts` temporariamente, confirmar que os novos testes falham, e reverter
- [ ] 3.4 Confirmar em `GET /openapi.json` que os dois `PUT` agora declaram a resposta 404
- [ ] 3.5 Rodar `npm run build` para confirmar que compila sem erros
