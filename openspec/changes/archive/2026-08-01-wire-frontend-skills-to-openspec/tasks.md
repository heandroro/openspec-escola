## 1. config.yaml

- [x] 1.1 Adicionar a nova entrada em `operations.apply.guidance` com o texto definido no design.md, mantendo a entrada já existente sobre branch+PR — verificado, ambas aparecem em `operationGuidance`
- [x] 1.2 Adicionar `rules.design` com o texto definido no design.md (primeira vez que essa seção é usada no projeto)

## 2. AGENTS.md

- [x] 2.1 Adicionar o ponteiro pra essa convenção, sem duplicar a lista de skills (README) nem o texto das guidances (config.yaml)

## 3. Verificação

- [x] 3.1 Rodar `openspec instructions apply --change "wire-frontend-skills-to-openspec" --json` e confirmar que `operationGuidance` inclui as duas entradas (branch+PR e a nova de frontend)
- [x] 3.2 Rodar `openspec instructions design --change "wire-frontend-skills-to-openspec" --json` e confirmar que `rules` inclui a nova entrada
- [x] 3.3 Revisar `AGENTS.md` e `README.md` juntos, conferindo que não há contradição ou duplicação — README documenta origem/propósito das skills, AGENTS.md aponta pra quando/como são consultadas; papéis distintos, sem sobreposição
