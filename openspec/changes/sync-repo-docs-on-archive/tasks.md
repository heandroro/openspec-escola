## 1. AGENTS.md

- [x] 1.1 Invocar a skill `technical-documentation` (modo `build`, `evergreen`) para criar `AGENTS.md` cobrindo: visão geral do projeto, ciclo `proposal → specs → design → tasks → apply → archive`, comandos `/opsx:*`, e a convenção de `skip_specs` (referenciando `nest-matricula-listing-routes` e `cover-404-behavior` como exemplos já arquivados)
- [x] 1.2 Conferir que `AGENTS.md` não duplica o "Como rodar" do README — só uma menção a `npm test` como regra de comportamento ("sempre rodar antes de considerar concluído"), não como instrução de setup; install/build/run ficam só no README

## 2. Corrigir README.md

- [x] 2.1 Trocar `openspec status --change cadastro-matricula` por `openspec list` na seção "Planejamento e próximas entregas"
- [x] 2.2 Adicionar `.github/workflows/` na seção "Estrutura do repositório" — também adicionadas `openspec/changes/archive/`, `openspec/specs/` e `AGENTS.md` (ausência do AGENTS.md recém-criado seria um drift novo, criado por esta própria change)

## 3. Guidance de archive

- [x] 3.1 Adicionar `operations.archive.guidance` em `openspec/config.yaml` com o texto definido no design.md — verificado via `openspec instructions archive --json`, que já retorna o texto em `operationGuidance`

## 4. Verificação

- [x] 4.1 Rodar `openspec list` e confirmar que reflete o estado real — mostra a própria change em andamento (a premissa "nenhuma ativa" mudou entre o design e a implementação, já que esta change passou a existir; o comando em si é o que importa e funciona)
- [x] 4.2 Rodar `openspec validate --specs --strict` para garantir que nada foi afetado nos specs principais — 5/5 passam
- [x] 4.3 Revisar `AGENTS.md` e `README.md` lado a lado, conferindo que não há contradição entre os dois — nenhuma encontrada; único detalhe cosmético é a ordem de listagem dos comandos `/opsx:*` divergir entre os dois (não é contradição, não corrigido)
