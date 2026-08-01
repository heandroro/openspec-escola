## ADDED Requirements

### Requirement: Merge bloqueado quando o CI falha
O repositório SHALL impedir que um pull request seja mesclado em `main` enquanto o status check de testes (`Test (apps/api)`) não passar.

#### Scenario: Tentativa de merge com CI falho
- **WHEN** um pull request contra `main` tem o status check de testes com status falho ou pendente
- **THEN** o GitHub bloqueia a opção de mesclar o pull request

#### Scenario: Merge liberado após CI passar
- **WHEN** o status check de testes de um pull request contra `main` passa
- **THEN** o GitHub permite mesclar o pull request
