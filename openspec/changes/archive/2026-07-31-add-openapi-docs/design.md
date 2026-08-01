## Context

Cada módulo de `apps/api/src/modules/*` já define seus próprios schemas Zod dentro do `*.routes.ts` (ex.: `cadastroAlunoSchema` em `aluno.routes.ts`) e os usa via `parseOrThrow` (`src/lib/validate.ts`). O tratamento de erros é centralizado em `app.ts`, que mapeia `ValidationError`/`NotFoundError`/`ConflictError` para 400/404/409 com formatos fixos (`{ error, fields }` e `{ error }`). Ver `proposal.md` - Why para a motivação.

## Goals / Non-Goals

**Goals:**
- Gerar o documento OpenAPI a partir dos schemas Zod já existentes, sem duplicar definições de validação.
- Cobrir os 4 módulos existentes (anoLetivo, turma, aluno, matricula) com paths, request schemas e os formatos de erro padrão.
- Estabelecer um padrão replicável para as Entregas 2-4 registrarem sua documentação junto com cada novo endpoint.

**Non-Goals:**
- Autenticação/autorização da API ou do endpoint de docs (ver risco sinalizado no proposal — fica para uma change futura).
- Validação de response em runtime (a API segue apenas validando request; schemas de response servem só para documentação).
- Geração de client SDK a partir do OpenAPI (fica como possível trabalho futuro, não faz parte desta change).

## Decisions

**Biblioteca de geração: `@asteasolutions/zod-to-openapi`.**
Escolhida em vez de escrever o documento à mão (alto risco de divergência da validação real) e em vez de `zod-openapi` (alternativa mais nova, com menos exemplos maduros de integração com Express/swagger-ui-express). `@asteasolutions/zod-to-openapi` estende o Zod com `.openapi(...)` e usa um `OpenApiRegistry` central para registrar paths — API estável e amplamente usada com Express.

**Local de registro: um arquivo `*.openapi.ts` por módulo, ao lado do `*.routes.ts`.**
Em vez de misturar chamadas de registro dentro dos handlers de rota (acopla documentação ao caminho quente de request) ou centralizar tudo num único arquivo gigante (perde a organização por módulo já existente), cada módulo ganha um arquivo irmão (`aluno.openapi.ts`, etc.) que importa os schemas do módulo e registra os paths correspondentes no registry compartilhado. Isso exige exportar os schemas Zod que hoje são `const` privados dentro de cada `*.routes.ts`.

**Schemas de response: novos schemas Zod, um por entidade, definidos junto ao `*.openapi.ts` de cada módulo.**
As rotas hoje retornam `res.json(entidade)` sem um schema de saída formal. Criar um schema Zod mínimo por entidade (refletindo o shape já definido em `*.types.ts`) apenas para fins de documentação — sem adicionar validação de response em runtime (ver Non-Goals).

**Versão do OpenAPI: 3.0.3.**
Compatibilidade ampla com `swagger-ui-express` e demais ferramentas do ecossistema, em vez de 3.1 (mais recente, mas com suporte mais irregular nas ferramentas atuais).

**Exposição condicionada ao ambiente: `/docs` e `/openapi.json` habilitados por padrão apenas quando `NODE_ENV !== "production"`.**
Mitiga parcialmente o risco já sinalizado no proposal (API sem autenticação) sem exigir implementar auth nesta change: em produção, os endpoints de documentação ficam desabilitados por padrão, evitando expor publicamente o mapa completo da API sem proteção alguma. Pode ser reativado explicitamente depois, quando houver auth.

**Rede de segurança contra divergência: teste de contrato entre rotas Express e documento OpenAPI.**
Como `*.routes.ts` e `*.openapi.ts` são arquivos separados por módulo (decisão acima), um novo endpoint adicionado à rota sem o registro correspondente no OpenAPI não quebra build nem lint — só fica ausente da documentação, silenciosamente. Em vez de unificar registro de rota e de documentação numa única chamada (garantiria sincronia por construção, mas exigiria refatorar como toda rota é declarada), a mitigação escolhida é reativa: um teste de contrato que introspecciona as rotas de fato registradas no Express e compara com os paths presentes no documento OpenAPI gerado, falhando se houver divergência em qualquer direção (rota sem doc, ou doc de rota que não existe mais).

## Risks / Trade-offs

- [Risco] Mesmo com o gate de ambiente, alguém habilita `/docs` em produção antes de existir autenticação → Mitigação: o gate é o padrão (precisa de opt-in explícito pra religar), e o proposal já deixa o risco registrado para o roadmap.
- [Risco] Schemas de response definidos à mão divergem do formato real retornado (já que não há validação de response em runtime) → Mitigação: derivar os schemas de response dos tipos já existentes em `*.types.ts` como referência, e revisar em code review sempre que um shape mudar.
- [Risco] Exportar os schemas de validação hoje privados aumenta a superfície pública de cada módulo → Mitigação: exportar apenas os schemas em si (dados), não lógica; risco baixo dado que já não contêm segredo algum.
- [Risco] `*.routes.ts` e `*.openapi.ts` divergem silenciosamente com o tempo → Mitigação: teste de contrato comparando rotas Express vs. paths do OpenAPI gerado (ver Decisions).

## Migration Plan

Mudança aditiva, sem migração de dados:
1. Adicionar dependências (`@asteasolutions/zod-to-openapi`, `swagger-ui-express` + tipos) em `apps/api/package.json`.
2. Exportar os schemas Zod hoje privados em cada `*.routes.ts`.
3. Criar `*.openapi.ts` por módulo, registrando paths/request/response no registry compartilhado.
4. Criar o módulo central de docs (registry + geração do documento) e as rotas `/docs` (Swagger UI) e `/openapi.json`, montadas em `app.ts` sob o gate de `NODE_ENV`.
5. Validar manualmente: subir a API localmente, conferir `/docs` renderizando os 4 módulos e `/openapi.json` retornando um documento válido.

Rollback: reverter o commit da change — não há estado persistido (banco) envolvido.
