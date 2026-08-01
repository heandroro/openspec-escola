import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../lib/asyncHandler.js";
import { parseOrThrow } from "../../lib/validate.js";
import type { TurmaService } from "./turma.service.js";

export const criarTurmaSchema = z.object({
  nome: z.string().trim().min(1),
  anoLetivoId: z.string().uuid(),
});

export const listarTurmasQuerySchema = z.object({
  anoLetivoId: z.string().uuid(),
});

export function turmaRoutes(service: TurmaService): Router {
  const router = Router();

  router.post(
    "/",
    asyncHandler(async (req, res) => {
      const data = parseOrThrow(criarTurmaSchema, req.body);
      const turma = await service.criar(data);
      res.status(201).json(turma);
    }),
  );

  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const { anoLetivoId } = parseOrThrow(listarTurmasQuerySchema, req.query);
      const turmas = await service.listarPorAnoLetivo(anoLetivoId);
      res.status(200).json(turmas);
    }),
  );

  return router;
}
