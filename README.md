# Sistema Escolar

Sistema de gestão administrativa escolar — matrícula, turmas, frequência e notas — construído de forma incremental, entrega por entrega, usando [OpenSpec](https://github.com/Fission-AI/OpenSpec) para planejamento.

**Usuários primários:** Secretaria escolar, Coordenação Pedagógica, Professores.
**Usuários secundários (fases futuras):** Pais/Responsáveis, Alunos, Direção.

## Status

| Entrega | Escopo | Status |
|---|---|---|
| 1. Cadastro & Matrícula | Ano letivo, turma, aluno, matrícula, transferência | ✅ Implementada (`apps/api`) |
| Interface web (Entrega 1) | Login, painel, turmas, alunos, matrícula/transferência | ✅ Implementada (`apps/web`) |
| 2. Montagem da Turma | Professor × disciplina × turma | 📋 Planejada |
| 3. Frequência | Professor lança presença por aula | 📋 Planejada |
| 4. Notas & Fechamento | Cálculo de média/aprovação/recuperação + boletim | 📋 Planejada |

O roadmap completo e o raciocínio por trás de cada entrega estão em `openspec/`.

## Estrutura do repositório

```
apps/
  api/              API REST (Node.js/TypeScript) — Entrega 1 implementada aqui
  web/              Interface web (Next.js) — login, painel, turmas, alunos, matrícula/transferência
openspec/
  config.yaml       Contexto do projeto (domínio, stack) lido automaticamente ao criar artefatos
  changes/          Uma pasta por entrega: proposal.md, specs/, design.md, tasks.md
  changes/archive/  Entregas já concluídas e arquivadas
  specs/            Specs principais — fonte de verdade atual do comportamento do sistema
.github/workflows/  CI (GitHub Actions) — roda a suíte de testes em todo push/PR contra main
.agents/skills/     Conteúdo das skills de terceiros (gitignorado — ver seção Skills)
.claude/            Configuração do Claude Code (comandos /opsx:*, skills, settings locais)
AGENTS.md           Instruções para agentes de IA trabalhando neste repositório
skills-lock.json    Lockfile das skills instaladas (fonte + hash de conteúdo)
```

## Ferramentas e skills instaladas

### OpenSpec

Sistema de desenvolvimento orientado a especificação: cada entrega nasce como uma proposta (`proposal.md`), specs comportamentais (`specs/<capability>/spec.md`), decisões técnicas (`design.md`) e uma checklist de implementação (`tasks.md`) — nessa ordem, antes de qualquer código.

- **Propósito neste projeto:** planejar e documentar cada entrega antes de implementar; manter proposal/specs/design/tasks coerentes entre si conforme o projeto evolui.
- **Instalação:** `npm install -g @fission-ai/openspec`
- **Uso:** CLI `openspec` (`openspec status`, `openspec validate`, `openspec list`) + comandos `/opsx:explore`, `/opsx:propose`, `/opsx:apply`, `/opsx:archive`, `/opsx:sync`, `/opsx:update` no Claude Code.
- **Docs:** https://github.com/Fission-AI/OpenSpec

### RTK (Rust Token Killer)

Proxy de linha de comando que reduz o consumo de tokens filtrando a saída de comandos de shell (ex.: `git status` → `rtk git status`) antes de retornar pro agente de IA.

- **Propósito:** produtividade do desenvolvedor durante sessões com Claude Code — não é uma dependência do projeto em si, é uma ferramenta pessoal configurada via hook.
- **Instalação:** `brew install rtk`
- **Atenção:** existe uma colisão de nome com outro pacote `rtk` (Rust Type Kit); confirme a instalação certa com `rtk --version` / `rtk gain`.
- **Docs:** https://www.rtk-ai.app/

### skills (gerenciador de skills para agentes de IA)

CLI que instala, atualiza e sincroniza "skills" (pacotes de instruções para agentes de IA) a partir de repositórios GitHub.

- **Propósito:** trazer conhecimento especializado (padrões de frontend, testes, documentação) pro agente sem escrever essas instruções manualmente a cada projeto.
- **Instalação:** não requer instalação fixa — roda sob demanda via `npx skills <comando>`.
- **Restaurar as skills deste projeto:** `npx skills experimental_install` (lê `skills-lock.json` e reinstala cada skill, conferindo o hash de conteúdo contra o que foi originalmente instalado).
- **Docs:** https://github.com/vercel-labs/skills

#### Skills instaladas

| Skill | Fonte | Propósito |
|---|---|---|
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) | Direção estética e escolhas de design intencionais em UI |
| `react-patterns` | [affaan-m/ECC](https://github.com/affaan-m/ECC) | Padrões React 18/19 (hooks, Suspense, Server/Client Components) |
| `react-testing` | [affaan-m/ECC](https://github.com/affaan-m/ECC) | Testes de componentes React (RTL, Vitest/Jest, MSW) |
| `react-native-patterns` | [affaan-m/ECC](https://github.com/affaan-m/ECC) | Padrões Expo/React Native (Expo Router, TanStack Query) |
| `coding-standards` | [affaan-m/ECC](https://github.com/affaan-m/ECC) | Convenções de código cross-project (nomenclatura, legibilidade) |
| `technical-documentation` | [openclaw/openclaw](https://github.com/openclaw/openclaw) | Escrita e revisão de documentação técnica |

> **Nota de segurança:** `affaan-m/ECC` e `openclaw/openclaw` são repositórios de terceiros, não revisados por nós. Skills rodam com permissão total do agente — vale revisar o `SKILL.md` de cada uma antes do primeiro uso real.

## Stack técnica

Definida em `openspec/config.yaml` (contexto lido automaticamente pelo OpenSpec ao gerar novos artefatos):

| Camada | Escolha | Docs |
|---|---|---|
| Frontend web | React (Next.js), Server Components + Server Actions (`apps/web`) | https://nextjs.org |
| Frontend mobile | Expo / React Native — ainda não implementado | — |
| Backend | Node.js/TypeScript, API REST (`apps/api`) | https://nodejs.org · https://www.typescriptlang.org |
| Framework HTTP | [Express](https://expressjs.com) | https://expressjs.com |
| ORM | [Prisma](https://www.prisma.io) | https://www.prisma.io |
| Validação | [Zod](https://zod.dev) | https://zod.dev |
| Banco de dados | PostgreSQL (uma instância por escola) | https://www.postgresql.org/docs/ |
| Testes | [Vitest](https://vitest.dev) + [Supertest](https://github.com/ladjs/supertest#readme) | https://vitest.dev |
| Dev runtime | [tsx](https://tsx.hirok.io) | https://tsx.hirok.io |

## Como rodar (apps/api)

### 1. Instalar

```bash
cd apps/api
npm install
npx prisma generate
```

### 2. Testar

```bash
npm test        # roda a suíte de testes (usa repositórios em memória, não precisa do banco)
```

### 3. Rodar em desenvolvimento

Requer um Postgres local — o `docker-compose.yml` sobe um pra você:

```bash
docker compose up -d           # Postgres em localhost:5432
cp .env.example .env
npx prisma migrate deploy      # aplica as migrations no banco local

npm run dev                    # inicia a API em http://localhost:3000, com reload automático
```

### 4. Compilar e rodar em produção

```bash
npm run build    # compila TypeScript -> dist/ (tsc)
npm start        # roda a versão compilada (node dist/server.js) — precisa do mesmo .env/banco do passo 3
```

## Como rodar (apps/web)

Requer `apps/api` rodando em `http://localhost:3000` (ver seção anterior) — `apps/web` não tem banco próprio, é só a interface sobre a API.

### 1. Instalar

```bash
cd apps/web
npm install
cp .env.example .env    # API_BASE_URL já aponta pra http://localhost:3000
```

### 2. Testar

```bash
npm test        # Vitest + Testing Library + MSW (mocka as chamadas a apps/api, não precisa da API rodando)
```

### 3. Rodar em desenvolvimento

```bash
npm run dev      # http://localhost:3001 (3000 já é usado por apps/api)
```

### 4. Compilar e rodar em produção

```bash
npm run build
npm start        # http://localhost:3001
```

## CI

Todo push e pull request contra `main` roda as suítes de teste de `apps/api` e `apps/web` automaticamente via GitHub Actions (`.github/workflows/ci.yml`).

`main` tem *branch protection* exigindo que o check `Test (apps/api)` passe antes de permitir merge — vale inclusive para o dono do repositório. Essa configuração vive nas settings do GitHub, não em arquivo versionado.

Toda change é implementada numa branch própria (nome = nome da change) e submetida via pull request — nunca commit direto em `main`. Ver `AGENTS.md` para os detalhes do fluxo.

## Planejamento e próximas entregas

Todo o histórico de decisões (por que cada entrega existe, o que ficou de fora, escolhas de modelo de dados) vive em `openspec/changes/`. Para ver o que está ativo:

```bash
openspec list
```

## Licença

Distribuído sob a [licença MIT](LICENSE). Usou, se inspirou ou fez um fork? Me marca ou avisa — fico feliz em saber!
