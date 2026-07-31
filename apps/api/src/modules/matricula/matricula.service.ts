import { ConflictError, NotFoundError, ValidationError } from "../../domain/errors.js";
import type { AlunoRepository } from "../aluno/aluno.types.js";
import type { TurmaRepository } from "../turma/turma.types.js";
import type { Matricula, MatriculaRepository } from "./matricula.types.js";

export class MatriculaService {
  constructor(
    private readonly matriculaRepo: MatriculaRepository,
    private readonly alunoRepo: AlunoRepository,
    private readonly turmaRepo: TurmaRepository,
  ) {}

  async matricular(data: { alunoId: string; turmaId: string }): Promise<Matricula> {
    const aluno = await this.alunoRepo.findById(data.alunoId);
    if (!aluno) {
      throw new ValidationError("Aluno não existe", { alunoId: "não encontrado" });
    }
    const turma = await this.turmaRepo.findById(data.turmaId);
    if (!turma) {
      throw new ValidationError("Turma não existe", { turmaId: "não encontrada" });
    }

    return this.matriculaRepo.matricular({
      alunoId: data.alunoId,
      turmaId: data.turmaId,
      anoLetivoId: turma.anoLetivoId,
    });
  }

  async buscarPorId(id: string): Promise<Matricula> {
    const matricula = await this.matriculaRepo.findById(id);
    if (!matricula) throw new NotFoundError("Matrícula", id);
    return matricula;
  }

  async listarPorAluno(alunoId: string): Promise<Matricula[]> {
    const aluno = await this.alunoRepo.findById(alunoId);
    if (!aluno) throw new NotFoundError("Aluno", alunoId);
    return this.matriculaRepo.listarPorAluno(alunoId);
  }

  async listarAtivasPorTurma(turmaId: string): Promise<Matricula[]> {
    const turma = await this.turmaRepo.findById(turmaId);
    if (!turma) throw new NotFoundError("Turma", turmaId);
    return this.matriculaRepo.listarAtivasPorTurma(turmaId);
  }

  async editarObservacoes(id: string, observacoes: string): Promise<Matricula> {
    return this.matriculaRepo.atualizarObservacoes(id, observacoes);
  }

  async transferir(data: {
    alunoId: string;
    turmaDestinoId: string;
  }): Promise<{ encerrada: Matricula; nova: Matricula }> {
    const aluno = await this.alunoRepo.findById(data.alunoId);
    if (!aluno) {
      throw new ValidationError("Aluno não existe", { alunoId: "não encontrado" });
    }
    const turmaDestino = await this.turmaRepo.findById(data.turmaDestinoId);
    if (!turmaDestino) {
      throw new ValidationError("Turma de destino não existe", { turmaDestinoId: "não encontrada" });
    }

    const matriculaAtual = await this.matriculaRepo.findAtivaPorAlunoEAno(
      data.alunoId,
      turmaDestino.anoLetivoId,
    );
    if (!matriculaAtual) {
      throw new ConflictError("Não há matrícula ativa para transferir nesse ano letivo");
    }
    if (matriculaAtual.turmaId === data.turmaDestinoId) {
      throw new ConflictError("Aluno já está matriculado nessa turma");
    }

    return this.matriculaRepo.transferir({
      matriculaAtualId: matriculaAtual.id,
      turmaDestinoId: data.turmaDestinoId,
    });
  }
}
