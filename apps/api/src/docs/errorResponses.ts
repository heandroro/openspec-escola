import { z } from "zod";
import { registry } from "./registry.js";

const validationErrorSchema = registry.register(
  "ValidationError",
  z.object({
    error: z.string().openapi({ example: "Dados inválidos" }),
    fields: z.record(z.string()).openapi({ example: { nomeCompleto: "Required" } }),
  }),
);

const notFoundErrorSchema = registry.register(
  "NotFoundError",
  z.object({
    error: z.string().openapi({ example: "Aluno não encontrado(a): <id>" }),
  }),
);

const conflictErrorSchema = registry.register(
  "ConflictError",
  z.object({
    error: z.string().openapi({
      example: "Já existe uma matrícula ativa para este aluno neste ano letivo",
    }),
  }),
);

const unauthorizedErrorSchema = registry.register(
  "UnauthorizedError",
  z.object({
    error: z.string().openapi({ example: "Credenciais inválidas" }),
  }),
);

export const errorResponses = {
  validation: {
    description: "Dados inválidos",
    content: { "application/json": { schema: validationErrorSchema } },
  },
  notFound: {
    description: "Recurso não encontrado",
    content: { "application/json": { schema: notFoundErrorSchema } },
  },
  conflict: {
    description: "Conflito",
    content: { "application/json": { schema: conflictErrorSchema } },
  },
  unauthorized: {
    description: "Não autenticado ou credenciais inválidas",
    content: { "application/json": { schema: unauthorizedErrorSchema } },
  },
};
