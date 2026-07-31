## 1. Modelo de dados

- [x] 1.1 Modelar entidade Ano Letivo (ano, único)
- [x] 1.2 Modelar entidade Turma (nome, vínculo obrigatório com um Ano Letivo, nome único dentro do ano letivo)
- [x] 1.3 Modelar entidade Aluno (nome completo, data de nascimento, ambos obrigatórios)
- [x] 1.4 Modelar entidade Matrícula (vínculo aluno + turma + ano letivo, estado ativa/encerrada, timestamps de início/fim)
- [x] 1.5 Garantir, a nível de aplicação e de armazenamento, a invariante "no máximo uma matrícula ativa por (aluno, ano letivo)"

## 2. Estrutura letiva (Ano Letivo & Turma)

- [x] 2.1 Implementar criação de ano letivo com validação de duplicidade
- [x] 2.2 Implementar consulta/listagem de anos letivos
- [x] 2.3 Implementar criação de turma com validação de ano letivo existente e nome único no ano
- [x] 2.4 Implementar consulta de turmas filtrando por ano letivo
- [x] 2.5 Testes cobrindo os cenários de `specs/estrutura-letiva/spec.md`

## 3. Cadastro de aluno

- [x] 3.1 Implementar cadastro de aluno com validação de campos obrigatórios
- [x] 3.2 Implementar busca de aluno por nome
- [x] 3.3 Implementar visualização de dados cadastrais de um aluno
- [x] 3.4 Implementar edição de dados cadastrais, com mesma validação de campos obrigatórios
- [x] 3.5 Testes cobrindo os cenários de `specs/cadastro-aluno/spec.md`

## 4. Matrícula

- [x] 4.1 Implementar matrícula de aluno em turma, validando aluno e turma existentes
- [x] 4.2 Implementar validação de matrícula ativa única por (aluno, ano letivo) de forma atômica
- [x] 4.3 Implementar consulta de matrícula por aluno (matrícula ativa + histórico)
- [x] 4.4 Implementar consulta de matrícula por turma (alunos ativos na turma)
- [x] 4.5 Implementar edição de dados complementares de matrícula (sem troca de turma)
- [x] 4.6 Testes cobrindo os cenários de matrícula/consulta/edição em `specs/matricula/spec.md`

## 5. Transferência entre turmas

- [x] 5.1 Implementar transferência: encerrar matrícula na turma de origem + criar matrícula ativa na turma de destino, dentro do mesmo ano letivo
- [x] 5.2 Validar rejeição de transferência para a mesma turma
- [x] 5.3 Validar rejeição de transferência sem matrícula ativa
- [x] 5.4 Testes cobrindo os cenários de transferência em `specs/matricula/spec.md`

## 6. Validação final

- [x] 6.1 Rodar `openspec validate cadastro-matricula --strict` e corrigir eventuais pendências
- [x] 6.2 Percorrer manualmente o fluxo ponta a ponta: criar ano letivo → criar turma → cadastrar aluno → matricular → transferir
