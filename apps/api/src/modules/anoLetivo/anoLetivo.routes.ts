import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../lib/asyncHandler.js";
import { parseOrThrow } from "../../lib/validate.js";
import type { AnoLetivoService } from "./anoLetivo.service.js";

export const criarAnoLetivoSchema = z.object({
  ano: z.number().int().min(2000).max(2100),
});

export function anoLetivoRoutes(service: AnoLetivoService): Router {
  const router = Router();

  router.post(
    "/",
    asyncHandler(async (req, res) => {
      const { ano } = parseOrThrow(criarAnoLetivoSchema, req.body);
      const anoLetivo = await service.criar(ano);
      res.status(201).json(anoLetivo);
    }),
  );

  router.get(
    "/",
    asyncHandler(async (_req, res) => {
      const anosLetivos = await service.listar();
      res.status(200).json(anosLetivos);
    }),
  );

  return router;
}
