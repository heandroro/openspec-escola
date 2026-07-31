export type StatusMatricula = "ATIVA" | "ENCERRADA";

export interface Matricula {
  id: string;
  alunoId: string;
  turmaId: string;
  anoLetivoId: string;
  status: StatusMatricula;
  iniciadaEm: string; // ISO datetime
  encerradaEm: string | null;
  observacoes: string | null;
}

export interface MatriculaRepository {
  /** Cria a matrícula de forma atômica; rejeita se já existir matrícula ativa do aluno nesse ano letivo. */
  matricular(data: { alunoId: string; turmaId: string; anoLetivoId: string }): Promise<Matricula>;

  findById(id: string): Promise<Matricula | null>;
  findAtivaPorAlunoEAno(alunoId: string, anoLetivoId: string): Promise<Matricula | null>;
  listarPorAluno(alunoId: string): Promise<Matricula[]>;
  listarAtivasPorTurma(turmaId: string): Promise<Matricula[]>;
  atualizarObservacoes(id: string, observacoes: string): Promise<Matricula>;

  /** Encerra a matrícula de origem e cria a nova na turma de destino, de forma atômica. */
  transferir(data: {
    matriculaAtualId: string;
    turmaDestinoId: string;
  }): Promise<{ encerrada: Matricula; nova: Matricula }>;
}
