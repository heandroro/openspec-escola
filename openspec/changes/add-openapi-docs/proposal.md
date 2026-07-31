## Why

A Entrega 1 (`apps/api`) já expõe ~15 endpoints REST, mas o único jeito de conhecer o contrato de cada um é lendo o código-fonte das rotas. Os frontends web (Next.js) e mobile (Expo) previstos no roadmap ainda não existem — quando forem construídos, vão precisar de um contrato navegável e machine-readable pra codificar contra, em vez de ler `*.routes.ts` módulo por módulo. Cada rota já valida seu body/query com um schema Zod (`parseOrThrow`); gerar a documentação a partir desses mesmos schemas evita que validação e documentação divirjam com o tempo.

## What Changes

- Adiciona geração de um documento OpenAPI a partir dos schemas Zod já usados na validação de cada rota (biblioteca tipo `zod-to-openapi`/`zod-openapi`), sem duplicar as definições de schema.
- Expõe uma UI interativa (Swagger UI, via `swagger-ui-express`) num endpoint da própria API, ex. `GET /docs`, cobrindo os módulos existentes: `anoLetivo`, `turma`, `aluno`, `matricula`.
- Expõe o documento OpenAPI cru (JSON) num endpoint próprio, ex. `GET /openapi.json`, para consumo por ferramentas (geração de client, testes de contrato).

## Capabilities

### New Capabilities
- `documentacao-api`: a API expõe um documento OpenAPI e uma UI interativa (Swagger) descrevendo todos os endpoints REST existentes, gerados a partir dos schemas de validação já usados nas rotas.

### Modified Capabilities

(nenhuma — os módulos de negócio existentes (`cadastro-aluno`, `estrutura-letiva`, `matricula`) não têm requisitos de comportamento alterados; ganham apenas documentação derivada do que já validam.)

## Impact

- **Código afetado:** todos os arquivos `*.routes.ts` em `apps/api/src/modules/*` (precisam registrar seus schemas Zod num registry OpenAPI) e `apps/api/src/app.ts` (monta os novos endpoints `/docs` e `/openapi.json`).
- **Dependências novas:** `zod-to-openapi` (ou `zod-openapi`) e `swagger-ui-express` em `apps/api/package.json`.
- **Fora de escopo / risco a monitorar:** a API hoje não tem nenhuma autenticação/autorização. Expor `/docs` e `/openapi.json` publicamente antes de existir auth é sensível, já que a API trafega dado pessoal de aluno (nome, data de nascimento — LGPD). Esta change não implementa auth; fica registrado aqui como lembrete para o roadmap antes de qualquer deploy exposto além de rede local/interna.
