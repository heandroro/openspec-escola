import type { Express } from "express";
import request from "supertest";
import { hashSenha } from "../../src/modules/auth/auth.service.js";
import { InMemoryUsuarioRepository } from "../../src/modules/auth/usuario.repository.memory.js";
import { buildInMemoryApp } from "./inMemoryApp.js";

const TEST_EMAIL = "teste@escola.local";
const TEST_SENHA = "senha-de-teste";

export type TestAgent = ReturnType<typeof request.agent>;

export interface AuthenticatedTestContext {
  app: Express;
  agent: TestAgent;
}

// O `agent` retornado persiste o cookie de sessão entre requisições.
export async function buildAuthenticatedTestContext(): Promise<AuthenticatedTestContext> {
  const usuarioRepo = new InMemoryUsuarioRepository();
  const app = buildInMemoryApp(usuarioRepo);

  await usuarioRepo.create({ email: TEST_EMAIL, senhaHash: await hashSenha(TEST_SENHA) });

  const agent = request.agent(app);
  await agent.post("/login").send({ email: TEST_EMAIL, senha: TEST_SENHA });

  return { app, agent };
}
