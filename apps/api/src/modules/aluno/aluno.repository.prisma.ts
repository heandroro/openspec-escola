import type { PrismaClient } from "@prisma/client";
import { NotFoundError } from "../../domain/errors.js";
import type { Aluno, AlunoRepository } from "./aluno.types.js";

function toDomain(row: { id: string; nomeCompleto: string; dataNascimento: Date }): Aluno {
  return {
    id: row.id,
    nomeCompleto: row.nomeCompleto,
    dataNascimento: row.dataNascimento.toISOString().slice(0, 10),
  };
}

export class PrismaAlunoRepository implements AlunoRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: { nomeCompleto: string; dataNascimento: string }): Promise<Aluno> {
    const row = await this.prisma.aluno.create({
      data: { nomeCompleto: data.nomeCompleto, dataNascimento: new Date(data.dataNascimento) },
    });
    return toDomain(row);
  }

  async findById(id: string): Promise<Aluno | null> {
    const row = await this.prisma.aluno.findUnique({ where: { id } });
    return row ? toDomain(row) : null;
  }

  async searchByNome(termo: string): Promise<Aluno[]> {
    const rows = await this.prisma.aluno.findMany({
      where: { nomeCompleto: { contains: termo, mode: "insensitive" } },
      orderBy: { nomeCompleto: "asc" },
    });
    return rows.map(toDomain);
  }

  async update(
    id: string,
    data: { nomeCompleto: string; dataNascimento: string },
  ): Promise<Aluno> {
    try {
      const row = await this.prisma.aluno.update({
        where: { id },
        data: { nomeCompleto: data.nomeCompleto, dataNascimento: new Date(data.dataNascimento) },
      });
      return toDomain(row);
    } catch {
      throw new NotFoundError("Aluno", id);
    }
  }
}
