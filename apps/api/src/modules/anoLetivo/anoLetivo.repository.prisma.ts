import type { PrismaClient } from "@prisma/client";
import type { AnoLetivo, AnoLetivoRepository } from "./anoLetivo.types.js";

export class PrismaAnoLetivoRepository implements AnoLetivoRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(ano: number): Promise<AnoLetivo> {
    return this.prisma.anoLetivo.create({ data: { ano } });
  }

  async findByAno(ano: number): Promise<AnoLetivo | null> {
    return this.prisma.anoLetivo.findUnique({ where: { ano } });
  }

  async findById(id: string): Promise<AnoLetivo | null> {
    return this.prisma.anoLetivo.findUnique({ where: { id } });
  }

  async list(): Promise<AnoLetivo[]> {
    return this.prisma.anoLetivo.findMany({ orderBy: { ano: "asc" } });
  }
}
