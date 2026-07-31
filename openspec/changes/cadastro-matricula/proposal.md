## Why

Hoje a secretaria escolar depende de planilhas soltas para registrar alunos, turmas e matrículas, o que gera retrabalho, dados desencontrados e nenhuma fonte única de verdade sobre quem está matriculado em qual turma. Esta é a primeira entrega de um sistema escolar de gestão administrativa maior (que depois cobrirá alocação de professores, frequência e notas); sem esta base de cadastro e matrícula, nenhuma das entregas seguintes tem em que se apoiar.

## What Changes

- Nova capacidade de estrutura letiva: criar e consultar ano letivo e turma.
- Nova capacidade de cadastro de aluno: criar, consultar e editar dados cadastrais de um aluno.
- Nova capacidade de matrícula: vincular um aluno a uma turma dentro de um ano letivo, consultar/editar uma matrícula existente, e transferir um aluno de uma turma para outra.
- Fora do escopo desta entrega: professor, disciplina, alocação de professor↔turma, frequência, nota, boletim (entram em entregas futuras).

## Capabilities

### New Capabilities
- `estrutura-letiva`: criação e consulta de ano letivo e turma — os "recipientes" nos quais um aluno é matriculado.
- `cadastro-aluno`: criação, consulta e edição dos dados cadastrais de um aluno.
- `matricula`: vínculo entre aluno e turma dentro de um ano letivo, incluindo consulta, edição e transferência entre turmas.

### Modified Capabilities
(nenhuma — projeto greenfield, não há specs existentes)

## Impact

- Sistema novo (greenfield): sem código ou specs pré-existentes afetados.
- Usuário primário desta entrega: Secretaria escolar.
- Estabelece o vocabulário de domínio (Ano Letivo, Turma, Aluno, Matrícula) que as próximas entregas (Montagem da Turma, Frequência, Notas & Fechamento) vão reutilizar e estender.
