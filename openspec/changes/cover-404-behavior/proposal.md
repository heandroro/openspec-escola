## Why

A suíte de testes não tem **nenhuma** asserção de 404 — os códigos verificados hoje são 200 (8x), 400 (6x), 409 (5x) e 201 (5x). Seis endpoints podem retornar 404, e nenhum deles tem esse caminho coberto. Pior: ao rastrear onde `NotFoundError` é lançado, apareceu um drift real de documentação — dois endpoints retornam 404 mas declaram apenas 200 e 400 no OpenAPI, violando um requisito que a capability `documentacao-api` já exige ("o documento OpenAPI SHALL descrever os formatos de resposta de erro já retornados pela API"). O teste de contrato existente não pega esse tipo de divergência, porque compara paths e métodos, não códigos de resposta.

## What Changes

- Adiciona testes de integração cobrindo o 404 dos seis endpoints que podem retorná-lo:
  - `GET /alunos/{id}`
  - `PUT /alunos/{id}`
  - `GET /matriculas/{id}`
  - `PUT /matriculas/{id}`
  - `GET /alunos/{alunoId}/matriculas`
  - `GET /turmas/{turmaId}/matriculas`
- Corrige a documentação OpenAPI de `PUT /alunos/{id}` e `PUT /matriculas/{id}`, que podem retornar 404 mas hoje declaram só 200 e 400.

## Capabilities

### New Capabilities

(nenhuma)

### Modified Capabilities

(nenhuma — ver nota abaixo)

Esta change declara `skip_specs: true`. Nenhum comportamento observável muda: os seis endpoints **já retornam 404 hoje**; o que muda é que esse comportamento passa a ser testado e corretamente documentado.

- Cobertura de teste não é comportamento observável — não altera requisito nenhum.
- A correção da documentação faz o sistema **passar a cumprir** o `Requirement: Documentação dos formatos de erro` que já existe em `documentacao-api`, sem alterar o texto desse requisito.

## Impact

- **Código afetado:** `apps/api/tests/` (novos testes de 404), `apps/api/src/modules/aluno/aluno.openapi.ts` e `apps/api/src/modules/matricula/matricula.openapi.ts` (adiciona a resposta 404 faltante). Nenhuma mudança em rotas, serviços ou repositórios.
- **Dependência de ordem:** dois dos endpoints cobertos (`GET /alunos/{alunoId}/matriculas` e `GET /turmas/{turmaId}/matriculas`) são criados pela change `nest-matricula-listing-routes` — esta change deve ser implementada depois daquela.
- **Benefício colateral:** o `design.md` de `nest-matricula-listing-routes` registrou o risco de alguém remover o `mergeParams: true` das rotas aninhadas, o que faria o id chegar `undefined` e o endpoint responder 404 sempre. Hoje só o lado do 200 está preso por teste; somar o teste de 404 prende o comportamento pelos dois lados.
