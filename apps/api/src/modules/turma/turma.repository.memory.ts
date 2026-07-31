import { randomUUID } from "node:crypto";
import type { Turma, TurmaRepository } from "./turma.types.js";

export class InMemoryTurmaRepository implements TurmaRepository {
  private readonly turmas = new Map<string, Turma>();

  async create(data: { nome: string; anoLetivoId: string }): Promise<Turma> {
    const turma: Turma = { id: randomUUID(), ...data };
    this.turmas.set(turma.id, turma);
    return turma;
  }

  async findByNomeInAnoLetivo(anoLetivoId: string, nome: string): Promise<Turma | null> {
    for (const turma of this.turmas.values()) {
      if (turma.anoLetivoId === anoLetivoId && turma.nome === nome) return turma;
    }
    return null;
  }

  async findById(id: string): Promise<Turma | null> {
    return this.turmas.get(id) ?? null;
  }

  async listByAnoLetivo(anoLetivoId: string): Promise<Turma[]> {
    return [...this.turmas.values()]
      .filter((turma) => turma.anoLetivoId === anoLetivoId)
      .sort((a, b) => a.nome.localeCompare(b.nome));
  }
}
