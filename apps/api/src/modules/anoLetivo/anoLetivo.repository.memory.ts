import { randomUUID } from "node:crypto";
import type { AnoLetivo, AnoLetivoRepository } from "./anoLetivo.types.js";

export class InMemoryAnoLetivoRepository implements AnoLetivoRepository {
  private readonly anosLetivos = new Map<string, AnoLetivo>();

  async create(ano: number): Promise<AnoLetivo> {
    const anoLetivo: AnoLetivo = { id: randomUUID(), ano };
    this.anosLetivos.set(anoLetivo.id, anoLetivo);
    return anoLetivo;
  }

  async findByAno(ano: number): Promise<AnoLetivo | null> {
    for (const anoLetivo of this.anosLetivos.values()) {
      if (anoLetivo.ano === ano) return anoLetivo;
    }
    return null;
  }

  async findById(id: string): Promise<AnoLetivo | null> {
    return this.anosLetivos.get(id) ?? null;
  }

  async list(): Promise<AnoLetivo[]> {
    return [...this.anosLetivos.values()].sort((a, b) => a.ano - b.ano);
  }
}
