## Context

Projeto greenfield — não há código, banco de dados ou stack técnica pré-existentes a considerar. Esta entrega fixa o modelo de dados fundacional (Ano Letivo, Turma, Aluno, Matrícula) sobre o qual as entregas seguintes (alocação de professor, frequência, notas) vão se apoiar. Ver proposal.md - Why para a motivação.

## Goals / Non-Goals

**Goals:**
- Definir o modelo de relacionamento entre Ano Letivo, Turma, Aluno e Matrícula.
- Definir como o ciclo de vida de uma matrícula (ativa → encerrada) é representado, de forma que transferência e histórico funcionem corretamente e sirvam de base para "frequência por matrícula" e "notas por matrícula" nas próximas entregas.
- Fixar a invariante de unicidade: um aluno tem no máximo uma matrícula ativa por ano letivo.

**Non-Goals:**
- Escolha de banco de dados, framework ou stack técnica — não há decisão de projeto registrada sobre isso ainda; fica para uma decisão técnica mais ampla, fora do escopo desta entrega específica.
- Controle de vaga/capacidade máxima por turma — não foi pedido nesta entrega (ver Riscos).
- Autenticação/autorização de usuários — assumido como resolvido em nível de plataforma, fora do escopo desta entrega.

## Decisions

**1. Matrícula é um registro com estado (ativa/encerrada), nunca excluído.**
Preserva o histórico de matrículas anteriores de um aluno, exigido pelo requirement de transferência e necessário para as entregas futuras saberem "em qual turma o aluno estava" em um dado período (relevante para frequência e notas históricas).
*Alternativa considerada*: sobrescrever a turma diretamente no registro do aluno — rejeitada por perder o histórico.

**2. Transferência = encerrar a matrícula atual + criar uma nova, não editar a turma da matrícula existente.**
Cada matrícula corresponde a exatamente uma turma durante um intervalo de tempo. Isso mantém a rastreabilidade de "o aluno esteve na Turma A de jan-mar e na Turma B de mar-dez" e evita ambiguidade quando entregas futuras precisarem vincular frequência/nota a uma matrícula específica.
*Alternativa considerada*: mutar o campo turma da matrícula existente — mais simples, mas perde o histórico que o requirement de transferência exige explicitamente.

**3. "No máximo uma matrícula ativa por (aluno, ano letivo)" é uma invariante de negócio garantida no momento da criação/transferência da matrícula.**
A validação ocorre ao matricular ou transferir, não é apenas uma constraint estrutural incidental — é o comportamento contratado pela spec de matrícula.
*Alternativa considerada*: permitir múltiplas matrículas ativas e resolver a ambiguidade na leitura — rejeitada por contrariar diretamente o requirement de matrícula.

**4. Turma pertence a exatamente um Ano Letivo (relação 1:N Ano Letivo → Turma).**
Mantém o modelo alinhado ao ciclo anual típico da educação básica. Turmas plurianuais/ciclos não são um caso conhecido nesta fase.
*Alternativa considerada*: turma independente de ano letivo, com matrícula referenciando o ano diretamente — rejeitada por complicar sem necessidade concreta identificada.

## Risks / Trade-offs

- [Risco] Sem conceito de vaga/capacidade máxima, uma turma pode receber matrículas ilimitadas sem aviso → Mitigação: decisão deliberada de escopo para esta entrega; adicionar depois é apenas uma validação extra sobre a matrícula existente, sem exigir mudança no modelo de dados.
- [Risco] Se a checagem de "matrícula ativa única" não for atômica, uma condição de corrida pode gerar duas matrículas ativas simultâneas para o mesmo aluno → Mitigação: a criação/transferência de matrícula deve validar e persistir de forma atômica (transação), não em dois passos separados.
- [Risco] Cadastro de aluno com apenas nome completo e data de nascimento pode não diferenciar alunos homônimos → Mitigação: aceitável para o MVP desta entrega; um campo de documento (ex: CPF) pode ser adicionado depois sem alterar a estrutura do modelo.
