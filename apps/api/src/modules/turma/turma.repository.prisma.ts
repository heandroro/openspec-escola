import type { PrismaClient } from "@prisma/client";
import type { Turma, TurmaRepository } from "./turma.types.js";

export class PrismaTurmaRepository implements TurmaRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: { nome: string; anoLetivoId: string }): Promise<Turma> {
    return this.prisma.turma.create({ data });
  }

  async findByNomeInAnoLetivo(anoLetivoId: string, nome: string): Promise<Turma | null> {
    return this.prisma.turma.findUnique({
      where: { anoLetivoId_nome: { anoLetivoId, nome } },
    });
  }

  async findById(id: string): Promise<Turma | null> {
    return this.prisma.turma.findUnique({ where: { id } });
  }

  async listByAnoLetivo(anoLetivoId: string): Promise<Turma[]> {
    return this.prisma.turma.findMany({ where: { anoLetivoId }, orderBy: { nome: "asc" } });
  }
}
