## Purpose

Fornece uma interface web administrativa para que Secretaria escolar, Coordenação Pedagógica e Professores operem matrícula, turmas e alunos sem depender diretamente da API REST.

## ADDED Requirements

### Requirement: Autenticação via tela de login
O sistema SHALL apresentar uma tela de login que autentica o usuário contra a sessão já existente na API (`POST /login`), e SHALL redirecionar usuários não autenticados para essa tela ao tentar acessar qualquer página protegida.

#### Scenario: Login bem-sucedido
- **WHEN** o usuário informa e-mail e senha válidos e confirma
- **THEN** o sistema cria a sessão e redireciona para o painel

#### Scenario: Credenciais inválidas
- **WHEN** o usuário informa e-mail ou senha incorretos
- **THEN** o sistema exibe mensagem de erro e permanece na tela de login, sem criar sessão

#### Scenario: Acesso sem sessão válida
- **WHEN** um usuário sem sessão válida (ou com sessão expirada) tenta acessar qualquer tela além do login
- **THEN** o sistema redireciona para a tela de login

### Requirement: Painel com indicadores do ano letivo corrente
A API não expõe listagem de matrículas encerradas em lote nem um registro de atividade (audit log) — apenas matrículas ativas por turma e o histórico completo por aluno individual. O sistema SHALL exibir, para um usuário autenticado, um painel com a contagem de turmas do ano letivo corrente e a contagem de matrículas ativas nesse ano (agregada a partir das turmas). Contagem de matrículas encerradas e lançamentos recentes ficam fora desta change, dependendo de uma futura capacidade de consulta em lote ou de auditoria na API.

#### Scenario: Painel carregado com dados do ano letivo corrente
- **WHEN** o usuário autenticado acessa o painel
- **THEN** o sistema exibe a contagem de turmas e a contagem de matrículas ativas referentes ao ano letivo corrente

### Requirement: Listagem de turmas por ano letivo
O sistema SHALL listar as turmas de um ano letivo, exibindo nome da turma e quantidade de alunos com matrícula ativa, e SHALL permitir trocar o ano letivo consultado.

#### Scenario: Consultar turmas do ano letivo corrente
- **WHEN** o usuário acessa a listagem de turmas
- **THEN** o sistema exibe todas as turmas do ano letivo corrente com a contagem de alunos matriculados em cada uma

### Requirement: Consulta de alunos com situação de matrícula
A API (`GET /alunos`) só permite buscar por nome completo — não existe operação para listar todos os alunos. O sistema SHALL exigir um nome completo (ou parte dele) para consultar, exibindo os alunos encontrados com data de nascimento, turma atual (quando houver matrícula ativa) e situação da matrícula (ativa, encerrada ou sem matrícula). Turma, situação e data de nascimento SHALL estar disponíveis como filtros que refinam o resultado já retornado pela busca por nome — não como consultas independentes, já que a API não expõe esse tipo de busca.

#### Scenario: Consultar sem informar nome
- **WHEN** o usuário aciona "Consultar" sem preencher o campo de nome completo
- **THEN** o sistema não faz a chamada e indica que o nome é obrigatório para consultar

#### Scenario: Buscar aluno por nome
- **WHEN** o usuário informa um nome completo (ou parte dele) e aciona "Consultar"
- **THEN** o sistema exibe os alunos cujo nome completo contém o termo buscado

#### Scenario: Refinar resultado por turma, situação ou nascimento
- **WHEN** o usuário já tem um resultado de busca por nome e preenche turma, situação e/ou data de nascimento
- **THEN** o sistema exibe apenas os alunos do resultado que também atendem aos filtros preenchidos, sem nova busca à API por esses campos

#### Scenario: Situação de matrícula exibida corretamente
- **WHEN** um aluno encontrado na busca não possui nenhuma matrícula registrada
- **THEN** o sistema exibe a situação "sem matrícula" para esse aluno, sem turma atual

### Requirement: Cadastro de aluno pela interface web
O sistema SHALL permitir cadastrar um novo aluno (nome completo e data de nascimento) a partir da tela de consulta de alunos, refletindo o comportamento já existente em `POST /alunos` — rejeitando o cadastro se algum campo obrigatório estiver ausente.

#### Scenario: Cadastro bem-sucedido
- **WHEN** o usuário informa nome completo e data de nascimento de um novo aluno e confirma
- **THEN** o sistema cria o aluno e exibe sua ficha, sem matrícula ainda

#### Scenario: Cadastro com dado obrigatório ausente
- **WHEN** o usuário tenta cadastrar um aluno sem nome completo ou sem data de nascimento
- **THEN** o sistema rejeita o cadastro e indica quais campos estão faltando

### Requirement: Matrícula de aluno em turma
O sistema SHALL permitir matricular um aluno sem matrícula ativa em uma turma de um ano letivo, e SHALL impedir a criação de uma nova matrícula ativa para um aluno que já possui matrícula ativa no mesmo ano letivo.

#### Scenario: Matricular aluno sem matrícula ativa
- **WHEN** o usuário seleciona uma turma e confirma a matrícula de um aluno sem matrícula ativa no ano letivo dessa turma
- **THEN** o sistema cria a matrícula com status ativa e a exibe na ficha do aluno

#### Scenario: Tentativa de matricular aluno já matriculado no ano
- **WHEN** o usuário tenta matricular um aluno que já possui matrícula ativa no mesmo ano letivo
- **THEN** o sistema exibe mensagem de erro e não cria nova matrícula

### Requirement: Transferência de aluno entre turmas
O sistema SHALL permitir transferir um aluno com matrícula ativa para outra turma, encerrando a matrícula atual e criando uma nova matrícula ativa na turma de destino na mesma operação.

#### Scenario: Transferir aluno para outra turma
- **WHEN** o usuário confirma a transferência de um aluno com matrícula ativa para uma turma de destino
- **THEN** o sistema encerra a matrícula atual e cria uma nova matrícula ativa na turma de destino, e ambas passam a aparecer no histórico do aluno

### Requirement: Navegação autenticada persistente
Não há operação de listagem em lote de matrículas (ver Requirement acima), então "matrículas" não é uma seção própria de navegação — matrícula e transferência são acessadas a partir da ficha de um aluno específico. O sistema SHALL exibir, em toda tela acessada após o login, uma navegação persistente entre painel, turmas e alunos, e SHALL indicar visualmente a tela atual.

#### Scenario: Navegar entre telas autenticadas
- **WHEN** o usuário autenticado seleciona outra seção na navegação
- **THEN** o sistema exibe a tela correspondente sem exigir novo login
