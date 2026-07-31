import { randomUUID } from "node:crypto";
import { ConflictError, NotFoundError } from "../../domain/errors.js";
import type { Matricula, MatriculaRepository } from "./matricula.types.js";

export class InMemoryMatriculaRepository implements MatriculaRepository {
  private readonly matriculas = new Map<string, Matricula>();

  async matricular(data: {
    alunoId: string;
    turmaId: string;
    anoLetivoId: string;
  }): Promise<Matricula> {
    // Nenhum `await` entre a checagem e a escrita: em Node.js (single-threaded),
    // isso garante atomicidade equivalente à transação usada na implementação Prisma.
    const ativaExistente = await this.findAtivaPorAlunoEAno(data.alunoId, data.anoLetivoId);
    if (ativaExistente) {
      throw new ConflictError(
        `Aluno já possui matrícula ativa (${ativaExistente.id}) nesse ano letivo`,
      );
    }

    const matricula: Matricula = {
      id: randomUUID(),
      alunoId: data.alunoId,
      turmaId: data.turmaId,
      anoLetivoId: data.anoLetivoId,
      status: "ATIVA",
      iniciadaEm: new Date().toISOString(),
      encerradaEm: null,
      observacoes: null,
    };
    this.matriculas.set(matricula.id, matricula);
    return matricula;
  }

  async findById(id: string): Promise<Matricula | null> {
    return this.matriculas.get(id) ?? null;
  }

  async findAtivaPorAlunoEAno(alunoId: string, anoLetivoId: string): Promise<Matricula | null> {
    for (const matricula of this.matriculas.values()) {
      if (
        matricula.alunoId === alunoId &&
        matricula.anoLetivoId === anoLetivoId &&
        matricula.status === "ATIVA"
      ) {
        return matricula;
      }
    }
    return null;
  }

  async listarPorAluno(alunoId: string): Promise<Matricula[]> {
    return [...this.matriculas.values()]
      .filter((matricula) => matricula.alunoId === alunoId)
      .sort((a, b) => b.iniciadaEm.localeCompare(a.iniciadaEm));
  }

  async listarAtivasPorTurma(turmaId: string): Promise<Matricula[]> {
    return [...this.matriculas.values()].filter(
      (matricula) => matricula.turmaId === turmaId && matricula.status === "ATIVA",
    );
  }

  async atualizarObservacoes(id: string, observacoes: string): Promise<Matricula> {
    const existente = this.matriculas.get(id);
    if (!existente) throw new NotFoundError("Matrícula", id);
    const atualizada: Matricula = { ...existente, observacoes };
    this.matriculas.set(id, atualizada);
    return atualizada;
  }

  async transferir(data: {
    matriculaAtualId: string;
    turmaDestinoId: string;
  }): Promise<{ encerrada: Matricula; nova: Matricula }> {
    const atual = this.matriculas.get(data.matriculaAtualId);
    if (!atual) throw new NotFoundError("Matrícula", data.matriculaAtualId);
    if (atual.status !== "ATIVA") {
      throw new ConflictError("Não há matrícula ativa para transferir");
    }

    const agora = new Date().toISOString();
    const encerrada: Matricula = { ...atual, status: "ENCERRADA", encerradaEm: agora };
    this.matriculas.set(encerrada.id, encerrada);

    const nova: Matricula = {
      id: randomUUID(),
      alunoId: atual.alunoId,
      turmaId: data.turmaDestinoId,
      anoLetivoId: atual.anoLetivoId,
      status: "ATIVA",
      iniciadaEm: agora,
      encerradaEm: null,
      observacoes: null,
    };
    this.matriculas.set(nova.id, nova);

    return { encerrada, nova };
  }
}
