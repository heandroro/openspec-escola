# estrutura-letiva Specification

## Purpose
Fornece os "recipientes" organizacionais — ano letivo e turma — nos quais alunos são matriculados. É a base estrutural sobre a qual matrícula, alocação de professores, frequência e notas serão construídas nas próximas entregas.
## Requirements
### Requirement: Criar ano letivo
O sistema SHALL permitir criar um ano letivo identificado por um ano (ex: 2026), impedindo duplicidade do mesmo ano.

#### Scenario: Criação bem-sucedida de ano letivo
- **WHEN** a coordenação informa um ano (ex: 2026) que ainda não existe
- **THEN** o sistema cria o ano letivo e o disponibiliza para criação de turmas

#### Scenario: Ano letivo duplicado
- **WHEN** a coordenação tenta criar um ano letivo com um ano já cadastrado
- **THEN** o sistema rejeita a criação e informa que o ano letivo já existe

### Requirement: Consultar ano letivo
O sistema SHALL permitir consultar os anos letivos cadastrados.

#### Scenario: Listagem de anos letivos
- **WHEN** um usuário solicita a lista de anos letivos
- **THEN** o sistema retorna todos os anos letivos cadastrados

### Requirement: Criar turma
O sistema SHALL permitir criar uma turma vinculada a um ano letivo existente, com um nome/identificador único dentro daquele ano letivo.

#### Scenario: Criação bem-sucedida de turma
- **WHEN** a coordenação cria uma turma (ex: "5º Ano A") vinculada a um ano letivo existente, com nome ainda não usado nesse ano
- **THEN** o sistema cria a turma associada a esse ano letivo

#### Scenario: Turma sem ano letivo válido
- **WHEN** a coordenação tenta criar uma turma referenciando um ano letivo inexistente
- **THEN** o sistema rejeita a criação e informa que o ano letivo não existe

#### Scenario: Nome de turma duplicado no mesmo ano letivo
- **WHEN** a coordenação tenta criar uma turma com nome já usado por outra turma no mesmo ano letivo
- **THEN** o sistema rejeita a criação e informa o conflito de nome

### Requirement: Consultar turma
O sistema SHALL permitir consultar as turmas cadastradas, filtrando por ano letivo.

#### Scenario: Listagem de turmas de um ano letivo
- **WHEN** um usuário solicita as turmas de um ano letivo específico
- **THEN** o sistema retorna todas as turmas vinculadas a esse ano letivo

