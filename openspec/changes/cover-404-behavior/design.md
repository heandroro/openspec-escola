## Context

Os testes existentes usam `buildInMemoryApp()` (`tests/helpers/inMemoryApp.ts`) com repositórios em memória e Supertest — sem banco, sem servidor rodando. O 404 chega ao cliente por um caminho único: qualquer `NotFoundError` lançado em rota, serviço ou repositório sobe pelo `asyncHandler` e é traduzido pelo error handler centralizado em `app.ts`, que responde `404` com `{ error }`. Ver `proposal.md` - Why para a motivação.

Os pontos onde `NotFoundError` nasce, por endpoint:

| Endpoint | Origem do `NotFoundError` |
|---|---|
| `GET /alunos/{id}` | direto na rota (`aluno.routes.ts`) |
| `PUT /alunos/{id}` | repositório (`aluno.repository.{memory,prisma}.ts`) |
| `GET /matriculas/{id}` | serviço (`matricula.service.ts`) |
| `PUT /matriculas/{id}` | repositório (`matricula.repository.{memory,prisma}.ts`) |
| `GET /alunos/{alunoId}/matriculas` | serviço (`matricula.service.ts`) |
| `GET /turmas/{turmaId}/matriculas` | serviço (`matricula.service.ts`) |

## Goals / Non-Goals

**Goals:**
- Cobrir com teste de integração o 404 dos seis endpoints, batendo na rota de verdade (Supertest), não chamando o serviço isoladamente.
- Verificar não só o status, mas também o formato do corpo (`{ error }`), que é o que a documentação OpenAPI promete.
- Alinhar a documentação OpenAPI dos dois `PUT` com o que a API de fato retorna.

**Non-Goals:**
- Estender o teste de contrato (`openapiContract.test.ts`) para comparar **códigos de resposta** entre Express e OpenAPI. Isso não é mecanicamente viável por introspecção: o router Express não declara em lugar nenhum quais status uma rota pode produzir — os códigos emergem do *tipo de exceção* lançada dentro de serviços e repositórios e são mapeados pelo error handler centralizado. Não existe fonte de verdade introspectável do lado do Express para comparar, ao contrário de paths e métodos. Não é uma questão de esforço; a informação simplesmente não existe naquele nível.
- Cobrir 400 e 409 adicionais além do que já existe — esta change é especificamente sobre a lacuna de 404.
- Mudar qualquer comportamento de rota, serviço ou repositório.
- Testar o caminho Prisma dos repositórios (a suíte inteira roda em memória, por decisão já estabelecida no projeto).

## Decisions

**Um arquivo de teste dedicado (`tests/naoEncontrado.test.ts`), em vez de espalhar os casos pelos arquivos existentes.**
Os arquivos atuais são organizados por capacidade de negócio (`cadastroAluno`, `matricula`, `transferencia`, `estruturaLetiva`). O 404 é um comportamento transversal — a mesma regra atravessando quatro módulos. Agrupar num arquivo só deixa explícito que é uma característica do sistema, não de um módulo, e torna óbvio se algum endpoint novo ficou de fora. A alternativa (um caso de 404 em cada arquivo de capacidade) diluiria isso e dificultaria enxergar a cobertura como um conjunto.

**Usar um UUID válido porém inexistente como id, não uma string arbitrária.**
Um id malformado poderia ser rejeitado antes de chegar na busca, transformando o teste num teste de validação disfarçado. Usar um UUID bem-formado (ex.: `00000000-0000-0000-0000-000000000000`) garante que o 404 vem de fato de "não encontrado", que é o comportamento sob teste. Os testes existentes já usam esse mesmo UUID zerado para casos análogos.

**Asserir status **e** formato do corpo.**
Só verificar `status === 404` deixaria passar uma regressão no error handler que mudasse o shape da resposta. Como o documento OpenAPI promete `{ error }` para 404, o teste verifica as duas coisas — é o que torna o teste uma checagem real do contrato documentado, e não só do código de status.

**Para os `PUT`, enviar um corpo válido.**
O 404 desses endpoints vem do repositório, depois da validação. Um corpo inválido produziria 400 e o teste nunca alcançaria o caminho pretendido — passaria "verde" testando outra coisa.

## Risks / Trade-offs

- [Risco] O teste de `PUT` passar por acidente com 400 em vez de 404 se o corpo enviado estiver errado → Mitigação: decisão explícita acima de enviar corpo válido; e a asserção do formato do corpo (`{ error }` sem `fields`) distingue um 404 de um 400, que carrega `fields`.
- [Risco] Um endpoint futuro que possa retornar 404 nascer sem teste, já que nada força esse arquivo a se manter completo → Mitigação: nenhuma estrutural (ver Non-Goals sobre a inviabilidade de automatizar isso); o arquivo dedicado ao menos torna a lacuna visível numa leitura.
- [Trade-off] Cobre só o caminho em memória, não o Prisma — os repositórios Prisma lançam o mesmo `NotFoundError` mas por código diferente, que segue sem cobertura. Consistente com a decisão já vigente no projeto de rodar a suíte sem banco.

## Migration Plan

Mudança puramente aditiva (testes + documentação), sem alteração de comportamento:
1. Adicionar `404: errorResponses.notFound` em `PUT /alunos/{id}` (`aluno.openapi.ts`) e `PUT /matriculas/{id}` (`matricula.openapi.ts`).
2. Criar `tests/naoEncontrado.test.ts` cobrindo os seis endpoints.
3. Rodar a suíte completa e confirmar que os novos testes falham pelos motivos certos se o comportamento for quebrado de propósito (checagem de que o teste tem valor).

Rollback: reverter o commit — nada de estado persistido envolvido.
