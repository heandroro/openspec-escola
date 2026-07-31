import { ConflictError, ValidationError } from "../../domain/errors.js";
import type { AnoLetivoRepository } from "../anoLetivo/anoLetivo.types.js";
import type { Turma, TurmaRepository } from "./turma.types.js";

export class TurmaService {
  constructor(
    private readonly turmaRepo: TurmaRepository,
    private readonly anoLetivoRepo: AnoLetivoRepository,
  ) {}

  async criar(data: { nome: string; anoLetivoId: string }): Promise<Turma> {
    const anoLetivo = await this.anoLetivoRepo.findById(data.anoLetivoId);
    if (!anoLetivo) {
      throw new ValidationError("Ano letivo não existe", { anoLetivoId: "não encontrado" });
    }

    const turmaExistente = await this.turmaRepo.findByNomeInAnoLetivo(data.anoLetivoId, data.nome);
    if (turmaExistente) {
      throw new ConflictError(
        `Já existe uma turma chamada "${data.nome}" nesse ano letivo`,
      );
    }

    return this.turmaRepo.create(data);
  }

  async listarPorAnoLetivo(anoLetivoId: string): Promise<Turma[]> {
    const anoLetivo = await this.anoLetivoRepo.findById(anoLetivoId);
    if (!anoLetivo) {
      throw new ValidationError("Ano letivo não existe", { anoLetivoId: "não encontrado" });
    }
    return this.turmaRepo.listByAnoLetivo(anoLetivoId);
  }
}
