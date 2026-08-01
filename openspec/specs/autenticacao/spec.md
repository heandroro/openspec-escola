# autenticacao Specification

## Purpose

Garante que só usuários autenticados acessam os dados da API, protegendo informação pessoal de aluno (nome, data de nascimento) contra acesso não autorizado.

## Requirements

### Requirement: Login com credenciais válidas cria sessão
A API SHALL criar uma sessão válida quando um cliente envia credenciais (email e senha) que correspondem a um usuário cadastrado.

#### Scenario: Login bem-sucedido
- **WHEN** um cliente envia `POST /login` com email e senha de um usuário existente e corretos
- **THEN** a API responde 200, cria uma sessão e a disponibiliza ao cliente via cookie

### Requirement: Login com credenciais inválidas é rejeitado
A API SHALL rejeitar tentativas de login com email inexistente ou senha incorreta, sem revelar qual dos dois estava errado.

#### Scenario: Senha incorreta
- **WHEN** um cliente envia `POST /login` com um email cadastrado e senha incorreta
- **THEN** a API responde 401 e nenhuma sessão é criada

#### Scenario: Email não cadastrado
- **WHEN** um cliente envia `POST /login` com um email que não corresponde a nenhum usuário
- **THEN** a API responde 401 com a mesma mensagem genérica do caso de senha incorreta

### Requirement: Endpoints de negócio exigem sessão válida
A API SHALL exigir uma sessão válida para acessar os endpoints de `anos-letivos`, `turmas`, `alunos` e `matriculas`.

#### Scenario: Requisição sem sessão
- **WHEN** um cliente chama um endpoint de negócio (ex.: `GET /alunos`) sem uma sessão válida
- **THEN** a API responde 401 e não executa a operação

#### Scenario: Requisição com sessão válida
- **WHEN** um cliente chama um endpoint de negócio com uma sessão válida
- **THEN** a API processa a requisição normalmente, como antes desta capability existir

### Requirement: Logout encerra a sessão
A API SHALL encerrar a sessão de um usuário quando ele solicita logout, invalidando o acesso a partir daquele momento.

#### Scenario: Logout bem-sucedido
- **WHEN** um cliente com sessão válida envia `POST /logout`
- **THEN** a API invalida a sessão, e requisições subsequentes com o mesmo cookie recebem 401
