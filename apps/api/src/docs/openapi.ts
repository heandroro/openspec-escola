import { OpenApiGeneratorV3 } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { registry } from "./registry.js";

import "../modules/anoLetivo/anoLetivo.openapi.js";
import "../modules/turma/turma.openapi.js";
import "../modules/aluno/aluno.openapi.js";
import "../modules/matricula/matricula.openapi.js";
import "../modules/auth/auth.openapi.js";

registry.registerPath({
  method: "get",
  path: "/health",
  tags: ["Health"],
  summary: "Verifica se a API está no ar",
  responses: {
    200: {
      description: "API saudável",
      content: {
        "application/json": {
          schema: z.object({ status: z.literal("ok") }),
        },
      },
    },
  },
});

const generator = new OpenApiGeneratorV3(registry.definitions);

export const openApiDocument = generator.generateDocument({
  openapi: "3.0.3",
  info: {
    title: "Sistema Escolar API",
    version: "1.0.0",
    description: "API REST de gestão administrativa escolar — matrícula, turmas, frequência e notas.",
  },
});
