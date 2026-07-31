export interface Aluno {
  id: string;
  nomeCompleto: string;
  dataNascimento: string; // ISO date (YYYY-MM-DD)
}

export interface AlunoRepository {
  create(data: { nomeCompleto: string; dataNascimento: string }): Promise<Aluno>;
  findById(id: string): Promise<Aluno | null>;
  searchByNome(termo: string): Promise<Aluno[]>;
  update(id: string, data: { nomeCompleto: string; dataNascimento: string }): Promise<Aluno>;
}
