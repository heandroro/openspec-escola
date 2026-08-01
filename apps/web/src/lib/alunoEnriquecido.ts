import { listarMatriculasPorAluno, listarTurmasPorAnoLetivo } from "./api";
import type { Aluno, Turma } from "./types";

export type SituacaoAluno = "ATIVA" | "ENCERRADA" | "SEM";

export interface AlunoEnriquecido {
  aluno: Aluno;
  situacao: SituacaoAluno;
  turmaAtual: Turma | null;
}

/** Resolve, pra cada aluno, a matrícula ativa (se houver) e a turma correspondente.
 *  Não há GET /turmas/:id — turmas só são consultadas por ano letivo, então esta
 *  função faz cache por anoLetivoId pra não repetir a busca entre alunos. */
export async function enriquecerAlunos(alunos: Aluno[]): Promise<AlunoEnriquecido[]> {
  const turmasPorAno = new Map<string, Promise<Turma[]>>();

  function turmasDoAno(anoLetivoId: string): Promise<Turma[]> {
    let promise = turmasPorAno.get(anoLetivoId);
    if (!promise) {
      promise = listarTurmasPorAnoLetivo(anoLetivoId);
      turmasPorAno.set(anoLetivoId, promise);
    }
    return promise;
  }

  return Promise.all(
    alunos.map(async (aluno): Promise<AlunoEnriquecido> => {
      const matriculas = await listarMatriculasPorAluno(aluno.id);
      const ativa = matriculas.find((matricula) => matricula.status === "ATIVA");

      if (!ativa) {
        const teveMatricula = matriculas.length > 0;
        return { aluno, situacao: teveMatricula ? "ENCERRADA" : "SEM", turmaAtual: null };
      }

      const turmas = await turmasDoAno(ativa.anoLetivoId);
      const turmaAtual = turmas.find((turma) => turma.id === ativa.turmaId) ?? null;
      return { aluno, situacao: "ATIVA", turmaAtual };
    }),
  );
}
