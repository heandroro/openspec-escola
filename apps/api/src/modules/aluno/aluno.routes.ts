import { Router } from "express";
import { z } from "zod";
import { NotFoundError } from "../../domain/errors.js";
import { asyncHandler } from "../../lib/asyncHandler.js";
import { parseOrThrow } from "../../lib/validate.js";
import type { AlunoService } from "./aluno.service.js";

export const cadastroAlunoSchema = z.object({
  nomeCompleto: z.string().trim().min(1),
  dataNascimento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use o formato YYYY-MM-DD"),
});

export const buscaAlunoQuerySchema = z.object({
  nome: z.string().trim().min(1),
});

export function alunoRoutes(service: AlunoService): Router {
  const router = Router();

  router.post(
    "/",
    asyncHandler(async (req, res) => {
      const data = parseOrThrow(cadastroAlunoSchema, req.body);
      const aluno = await service.cadastrar(data);
      res.status(201).json(aluno);
    }),
  );

  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const { nome } = parseOrThrow(buscaAlunoQuerySchema, req.query);
      const alunos = await service.buscarPorNome(nome);
      res.status(200).json(alunos);
    }),
  );

  router.get(
    "/:id",
    asyncHandler(async (req, res) => {
      const aluno = await service.buscarPorId(req.params.id);
      if (!aluno) throw new NotFoundError("Aluno", req.params.id);
      res.status(200).json(aluno);
    }),
  );

  router.put(
    "/:id",
    asyncHandler(async (req, res) => {
      const data = parseOrThrow(cadastroAlunoSchema, req.body);
      const aluno = await service.editar(req.params.id, data);
      res.status(200).json(aluno);
    }),
  );

  return router;
}
