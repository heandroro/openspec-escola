## Why

O README já está desatualizado: manda rodar `openspec status --change cadastro-matricula`, mas essa change foi arquivada há várias changes atrás (está em `openspec/changes/archive/2026-07-31-cadastro-matricula/`) — o comando não acha mais nada. A seção "Estrutura do repositório" também não menciona `.github/workflows/`, que existe desde `add-ci-pipeline`. E não existe nenhum `AGENTS.md` — a única referência de como este projeto funciona (fluxo OpenSpec, convenções como `skip_specs`) está espalhada na cabeça de quem participou das conversas, não em arquivo nenhum.

Isso importa mais aqui do que num projeto qualquer: este repositório é conduzido quase inteiramente por sessões de agente (Claude Code + OpenSpec). Uma sessão nova, sem esse contexto, começa do zero.

## What Changes

- Cria `AGENTS.md` documentando o fluxo OpenSpec deste projeto: onde ficam specs e changes, o ciclo proposal → specs → design → tasks → apply → archive, e a convenção de `skip_specs` (já usada em `nest-matricula-listing-routes` e `cover-404-behavior` para mudanças que não alteram comportamento observável no nível em que os specs estão escritos).
- Corrige o README: remove a referência a uma change específica já arquivada; adiciona `.github/workflows/` na estrutura do repositório.
- Adiciona `operations.archive.guidance` em `openspec/config.yaml` instruindo que, ao final de um archive, vale considerar atualizar README.md e AGENTS.md com a skill `technical-documentation` caso tenham ficado desalinhados.

## Capabilities

### New Capabilities

(nenhuma)

### Modified Capabilities

(nenhuma — ver nota abaixo)

Esta change declara `skip_specs: true`. Diferente de `ci-pipeline` (onde existe um comportamento mecanicamente verificável — o check do GitHub Actions existe e passa ou falha), manter documentação em sincronia via orientação consultiva seguida por julgamento do agente não é comportamento testável no nível em que specs descrevem — é convenção de processo, não uma capacidade do Sistema Escolar.

## Impact

- **Arquivos afetados:** novo `AGENTS.md` na raiz; `README.md` (correções pontuais); `openspec/config.yaml` (nova seção `operations.archive.guidance`). Nenhum código de `apps/api` é tocado.
- **Fora de escopo:** `CONTRIBUTING.md` — projeto pessoal, sem contribuidores externos esperados no momento (decisão já tomada na change de licenciamento). Nenhuma automação nova (CI, script) — o mecanismo é a guidance consultiva que a skill `openspec-archive-change` já lê hoje.
