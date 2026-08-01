# ci-pipeline Specification

## Purpose
Garante que a suíte de testes do repositório roda automaticamente antes de qualquer código chegar em `main`, sem depender de alguém lembrar de rodá-la manualmente.
## Requirements
### Requirement: Testes rodam em todo push e pull request
O repositório SHALL executar automaticamente a suíte de testes de `apps/api` em todo push e pull request direcionado à branch `main`.

#### Scenario: Push direto em main
- **WHEN** um commit é enviado (push) para `main`
- **THEN** o CI executa `npm test` em `apps/api` e reporta o resultado.

#### Scenario: Abertura ou atualização de pull request
- **WHEN** um pull request é aberto ou atualizado com destino `main`
- **THEN** o CI executa `npm test` em `apps/api` e reporta o resultado como status check no pull request.

### Requirement: Resultado do teste é visível antes do merge
O status da execução do CI (sucesso ou falha) SHALL ficar visível no pull request antes que ele seja mesclado.

#### Scenario: Suíte de testes falha
- **WHEN** algum teste de `apps/api` falha durante a execução do CI
- **THEN** o pull request exibe o status check como falho, com link para o log da execução.

#### Scenario: Suíte de testes passa
- **WHEN** todos os testes de `apps/api` passam durante a execução do CI
- **THEN** o pull request exibe o status check como bem-sucedido.

### Requirement: Merge bloqueado quando o CI falha
O repositório SHALL impedir que um pull request seja mesclado em `main` enquanto o status check de testes (`Test (apps/api)`) não passar.

#### Scenario: Tentativa de merge com CI falho
- **WHEN** um pull request contra `main` tem o status check de testes com status falho ou pendente
- **THEN** o GitHub bloqueia a opção de mesclar o pull request

#### Scenario: Merge liberado após CI passar
- **WHEN** o status check de testes de um pull request contra `main` passa
- **THEN** o GitHub permite mesclar o pull request

