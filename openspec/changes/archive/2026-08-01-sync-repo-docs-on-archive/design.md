## Context

O repositório não tem `AGENTS.md`, `CONTRIBUTING.md` nem `CLAUDE.md` de projeto — só `README.md`. A skill `technical-documentation` (`.agents/skills/technical-documentation/`) trata `AGENTS.md` como arquivo canônico de instrução de agente quando presente, e sua referência `agent-and-contributing.md` recomenda mantê-lo concreto (comandos e paths reais), com fronteiras de comportamento explícitas (`Always`/`Ask first`/`Never`) e compacto — não um runbook longo.

A skill `openspec-archive-change` já lê `operations.archive.guidance` de `openspec/config.yaml` a cada archive (`openspec instructions archive --change "<name>" --json`) e trata como orientação consultiva a considerar. Ver `proposal.md` - Why para o drift real já encontrado no README.

## Goals / Non-Goals

**Goals:**
- Ter um `AGENTS.md` que uma sessão de agente nova consiga usar para entender o fluxo OpenSpec deste projeto sem depender de histórico de conversa.
- Corrigir o drift concreto já identificado no README (referência a change arquivada; estrutura do repositório desatualizada).
- Deixar uma orientação consultiva registrada para archives futuros considerarem esse realinhamento — sem torná-la obrigatória ou bloqueante.

**Non-Goals:**
- Garantir mecanicamente que a documentação nunca fique desatualizada — a orientação é consultiva, segue o mesmo modelo de `operationGuidance` já usado em `apply`/`archive` (advisory, não enforcement).
- `CONTRIBUTING.md` (ver proposal.md - Impact).
- Documentar convenções de código (isso já é papel de `coding-standards` e das demais skills instaladas, listadas no próprio README).

## Decisions

**Conteúdo do `AGENTS.md`: fluxo OpenSpec + convenções específicas deste repo, não um manual genérico do OpenSpec.**
Estrutura: (1) visão geral de uma linha do projeto e onde ficam specs/changes; (2) o ciclo `proposal → specs → design → tasks → apply → archive` e os comandos `/opsx:*` que cada etapa usa; (3) a convenção de `skip_specs: true` já em uso (mudanças que não alteram comportamento observável no nível em que os specs estão escritos — ex. refatoração de rota, cobertura de teste, documentação), com as duas changes já arquivadas que a usaram como referência; (4) onde rodar testes/build (`apps/api`, já documentado no README — apontar pra lá em vez de duplicar). Não duplica o "Como rodar" do README; referencia.

**Correção do README: trocar o comando com nome de change fixo por um que não fique obsoleto sozinho.**
`openspec status --change cadastro-matricula` vira `openspec list` (mostra as changes ativas no momento, sem precisar saber o nome de nenhuma) — resolve a causa raiz (um comando com nome hardcoded de uma change específica sempre vai ficar stale quando ela for arquivada), não só o sintoma.

**Texto da guidance em `operations.archive.guidance`, redigido para ser algo que o agente de fato consiga seguir.**
A skill de archive trata guidance como texto livre considerado e seguido "quando aplicável e compatível com o fluxo". Uma entrada vaga ("mantenha a documentação atualizada") tende a ser ignorada por falta de ação concreta. A entrada proposta nomeia o quê, onde, e com qual skill:
> "Depois de arquivar, considere se README.md (seções Status e Estrutura do repositório) e AGENTS.md ainda refletem o estado atual do projeto; se não, use a skill technical-documentation para atualizá-los."

## Risks / Trade-offs

- [Risco] A guidance é consultiva — um archive futuro pode simplesmente não seguir, e a documentação volta a driftar → Mitigação: nenhuma estrutural (é o modelo existente de `operationGuidance`); o `AGENTS.md` documentando essa convenção já ajuda uma sessão futura a lembrar de considerar isso mesmo sem reler o guidance.
- [Risco] `AGENTS.md` vira mais um arquivo pra manter em sincronia, e não menos → Mitigação: mantê-lo deliberadamente pequeno e referenciando o README em vez de duplicar conteúdo (ver Decisions).
- [Trade-off] Sem verificação automatizada de que README/AGENTS.md estão corretos — diferente de `ci-pipeline` ou do teste de contrato de `add-openapi-docs`, aqui não há como testar "a documentação está atualizada" mecanicamente. Aceito conscientemente (ver proposal.md - Capabilities, motivo do `skip_specs`).

## Migration Plan

Mudança aditiva, só documentação e configuração:
1. Criar `AGENTS.md` na raiz.
2. Corrigir `README.md` (comando stale + estrutura do repositório).
3. Adicionar `operations.archive.guidance` em `openspec/config.yaml`.
4. Validar: `openspec list` (comando que substitui a referência stale) roda e mostra o estado real; nenhum outro arquivo requer mudança.

Rollback: reverter o commit — nenhum código ou estado persistido envolvido.
