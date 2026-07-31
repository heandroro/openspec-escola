import { ConflictError } from "../../domain/errors.js";
import type { AnoLetivo, AnoLetivoRepository } from "./anoLetivo.types.js";

export class AnoLetivoService {
  constructor(private readonly repo: AnoLetivoRepository) {}

  async criar(ano: number): Promise<AnoLetivo> {
    const existente = await this.repo.findByAno(ano);
    if (existente) {
      throw new ConflictError(`Já existe um ano letivo cadastrado para ${ano}`);
    }
    return this.repo.create(ano);
  }

  async listar(): Promise<AnoLetivo[]> {
    return this.repo.list();
  }
}
