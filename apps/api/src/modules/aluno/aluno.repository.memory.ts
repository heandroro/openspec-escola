import { randomUUID } from "node:crypto";
import { NotFoundError } from "../../domain/errors.js";
import type { Aluno, AlunoRepository } from "./aluno.types.js";

export class InMemoryAlunoRepository implements AlunoRepository {
  private readonly alunos = new Map<string, Aluno>();

  async create(data: { nomeCompleto: string; dataNascimento: string }): Promise<Aluno> {
    const aluno: Aluno = { id: randomUUID(), ...data };
    this.alunos.set(aluno.id, aluno);
    return aluno;
  }

  async findById(id: string): Promise<Aluno | null> {
    return this.alunos.get(id) ?? null;
  }

  async searchByNome(termo: string): Promise<Aluno[]> {
    const termoNormalizado = termo.trim().toLowerCase();
    return [...this.alunos.values()]
      .filter((aluno) => aluno.nomeCompleto.toLowerCase().includes(termoNormalizado))
      .sort((a, b) => a.nomeCompleto.localeCompare(b.nomeCompleto));
  }

  async update(
    id: string,
    data: { nomeCompleto: string; dataNascimento: string },
  ): Promise<Aluno> {
    const existente = this.alunos.get(id);
    if (!existente) throw new NotFoundError("Aluno", id);
    const atualizado: Aluno = { ...existente, ...data };
    this.alunos.set(id, atualizado);
    return atualizado;
  }
}
