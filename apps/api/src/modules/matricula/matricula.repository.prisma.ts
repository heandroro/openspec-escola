import type { PrismaClient } from "@prisma/client";
import { ConflictError, NotFoundError } from "../../domain/errors.js";
import type { Matricula, MatriculaRepository } from "./matricula.types.js";

function toDomain(row: {
  id: string;
  alunoId: string;
  turmaId: string;
  anoLetivoId: string;
  status: string;
  iniciadaEm: Date;
  encerradaEm: Date | null;
  observacoes: string | null;
}): Matricula {
  return {
    id: row.id,
    alunoId: row.alunoId,
    turmaId: row.turmaId,
    anoLetivoId: row.anoLetivoId,
    status: row.status as Matricula["status"],
    iniciadaEm: row.iniciadaEm.toISOString(),
    encerradaEm: row.encerradaEm ? row.encerradaEm.toISOString() : null,
    observacoes: row.observacoes,
  };
}

export class PrismaMatriculaRepository implements MatriculaRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async matricular(data: {
    alunoId: string;
    turmaId: string;
    anoLetivoId: string;
  }): Promise<Matricula> {
    // Transação serializável: garante que a checagem de matrícula ativa e a
    // criação ocorram atomicamente, mesmo sob concorrência. O índice único
    // parcial em (aluno_id, ano_letivo_id) WHERE status = 'ATIVA' (ver
    // prisma/migrations) é a segunda camada de defesa contra a mesma condição
    // de corrida, conforme design.md.
    return this.prisma.$transaction(async (tx) => {
      const ativaExistente = await tx.matricula.findFirst({
        where: { alunoId: data.alunoId, anoLetivoId: data.anoLetivoId, status: "ATIVA" },
      });
      if (ativaExistente) {
        throw new ConflictError(
          `Aluno já possui matrícula ativa (${ativaExistente.id}) nesse ano letivo`,
        );
      }
      const row = await tx.matricula.create({ data: { ...data, status: "ATIVA" } });
      return toDomain(row);
    }, { isolationLevel: "Serializable" });
  }

  async findById(id: string): Promise<Matricula | null> {
    const row = await this.prisma.matricula.findUnique({ where: { id } });
    return row ? toDomain(row) : null;
  }

  async findAtivaPorAlunoEAno(alunoId: string, anoLetivoId: string): Promise<Matricula | null> {
    const row = await this.prisma.matricula.findFirst({
      where: { alunoId, anoLetivoId, status: "ATIVA" },
    });
    return row ? toDomain(row) : null;
  }

  async listarPorAluno(alunoId: string): Promise<Matricula[]> {
    const rows = await this.prisma.matricula.findMany({
      where: { alunoId },
      orderBy: { iniciadaEm: "desc" },
    });
    return rows.map(toDomain);
  }

  async listarAtivasPorTurma(turmaId: string): Promise<Matricula[]> {
    const rows = await this.prisma.matricula.findMany({
      where: { turmaId, status: "ATIVA" },
    });
    return rows.map(toDomain);
  }

  async atualizarObservacoes(id: string, observacoes: string): Promise<Matricula> {
    try {
      const row = await this.prisma.matricula.update({ where: { id }, data: { observacoes } });
      return toDomain(row);
    } catch {
      throw new NotFoundError("Matrícula", id);
    }
  }

  async transferir(data: {
    matriculaAtualId: string;
    turmaDestinoId: string;
  }): Promise<{ encerrada: Matricula; nova: Matricula }> {
    return this.prisma.$transaction(async (tx) => {
      const atual = await tx.matricula.findUnique({ where: { id: data.matriculaAtualId } });
      if (!atual) throw new NotFoundError("Matrícula", data.matriculaAtualId);
      if (atual.status !== "ATIVA") {
        throw new ConflictError("Não há matrícula ativa para transferir");
      }

      const agora = new Date();
      const encerradaRow = await tx.matricula.update({
        where: { id: atual.id },
        data: { status: "ENCERRADA", encerradaEm: agora },
      });
      const novaRow = await tx.matricula.create({
        data: {
          alunoId: atual.alunoId,
          turmaId: data.turmaDestinoId,
          anoLetivoId: atual.anoLetivoId,
          status: "ATIVA",
          iniciadaEm: agora,
        },
      });

      return { encerrada: toDomain(encerradaRow), nova: toDomain(novaRow) };
    }, { isolationLevel: "Serializable" });
  }
}
