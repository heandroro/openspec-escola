## Why

`GET /matriculas` aceita `?alunoId=X` **ou** `?turmaId=Y` via uma união mutuamente exclusiva no schema Zod de query (`listarPorQuerySchema`). Isso exige um desvio de tipo em runtime pra decidir qual veio (`"alunoId" in query && query.alunoId ? ... : ...`) e, mais relevante, não é representável em OpenAPI: a especificação não tem construto pra "exatamente um destes dois parâmetros" no nível de `parameters` de uma operação. Isso ficou concreto ao implementar `add-openapi-docs`, que teve que documentar esse endpoint com um schema aproximado (os dois campos como opcionais + descrição em texto da exclusividade) — violando, para esse único endpoint, o requisito já existente de que a documentação corresponda exatamente à validação real.

Agora é o momento mais barato para corrigir isso: nenhum frontend (web ou mobile) existe ainda consumindo a API — só a própria suíte de testes depende do shape atual, e será atualizada junto.

## What Changes

- **BREAKING**: remove `GET /matriculas?alunoId=X` e `GET /matriculas?turmaId=Y`.
- Adiciona `GET /alunos/{alunoId}/matriculas`, chamando `matriculaService.listarPorAluno`.
- Adiciona `GET /turmas/{turmaId}/matriculas`, chamando `matriculaService.listarAtivasPorTurma`.
- Remove a união exclusiva (`listarPorQuerySchema`) e o desvio de tipo correspondente em `matricula.routes.ts`.
- Atualiza a documentação OpenAPI (`*.openapi.ts`) para refletir os dois novos paths com parâmetros de path simples, sem aproximação.
- Atualiza `apps/api/tests/matricula.test.ts` para os novos endpoints.

## Capabilities

### New Capabilities

(nenhuma)

### Modified Capabilities

(nenhuma — ver nota abaixo)

Esta change não modifica requisitos de nenhuma capability existente:

- `matricula`: o `Requirement: Consultar matrícula` já está escrito em nível de comportamento ("o sistema SHALL permitir consultar matrículas por aluno ou por turma"), sem mencionar verbo HTTP ou formato de URL — continua verdadeiro com as novas rotas.
- `documentacao-api`: o `Requirement: Documentação consistente com a validação` também não muda de texto — esta change faz o sistema *cumprir* esse requisito de forma mais completa (hoje esse endpoint específico é a única exceção aproximada), não altera o que o requisito exige.

Por isso esta change declara `skip_specs: true` — é uma mudança de contrato HTTP e de implementação, não de comportamento de negócio observável no nível em que os specs estão escritos.

## Impact

- **Código afetado:** `apps/api/src/modules/matricula/matricula.routes.ts` (remove union e rota antiga, adiciona os dois novos routers), `apps/api/src/modules/matricula/matricula.openapi.ts` (novos paths), `apps/api/src/app.ts` (novos mounts), `apps/api/tests/matricula.test.ts` (novas chamadas).
- **BREAKING:** qualquer chamador de `GET /matriculas?alunoId|turmaId` precisa migrar para os novos endpoints. Sem consumidores reais hoje (nem frontend, nem integração externa), então o impacto prático é zero fora deste repositório.
