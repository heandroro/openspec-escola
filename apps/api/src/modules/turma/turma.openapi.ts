import { z } from "zod";
import { errorResponses } from "../../docs/errorResponses.js";
import { registry } from "../../docs/registry.js";
import { criarTurmaSchema, listarTurmasQuerySchema } from "./turma.routes.js";

export const turmaResponseSchema = registry.register(
  "Turma",
  z.object({
    id: z.string().uuid(),
    nome: z.string(),
    anoLetivoId: z.string().uuid(),
  }),
);

registry.registerPath({
  method: "post",
  path: "/turmas",
  tags: ["Turma"],
  summary: "Cria uma turma em um ano letivo",
  request: {
    body: {
      content: { "application/json": { schema: criarTurmaSchema } },
    },
  },
  responses: {
    201: {
      description: "Turma criada",
      content: { "application/json": { schema: turmaResponseSchema } },
    },
    400: errorResponses.validation,
    409: errorResponses.conflict,
  },
});

registry.registerPath({
  method: "get",
  path: "/turmas",
  tags: ["Turma"],
  summary: "Lista turmas de um ano letivo",
  request: {
    query: listarTurmasQuerySchema,
  },
  responses: {
    200: {
      description: "Lista de turmas",
      content: { "application/json": { schema: z.array(turmaResponseSchema) } },
    },
    400: errorResponses.validation,
  },
});
