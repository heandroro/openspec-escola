# matricula Specification

## Purpose
Vincula um aluno cadastrado a uma turma dentro de um ano letivo, sendo a fonte de verdade sobre quem está matriculado onde — a base que as entregas futuras (frequência, notas, boletim) vão referenciar.
## Requirements
### Requirement: Matricular aluno em turma
O sistema SHALL permitir matricular um aluno cadastrado em uma turma existente, dentro do ano letivo dessa turma, impedindo que o aluno tenha mais de uma matrícula ativa no mesmo ano letivo.

#### Scenario: Matrícula bem-sucedida
- **WHEN** a secretaria matricula um aluno cadastrado em uma turma existente e o aluno não possui matrícula ativa nesse ano letivo
- **THEN** o sistema cria a matrícula vinculando aluno, turma e ano letivo

#### Scenario: Aluno já matriculado no mesmo ano letivo
- **WHEN** a secretaria tenta matricular um aluno que já possui matrícula ativa em outra turma do mesmo ano letivo
- **THEN** o sistema rejeita a nova matrícula e informa a matrícula ativa existente

#### Scenario: Matrícula em turma ou aluno inexistente
- **WHEN** a secretaria tenta matricular usando um aluno ou uma turma que não existe
- **THEN** o sistema rejeita a matrícula e informa qual referência é inválida

### Requirement: Consultar matrícula
O sistema SHALL permitir consultar matrículas por aluno ou por turma.

#### Scenario: Consulta de matrícula por aluno
- **WHEN** a secretaria consulta as matrículas de um aluno específico
- **THEN** o sistema retorna a matrícula ativa (e o histórico de matrículas anteriores, se houver) daquele aluno

#### Scenario: Consulta de matrícula por turma
- **WHEN** a secretaria consulta os alunos matriculados em uma turma
- **THEN** o sistema retorna a lista de alunos com matrícula ativa naquela turma

### Requirement: Editar matrícula
O sistema SHALL permitir editar dados de uma matrícula existente que não impliquem troca de turma.

#### Scenario: Edição de matrícula
- **WHEN** a secretaria atualiza dados complementares de uma matrícula existente (não a turma)
- **THEN** o sistema salva as alterações mantendo o vínculo original entre aluno e turma

### Requirement: Transferir aluno entre turmas
O sistema SHALL permitir transferir um aluno matriculado de sua turma atual para outra turma do mesmo ano letivo, encerrando a matrícula na turma de origem e criando uma nova matrícula na turma de destino, preservando o histórico da matrícula anterior.

#### Scenario: Transferência bem-sucedida
- **WHEN** a secretaria transfere um aluno com matrícula ativa para outra turma do mesmo ano letivo
- **THEN** o sistema encerra a matrícula na turma de origem, cria uma nova matrícula ativa na turma de destino, e mantém a matrícula original visível no histórico do aluno

#### Scenario: Transferência para a mesma turma
- **WHEN** a secretaria tenta transferir um aluno para a turma em que ele já está matriculado
- **THEN** o sistema rejeita a transferência e informa que o aluno já está nessa turma

#### Scenario: Transferência sem matrícula ativa
- **WHEN** a secretaria tenta transferir um aluno que não possui matrícula ativa no ano letivo
- **THEN** o sistema rejeita a transferência e informa que não há matrícula ativa para transferir

