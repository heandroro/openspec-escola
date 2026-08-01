## Why

Hoje o Sistema Escolar só existe como API REST (`apps/api`) — inutilizável no dia a dia por Secretaria, Coordenação Pedagógica e Professores, que não são técnicos. Um protótipo visual (Next.js, telas de login/painel/turmas/alunos/matrícula) já foi explorado e validado com o usuário. Esta change especifica e implementa a primeira entrega real do frontend web com base nesse protótipo.

## What Changes

- Cria o app `apps/web` (Next.js, Server Components + Server Actions, sem client-side data fetching)
- Tela de login, autenticando contra o `POST /login` já existente em `apps/api`
- Painel inicial com indicadores do ano letivo corrente (turmas ativas, matrículas ativas, matrículas encerradas) e lista dos lançamentos recentes
- Listagem de turmas por ano letivo
- Listagem de alunos com situação da matrícula (ativa / encerrada / sem matrícula)
- Fluxo de matrícula de aluno em turma e de transferência entre turmas (encerra a matrícula atual e cria a nova, refletindo o comportamento já implementado em `apps/api`)
- Navegação persistente entre as telas acima (uma vez autenticado)

## Capabilities

### New Capabilities
- `frontend-web`: interface web administrativa (Next.js) que expõe login, painel, listagens de turma/aluno e o fluxo de matrícula/transferência, consumindo `apps/api` sem alterar seu contrato HTTP.

### Modified Capabilities
(nenhuma — as specs de domínio existentes, `autenticacao`, `cadastro-aluno`, `estrutura-letiva` e `matricula`, descrevem regras de negócio que não mudam; `frontend-web` descreve como essas regras são expostas na interface.)

## Impact

- Novo diretório `apps/web`, sem alterações em `apps/api`
- Tipos de domínio duplicados entre `apps/api` e `apps/web` (decisão já registrada — não compartilhados nem gerados nesta fase)
- Nenhuma mudança de contrato HTTP na API
- CI (`add-ci-pipeline`) precisará rodar também a suíte de `apps/web` quando ela existir (fora do escopo desta proposta se ainda não houver testes; acompanhar em tasks)
