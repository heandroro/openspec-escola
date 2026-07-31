import { ValidationError } from "../../domain/errors.js";
import type { Aluno, AlunoRepository } from "./aluno.types.js";

function validarCamposObrigatorios(data: { nomeCompleto: string; dataNascimento: string }): void {
  const fields: Record<string, string> = {};
  if (!data.nomeCompleto?.trim()) fields.nomeCompleto = "nome completo é obrigatório";
  if (!data.dataNascimento?.trim()) fields.dataNascimento = "data de nascimento é obrigatória";
  if (Object.keys(fields).length > 0) {
    throw new ValidationError("Dados cadastrais incompletos", fields);
  }
}

export class AlunoService {
  constructor(private readonly repo: AlunoRepository) {}

  async cadastrar(data: { nomeCompleto: string; dataNascimento: string }): Promise<Aluno> {
    validarCamposObrigatorios(data);
    return this.repo.create(data);
  }

  async buscarPorNome(termo: string): Promise<Aluno[]> {
    return this.repo.searchByNome(termo);
  }

  async buscarPorId(id: string): Promise<Aluno | null> {
    return this.repo.findById(id);
  }

  async editar(id: string, data: { nomeCompleto: string; dataNascimento: string }): Promise<Aluno> {
    validarCamposObrigatorios(data);
    return this.repo.update(id, data);
  }
}
