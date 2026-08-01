import { z } from "zod";
import { errorResponses } from "../../docs/errorResponses.js";
import { registry } from "../../docs/registry.js";
import { loginSchema } from "./auth.routes.js";

const loginResponseSchema = registry.register(
  "LoginResponse",
  z.object({ status: z.literal("ok") }),
);

registry.registerPath({
  method: "post",
  path: "/login",
  tags: ["Autenticação"],
  summary: "Autentica um usuário e cria uma sessão",
  request: {
    body: {
      content: { "application/json": { schema: loginSchema } },
    },
  },
  responses: {
    200: {
      description: "Login bem-sucedido, sessão criada (cookie)",
      content: { "application/json": { schema: loginResponseSchema } },
    },
    400: errorResponses.validation,
    401: errorResponses.unauthorized,
  },
});

registry.registerPath({
  method: "post",
  path: "/logout",
  tags: ["Autenticação"],
  summary: "Encerra a sessão do usuário",
  responses: {
    200: {
      description: "Logout realizado",
      content: { "application/json": { schema: loginResponseSchema } },
    },
  },
});
