import { z } from "zod";
import { errorResponses } from "../../docs/errorResponses.js";
import { registry } from "../../docs/registry.js";
import { buscaAlunoQuerySchema, cadastroAlunoSchema } from "./aluno.routes.js";

export const alunoResponseSchema = registry.register(
  "Aluno",
  z.object({
    id: z.string().uuid(),
    nomeCompleto: z.string(),
    dataNascimento: z.string().openapi({ example: "2015-03-20" }),
  }),
);

const alunoIdParamSchema = z.object({
  id: z.string().uuid(),
});

registry.registerPath({
  method: "post",
  path: "/alunos",
  tags: ["Aluno"],
  summary: "Cadastra um aluno",
  request: {
    body: {
      content: { "application/json": { schema: cadastroAlunoSchema } },
    },
  },
  responses: {
    201: {
      description: "Aluno cadastrado",
      content: { "application/json": { schema: alunoResponseSchema } },
    },
    400: errorResponses.validation,
  },
});

registry.registerPath({
  method: "get",
  path: "/alunos",
  tags: ["Aluno"],
  summary: "Busca alunos pelo nome",
  request: {
    query: buscaAlunoQuerySchema,
  },
  responses: {
    200: {
      description: "Lista de alunos encontrados",
      content: { "application/json": { schema: z.array(alunoResponseSchema) } },
    },
    400: errorResponses.validation,
  },
});

registry.registerPath({
  method: "get",
  path: "/alunos/{id}",
  tags: ["Aluno"],
  summary: "Busca um aluno pelo id",
  request: {
    params: alunoIdParamSchema,
  },
  responses: {
    200: {
      description: "Aluno encontrado",
      content: { "application/json": { schema: alunoResponseSchema } },
    },
    404: errorResponses.notFound,
  },
});

registry.registerPath({
  method: "put",
  path: "/alunos/{id}",
  tags: ["Aluno"],
  summary: "Edita os dados de um aluno",
  request: {
    params: alunoIdParamSchema,
    body: {
      content: { "application/json": { schema: cadastroAlunoSchema } },
    },
  },
  responses: {
    200: {
      description: "Aluno atualizado",
      content: { "application/json": { schema: alunoResponseSchema } },
    },
    400: errorResponses.validation,
    404: errorResponses.notFound,
  },
});
