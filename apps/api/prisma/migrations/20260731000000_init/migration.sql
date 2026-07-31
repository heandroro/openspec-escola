-- CreateEnum
CREATE TYPE "StatusMatricula" AS ENUM ('ATIVA', 'ENCERRADA');

-- CreateTable
CREATE TABLE "ano_letivo" (
    "id" TEXT NOT NULL,
    "ano" INTEGER NOT NULL,

    CONSTRAINT "ano_letivo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "turma" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "ano_letivo_id" TEXT NOT NULL,

    CONSTRAINT "turma_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aluno" (
    "id" TEXT NOT NULL,
    "nome_completo" TEXT NOT NULL,
    "data_nascimento" DATE NOT NULL,

    CONSTRAINT "aluno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matricula" (
    "id" TEXT NOT NULL,
    "aluno_id" TEXT NOT NULL,
    "turma_id" TEXT NOT NULL,
    "ano_letivo_id" TEXT NOT NULL,
    "status" "StatusMatricula" NOT NULL DEFAULT 'ATIVA',
    "iniciada_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "encerrada_em" TIMESTAMP(3),
    "observacoes" TEXT,

    CONSTRAINT "matricula_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ano_letivo_ano_key" ON "ano_letivo"("ano");

-- CreateIndex
CREATE UNIQUE INDEX "turma_ano_letivo_id_nome_key" ON "turma"("ano_letivo_id", "nome");

-- CreateIndex
CREATE INDEX "matricula_aluno_id_ano_letivo_id_idx" ON "matricula"("aluno_id", "ano_letivo_id");

-- CreateIndex
CREATE INDEX "matricula_turma_id_status_idx" ON "matricula"("turma_id", "status");

-- AddForeignKey
ALTER TABLE "turma" ADD CONSTRAINT "turma_ano_letivo_id_fkey" FOREIGN KEY ("ano_letivo_id") REFERENCES "ano_letivo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matricula" ADD CONSTRAINT "matricula_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "aluno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matricula" ADD CONSTRAINT "matricula_turma_id_fkey" FOREIGN KEY ("turma_id") REFERENCES "turma"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Invariante de negócio (ver design.md, decisão 3): no máximo uma matrícula
-- ATIVA por (aluno, ano letivo). Não expressável em prisma/schema.prisma sem
-- preview features, então é adicionada aqui como SQL puro. Esta é a segunda
-- camada de defesa: a checagem primária ocorre em transação na camada de
-- aplicação (ver matricula.repository.prisma.ts).
CREATE UNIQUE INDEX "matricula_aluno_ativa_por_ano_letivo"
    ON "matricula" ("aluno_id", "ano_letivo_id")
    WHERE "status" = 'ATIVA';
