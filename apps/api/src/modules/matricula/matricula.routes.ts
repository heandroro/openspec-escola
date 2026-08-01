import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../lib/asyncHandler.js";
import { parseOrThrow } from "../../lib/validate.js";
import type { MatriculaService } from "./matricula.service.js";

export const matricularSchema = z.object({
  alunoId: z.string().uuid(),
  turmaId: z.string().uuid(),
});

export const editarMatriculaSchema = z.object({
  observacoes: z.string().trim().min(1),
});

export const transferirSchema = z.object({
  alunoId: z.string().uuid(),
  turmaDestinoId: z.string().uuid(),
});

export const listarPorQuerySchema = z.union([
  z.object({ alunoId: z.string().uuid(), turmaId: z.undefined() }),
  z.object({ turmaId: z.string().uuid(), alunoId: z.undefined() }),
]);

export function matriculaRoutes(service: MatriculaService): Router {
  const router = Router();

  router.post(
    "/",
    asyncHandler(async (req, res) => {
      const data = parseOrThrow(matricularSchema, req.body);
      const matricula = await service.matricular(data);
      res.status(201).json(matricula);
    }),
  );

  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const query = parseOrThrow(listarPorQuerySchema, req.query);
      const matriculas =
        "alunoId" in query && query.alunoId
          ? await service.listarPorAluno(query.alunoId)
          : await service.listarAtivasPorTurma((query as { turmaId: string }).turmaId);
      res.status(200).json(matriculas);
    }),
  );

  router.get(
    "/:id",
    asyncHandler(async (req, res) => {
      const matricula = await service.buscarPorId(req.params.id);
      res.status(200).json(matricula);
    }),
  );

  router.put(
    "/:id",
    asyncHandler(async (req, res) => {
      const { observacoes } = parseOrThrow(editarMatriculaSchema, req.body);
      const matricula = await service.editarObservacoes(req.params.id, observacoes);
      res.status(200).json(matricula);
    }),
  );

  router.post(
    "/transferencias",
    asyncHandler(async (req, res) => {
      const data = parseOrThrow(transferirSchema, req.body);
      const resultado = await service.transferir(data);
      res.status(201).json(resultado);
    }),
  );

  return router;
}
