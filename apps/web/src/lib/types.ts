// Espelha apps/api/src/modules/*/*.types.ts — sem pacote compartilhado nesta fase (ver design.md).

export interface AnoLetivo {
  id: string;
  ano: number;
}

export interface Turma {
  id: string;
  nome: string;
  anoLetivoId: string;
}

export interface Aluno {
  id: string;
  nomeCompleto: string;
  dataNascimento: string; // ISO date (YYYY-MM-DD)
}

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
