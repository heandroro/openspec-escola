import { z } from "zod";
import { errorResponses } from "../../docs/errorResponses.js";
import { registry } from "../../docs/registry.js";
import { criarAnoLetivoSchema } from "./anoLetivo.routes.js";

export const anoLetivoResponseSchema = registry.register(
  "AnoLetivo",
  z.object({
    id: z.string().uuid(),
    ano: z.number().int(),
  }),
);

registry.registerPath({
  method: "post",
  path: "/anos-letivos",
  tags: ["Ano Letivo"],
  summary: "Cria um ano letivo",
  request: {
    body: {
      content: { "application/json": { schema: criarAnoLetivoSchema } },
    },
  },
  responses: {
    201: {
      description: "Ano letivo criado",
      content: { "application/json": { schema: anoLetivoResponseSchema } },
    },
    400: errorResponses.validation,
    409: errorResponses.conflict,
  },
});

registry.registerPath({
  method: "get",
  path: "/anos-letivos",
  tags: ["Ano Letivo"],
  summary: "Lista anos letivos",
  responses: {
    200: {
      description: "Lista de anos letivos",
      content: { "application/json": { schema: z.array(anoLetivoResponseSchema) } },
    },
  },
});
