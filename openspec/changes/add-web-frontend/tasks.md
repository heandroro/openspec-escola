## 1. Setup do app

- [x] 1.1 Criar `apps/web` (Next.js, App Router, TypeScript)
- [x] 1.2 Configurar variável de ambiente com a URL base de `apps/api`
- [x] 1.3 Criar tipos de domínio espelhados (`AnoLetivo`, `Turma`, `Aluno`, `Matricula`) conferidos contra `apps/api/src/modules/*/*.types.ts` (sem `Usuario`: não há endpoint que devolva dados do usuário logado, login só usa email/senha como input)
- [x] 1.4 Criar helper de fetch server-side que repassa o cookie `escola_session` da requisição recebida para as chamadas a `apps/api`
- [x] 1.5 Traduzir o sistema visual do protótipo (moldura/tela/cartão, carimbos de status, linha de margem) em tokens/CSS da entrega, seguindo frontend-design

## 2. Autenticação e navegação

- [x] 2.1 Tela de login (`/login`): formulário e-mail/senha, Server Action que chama `POST /login` e repassa o `Set-Cookie` da resposta ao navegador
- [x] 2.2 Middleware/verificação de sessão: redirecionar para `/login` quando a sessão estiver ausente ou expirada
- [x] 2.3 Layout autenticado com navegação persistente (painel, turmas, alunos) e indicação visual da tela atual
- [x] 2.4 Ação de logout (Server Action que chama `POST /logout` e limpa o cookie)

## 3. Painel

- [x] 3.1 Server Component do painel: buscar turmas do ano letivo corrente e agregar matrículas ativas por turma
- [x] 3.2 Exibir indicadores (contagem de turmas e de matrículas ativas); "encerradas" e "lançamentos recentes" ficam fora desta change (ver spec)

## 4. Turmas

- [x] 4.1 Server Component de listagem de turmas por ano letivo, com contagem de alunos matriculados por turma
- [x] 4.2 Seletor de ano letivo na listagem

## 5. Alunos

- [x] 5.1 Server Component de consulta de alunos com nome, data de nascimento, turma atual e situação da matrícula
- [x] 5.2 Formulário com nome completo (obrigatório), turma, situação e nascimento, e botão "Consultar" ao lado de "+ Novo aluno"
- [x] 5.3 Buscar por nome via `GET /alunos?nome=`, refletido na URL/query da consulta
- [x] 5.4 Enriquecer cada resultado com a matrícula atual (turma + situação) e refinar client-side pelos filtros de turma/situação/nascimento
- [x] 5.5 Tela "+ Novo aluno" (`/alunos/novo`): formulário nome completo + nascimento, Server Action que chama `POST /alunos`

## 6. Matrícula e transferência

- [x] 6.1 Tela de ficha do aluno: matrícula ativa atual (se houver) e histórico de matrículas anteriores
- [x] 6.2 Server Action de matrícula: selecionar turma/ano letivo e matricular aluno sem matrícula ativa nesse ano
- [x] 6.3 Tratar e exibir o erro de matrícula duplicada (aluno já ativo no ano letivo)
- [x] 6.4 Server Action de transferência: selecionar turma de destino, encerrar matrícula atual e criar a nova na mesma operação

## 7. Testes

- [x] 7.1 Teste do fluxo de login (sucesso e credenciais inválidas) seguindo react-testing
- [x] 7.2 Teste do fluxo de matrícula e do fluxo de transferência (cobrindo o caso de erro de matrícula duplicada)

## 8. Fechamento

- [x] 8.1 Rodar `npm test` em `apps/api` (sem regressão) e a suíte de `apps/web`
- [x] 8.2 Revisar README.md (seções Status e Estrutura do repositório) para incluir `apps/web`
- [x] 8.3 Adicionar job de CI para `apps/web` agora que a suíte existe (proposal.md sinalizava isso como pendente até haver testes); não altera o check obrigatório de branch protection (`Test (apps/api)`), que é configuração do GitHub fora do repo
