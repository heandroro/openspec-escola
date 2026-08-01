import { z } from "zod";
import { errorResponses } from "../../docs/errorResponses.js";
import { registry } from "../../docs/registry.js";
import { editarMatriculaSchema, matricularSchema, transferirSchema } from "./matricula.routes.js";

export const matriculaResponseSchema = registry.register(
  "Matricula",
  z.object({
    id: z.string().uuid(),
    alunoId: z.string().uuid(),
    turmaId: z.string().uuid(),
    anoLetivoId: z.string().uuid(),
    status: z.enum(["ATIVA", "ENCERRADA"]),
    iniciadaEm: z.string().datetime().openapi({ example: "2026-02-01T12:00:00.000Z" }),
    encerradaEm: z.string().datetime().nullable(),
    observacoes: z.string().nullable(),
  }),
);

const transferenciaResponseSchema = registry.register(
  "Transferencia",
  z.object({
    encerrada: matriculaResponseSchema,
    nova: matriculaResponseSchema,
  }),
);

const matriculaIdParamSchema = z.object({
  id: z.string().uuid(),
});

// Schema só para documentação: o endpoint real valida com um z.union
// mutuamente exclusivo (ver listarPorQuerySchema em matricula.routes.ts),
// que zod-to-openapi não representa como parâmetros de query.
const listarMatriculasQuerySchemaDoc = z.object({
  alunoId: z
    .string()
    .uuid()
    .optional()
    .openapi({ description: "Lista matrículas deste aluno (mutuamente exclusivo com turmaId)" }),
  turmaId: z
    .string()
    .uuid()
    .optional()
    .openapi({ description: "Lista matrículas ativas desta turma (mutuamente exclusivo com alunoId)" }),
});

registry.registerPath({
  method: "post",
  path: "/matriculas",
  tags: ["Matrícula"],
  summary: "Matricula um aluno em uma turma",
  request: {
    body: {
      content: { "application/json": { schema: matricularSchema } },
    },
  },
  responses: {
    201: {
      description: "Matrícula criada",
      content: { "application/json": { schema: matriculaResponseSchema } },
    },
    400: errorResponses.validation,
  },
});

registry.registerPath({
  method: "get",
  path: "/matriculas",
  tags: ["Matrícula"],
  summary: "Lista matrículas por aluno ou por turma (exatamente um dos dois)",
  request: {
    query: listarMatriculasQuerySchemaDoc,
  },
  responses: {
    200: {
      description: "Lista de matrículas",
      content: { "application/json": { schema: z.array(matriculaResponseSchema) } },
    },
    400: errorResponses.validation,
  },
});

registry.registerPath({
  method: "get",
  path: "/matriculas/{id}",
  tags: ["Matrícula"],
  summary: "Busca uma matrícula pelo id",
  request: {
    params: matriculaIdParamSchema,
  },
  responses: {
    200: {
      description: "Matrícula encontrada",
      content: { "application/json": { schema: matriculaResponseSchema } },
    },
    404: errorResponses.notFound,
  },
});

registry.registerPath({
  method: "put",
  path: "/matriculas/{id}",
  tags: ["Matrícula"],
  summary: "Edita as observações de uma matrícula",
  request: {
    params: matriculaIdParamSchema,
    body: {
      content: { "application/json": { schema: editarMatriculaSchema } },
    },
  },
  responses: {
    200: {
      description: "Matrícula atualizada",
      content: { "application/json": { schema: matriculaResponseSchema } },
    },
    400: errorResponses.validation,
  },
});

registry.registerPath({
  method: "post",
  path: "/matriculas/transferencias",
  tags: ["Matrícula"],
  summary: "Transfere um aluno para outra turma",
  request: {
    body: {
      content: { "application/json": { schema: transferirSchema } },
    },
  },
  responses: {
    201: {
      description: "Transferência realizada",
      content: { "application/json": { schema: transferenciaResponseSchema } },
    },
    400: errorResponses.validation,
    409: errorResponses.conflict,
  },
});
