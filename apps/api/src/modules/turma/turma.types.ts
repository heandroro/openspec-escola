export interface Turma {
  id: string;
  nome: string;
  anoLetivoId: string;
}

export interface TurmaRepository {
  create(data: { nome: string; anoLetivoId: string }): Promise<Turma>;
  findByNomeInAnoLetivo(anoLetivoId: string, nome: string): Promise<Turma | null>;
  findById(id: string): Promise<Turma | null>;
  listByAnoLetivo(anoLetivoId: string): Promise<Turma[]>;
}
