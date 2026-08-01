## Context

Hoje `matricula.routes.ts` tem um único `GET /` (mount `/matriculas`) que aceita `?alunoId=X` **ou** `?turmaId=Y` via `listarPorQuerySchema` (um `z.union` mutuamente exclusivo), com um desvio de tipo no handler pra decidir qual branch do serviço chamar. Os métodos de serviço já existem prontos e já fazem a coisa certa:

```ts
async listarPorAluno(alunoId: string): Promise<Matricula[]> {
  const aluno = await this.alunoRepo.findById(alunoId);
  if (!aluno) throw new NotFoundError("Aluno", alunoId);
  return this.matriculaRepo.listarPorAluno(alunoId);
}

async listarAtivasPorTurma(turmaId: string): Promise<Matricula[]> {
  const turma = await this.turmaRepo.findById(turmaId);
  if (!turma) throw new NotFoundError("Turma", turmaId);
  return this.matriculaRepo.listarAtivasPorTurma(turmaId);
}
```

Ver `proposal.md` - Why para a motivação de trocar o shape da rota. O teste de contrato de `add-openapi-docs` (`apps/api/tests/openapiContract.test.ts`) já introspecciona `app._router` de verdade pra comparar com o documento OpenAPI — este design também cobre o que precisa mudar nele pra continuar funcionando com as rotas novas.

## Goals / Non-Goals

**Goals:**
- Substituir `GET /matriculas?alunoId|turmaId` por `GET /alunos/{alunoId}/matriculas` e `GET /turmas/{turmaId}/matriculas`, cada um com exatamente um parâmetro de path obrigatório.
- Manter a lógica de listagem dentro do módulo `matricula` (que já tem os métodos de serviço certos), sem criar dependência nova de `aluno`/`turma` em outros módulos.
- Manter o teste de contrato existente funcionando e cobrindo as rotas novas — generalizando-o, não contornando-o.

**Non-Goals:**
- Mudar qualquer outro endpoint de `matricula` (POST, GET/PUT `/:id`, POST `/transferencias` continuam como estão).
- Período de depreciação ou versionamento (`/v1`) pra rota antiga — remoção direta, já que não há consumidor real hoje (ver proposal.md - Impact).
- Adicionar paginação ou filtros novos além do que já existe.
- Validar o parâmetro de path com Zod — o código hoje não valida `:id` como UUID em nenhuma rota existente (`aluno.routes.ts`, `matricula.routes.ts` atual passam `req.params.id` direto pro serviço, que trata "não encontrado" como 404). Os novos parâmetros seguem essa mesma convenção, sem introduzir um padrão novo.

## Decisions

**Rotas novas ficam em `matricula.routes.ts`, como routers separados montados em paths aninhados.**
Duas funções exportadas (ex.: `matriculasPorAlunoRoutes(service)`, `matriculasPorTurmaRoutes(service)`), cada uma um `Router` minúsculo com um único `GET /`. Ficam no módulo `matricula` porque só precisam de `matriculaService` — mantém a regra já estabelecida de cada módulo só depender do próprio serviço.

**`Router({ mergeParams: true })` é obrigatório nesses sub-routers.**
Verifiquei empiricamente: por padrão, o Express *não* propaga os params do path de montagem (`app.use("/alunos/:alunoId/matriculas", router)`) para dentro do router filho — `req.params.alunoId` vem `undefined` sem essa opção. Com `mergeParams: true`, funciona corretamente. Isso é um detalhe fácil de esquecer e quebraria silenciosamente em runtime (o serviço receberia `undefined` como id), então fica registrado aqui explicitamente.

**Nenhuma mudança no `matricula.service.ts`.**
`listarPorAluno` e `listarAtivasPorTurma` já validam a existência do aluno/turma pai e lançam `NotFoundError` (404) — exatamente a semântica esperada para uma coleção aninhada sob um recurso pai inexistente. As novas rotas só chamam esses métodos diretamente, sem o desvio de tipo que existia pra decidir qual chamar.

**O teste de contrato existente precisa generalizar a extração do prefixo de mount, não só ganhar novos casos de teste.**
O `mountPrefixFromRegexp` de `openapiContract.test.ts` (escrito em `add-openapi-docs`) só sabe interpretar mounts sem parâmetro (ex.: `/anos-letivos` → regexp `^\/anos-letivos\/?(?=\/|$)`). Um mount com parâmetro como `/alunos/:alunoId/matriculas` gera um regexp bem diferente — `^\/alunos(?:\/([^/]+?))\/matriculas\/?(?=\/|$)`, com o nome do param disponível em `layer.keys`. Verifiquei que o `layer.name` continua `"router"` mesmo com `mergeParams: true` (então a caminhada recursiva existente já encontra o layer certo) — só a extração do prefixo precisa mudar, substituindo cada grupo de captura `(?:\/([^/]+?))` por `/{paramName}` na ordem em que aparecem em `layer.keys`, antes de desescapar as barras. Testei essa versão generalizada contra os três formatos reais observados (mount simples, mount raiz dos docs, mount com parâmetro) e os três produzem o path esperado.

## Risks / Trade-offs

- [Risco] Esquecer `mergeParams: true` faria os novos endpoints "funcionarem" (200 OK) mas devolverem sempre 404, porque o id chegaria `undefined` no serviço → Mitigação: decisão documentada aqui explicitamente, e os testes de integração (supertest, batendo na rota de verdade) cobrem isso — um `undefined` não passaria pelo `findById`.
- [Risco] Alguém reintroduz um endpoint com union de query no futuro sem lembrar dessa limitação do OpenAPI → Mitigação: nenhuma estrutural; fica registrado aqui e no histórico de `add-openapi-docs` como referência.
- [Risco] Trade-off aceito conscientemente: é uma mudança BREAKING no contrato HTTP → Mitigação: já discutido no proposal — custo real é zero hoje (sem consumidores), mas seria caro depois que existir frontend.

## Migration Plan

Mudança aditiva no serviço, breaking na camada HTTP, sem migração de dados:
1. Adicionar os dois novos routers em `matricula.routes.ts` (com `mergeParams: true`).
2. Montar os dois novos paths em `app.ts`; remover o mount de query antigo (a rota `GET /` de `/matriculas` deixa de existir, mas o router de `/matriculas` continua para POST, GET/PUT `/:id` e POST `/transferencias`).
3. Remover `listarPorQuerySchema` e o desvio de tipo correspondente.
4. Atualizar `matricula.openapi.ts`: remover o path antigo e o schema aproximado (`listarMatriculasQuerySchemaDoc`), adicionar os dois novos paths com `params` simples.
5. Generalizar `mountPrefixFromRegexp` em `openapiContract.test.ts` conforme a decisão acima.
6. Atualizar `apps/api/tests/matricula.test.ts` para os novos endpoints.
7. Rodar a suíte completa (incluindo o teste de contrato) e verificar manualmente os dois novos endpoints.

Rollback: reverter o commit — nenhum estado persistido (banco) envolvido.
