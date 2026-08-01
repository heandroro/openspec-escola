# AGENTS.md

Instruções para agentes de IA trabalhando neste repositório. Leia isto antes de propor ou implementar qualquer mudança.

## O projeto

**Sistema Escolar** — gestão administrativa escolar (matrícula, turmas, frequência, notas), construído entrega por entrega usando [OpenSpec](https://github.com/Fission-AI/OpenSpec) para planejamento. Usuários primários: Secretaria escolar, Coordenação Pedagógica, Professores — pessoal não-técnico, não desenvolvedores. Apps implementados hoje: `apps/api/` (Node.js/TypeScript, REST) e `apps/web/` (Next.js, interface web sobre a API).

Para instalar, testar, rodar e compilar `apps/api` e `apps/web`, veja `README.md` — seções "Como rodar" e "CI". Não duplicado aqui.

## Onde as coisas vivem

| Caminho | O que é |
|---|---|
| `openspec/config.yaml` | Contexto do projeto (domínio, stack), lido automaticamente pelo OpenSpec ao criar artefatos |
| `openspec/specs/<capability>/spec.md` | Specs principais — fonte de verdade atual do comportamento do sistema |
| `openspec/changes/<name>/` | Change ativa: `proposal.md`, `specs/` (delta), `design.md`, `tasks.md` |
| `openspec/changes/archive/<data>-<name>/` | Changes já concluídas e arquivadas |
| `apps/api/` | API REST |
| `apps/web/` | Interface web (Next.js) sobre `apps/api` |

`openspec list` mostra as changes ativas no momento.

Convenções de skills de frontend (quais consultar e quando) vivem em `openspec/config.yaml` (`operations.apply.guidance`, `rules.design`) — não duplicadas aqui.

## Ciclo de vida de uma change

```
proposal → specs → design → tasks → apply → archive
```

Cada etapa tem um comando `/opsx:*`:

| Comando | Faz o quê |
|---|---|
| `/opsx:explore` | Pensar, investigar, comparar opções — sem escrever código nem implementar |
| `/opsx:propose` | Criar uma change nova com todos os artefatos de planejamento numa etapa |
| `/opsx:apply` | Implementar as tasks de uma change |
| `/opsx:sync` | Mesclar as delta specs de uma change nas specs principais, sem arquivar |
| `/opsx:archive` | Finalizar uma change concluída e movê-la para `archive/` |
| `/opsx:update` | Revisar os artefatos de uma change existente, mantendo-os coerentes |

## Convenção `skip_specs: true`

Uma change declara `skip_specs: true` no `.openspec.yaml` quando ela **não altera comportamento observável no nível em que os specs estão escritos** — specs descrevem comportamento, não implementação; se o comportamento não muda, nenhuma spec deve mudar.

Exemplos já arquivados usando essa convenção:
- `nest-matricula-listing-routes` (`openspec/changes/archive/`) — reformulou o contrato HTTP de um endpoint, mas o requisito de negócio já estava escrito em nível de comportamento ("consultar matrículas por aluno ou por turma"), sem amarrar a um formato de URL específico.
- `cover-404-behavior` (`openspec/changes/archive/`) — adicionou cobertura de teste e corrigiu documentação para um comportamento (404) que já existia; nada de novo foi introduzido.

**Nunca** use `skip_specs` para evitar escrever um requisito real. Se o comportamento observável do sistema muda, a spec muda junto.

## Limites de comportamento para agentes

**Sempre:**
- Seguir a ordem proposal → specs → design → tasks antes de implementar.
- Rodar a suíte de testes (`npm test` em `apps/api`, inclui o teste de contrato OpenAPI) antes de considerar uma mudança em `apps/api` concluída. Idem `npm test` em `apps/web` para mudanças em `apps/web`.
- Marcar tasks como `[x]` em `tasks.md` conforme completadas, não em lote no final.
- Implementar toda change numa branch própria (nome = nome da change, ex. `add-openapi-docs`) e abrir um pull request — nunca commitar direto em `main`. `main` tem branch protection exigindo o check `Test (apps/api)` antes de permitir merge, inclusive para o dono do repositório (`enforce_admins: true`). Vale para qualquer change, inclusive doc-only. Isso inclui o commit de **archive**: com `enforce_admins: true`, o GitHub rejeita qualquer push direto em `main` — mesmo mover só arquivos de planejamento precisa passar por branch + PR (ex. branch `archive-<nome-da-change>`).

**Perguntar antes:**
- `git push`, principalmente `--force`.
- Mesclar pull requests.
- Arquivar uma change com tasks incompletas.
- Qualquer mudança **BREAKING** no contrato HTTP da API.

**Nunca:**
- Commitar sem o usuário ter pedido.
- Pular hooks ou CI (`--no-verify`) sem pedido explícito.
- Inventar um requisito de spec só para a validação do `openspec` passar.

## Histórico de Alterações Recentes

Mantido pelo comando `/handoff`. Pode estar desatualizado entre execuções — `git log` e `openspec/changes/archive/` são a fonte de verdade.

| Data | Change | O que entregou |
|---|---|---|
| 2026-08-01 | `add-user-auth` | Autenticação por sessão (`Usuario`/`Sessao`, `POST /login`, `POST /logout`, middleware `requireSession`); todos os endpoints de negócio passaram a exigir sessão válida. PR #7, mesclado. |
| 2026-08-01 | `wire-frontend-skills-to-openspec` | Ligou as skills de frontend ao `openspec/config.yaml` (`operations.apply.guidance`, `rules.design`), antes de existir app de frontend. |
| 2026-08-01 | `sync-repo-docs-on-archive` | Levou a orientação de sincronizar docs do repo para `operations.archive.guidance`. |
| 2026-08-01 | `adopt-pr-workflow` | Adotou branch + PR para toda change e ligou branch protection real em `main` (`Test (apps/api)`, `enforce_admins: true`). |
| 2026-07-31 | `cover-404-behavior` | Cobriu com testes e documentou o comportamento 404 que já existia. `skip_specs`. |
| 2026-07-31 | `nest-matricula-listing-routes` | Trocou a união de query params por rotas REST aninhadas (`/alunos/:id/matriculas`, `/turmas/:id/matriculas`). `skip_specs`. |
| 2026-07-31 | `add-ci-pipeline` | GitHub Actions rodando a suíte a cada push/PR em `main`. |
| 2026-07-31 | `add-openapi-docs` | OpenAPI gerado dos schemas Zod, Swagger UI em `/docs`, e teste de contrato que detecta drift entre rotas e documentação. |
| 2026-07-31 | `cadastro-matricula` | Entrega inicial: ano letivo, turma, aluno, matrícula e transferência. |

## Próximos Passos Recomendados

Mantido pelo comando `/handoff`. Confirme com o usuário antes de agir sobre qualquer item daqui.

- **Primeira entrega de frontend (web)** — explorada em `/opsx:explore`, ainda **não** proposta como change. Decisões já tomadas na exploração: Next.js primeiro (mobile depois), Server Components + Server Actions sem React Query/SWR nesta fase, tipos duplicados entre API e web (não compartilhados nem gerados), e autenticação como pré-requisito — este último já entregue por `add-user-auth`. Próximo passo concreto: `/opsx:propose` para essa entrega.
- Nenhuma change ativa e nenhum PR aberto no momento.
