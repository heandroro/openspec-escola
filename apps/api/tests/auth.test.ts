import request from "supertest";
import { describe, expect, it } from "vitest";
import { hashSenha } from "../src/modules/auth/auth.service.js";
import { InMemoryUsuarioRepository } from "../src/modules/auth/usuario.repository.memory.js";
import { buildInMemoryApp } from "./helpers/inMemoryApp.js";

const EMAIL = "usuario@escola.local";
const SENHA = "senha-correta";

async function setup() {
  const usuarioRepo = new InMemoryUsuarioRepository();
  await usuarioRepo.create({ email: EMAIL, senhaHash: await hashSenha(SENHA) });
  return { app: buildInMemoryApp(usuarioRepo) };
}

describe("autenticação", () => {
  it("login com credenciais válidas cria sessão que dá acesso a endpoint protegido", async () => {
    const { app } = await setup();
    const agent = request.agent(app);

    const loginRes = await agent.post("/login").send({ email: EMAIL, senha: SENHA });
    expect(loginRes.status).toBe(200);

    const res = await agent.get("/anos-letivos");
    expect(res.status).toBe(200);
  });

  it("rejeita login com senha incorreta", async () => {
    const { app } = await setup();
    const res = await request(app).post("/login").send({ email: EMAIL, senha: "senha-errada" });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it("rejeita login com email inexistente, com a mesma mensagem genérica da senha incorreta", async () => {
    const { app } = await setup();

    const senhaIncorreta = await request(app)
      .post("/login")
      .send({ email: EMAIL, senha: "senha-errada" });
    const emailInexistente = await request(app)
      .post("/login")
      .send({ email: "ninguem@escola.local", senha: SENHA });

    expect(emailInexistente.status).toBe(401);
    expect(emailInexistente.body.error).toBe(senhaIncorreta.body.error);
  });

  it("rejeita acesso a endpoint de negócio sem sessão", async () => {
    const { app } = await setup();
    const res = await request(app).get("/anos-letivos");
    expect(res.status).toBe(401);
  });

  it("logout invalida a sessão", async () => {
    const { app } = await setup();
    const agent = request.agent(app);
    await agent.post("/login").send({ email: EMAIL, senha: SENHA });

    const logoutRes = await agent.post("/logout");
    expect(logoutRes.status).toBe(200);

    const res = await agent.get("/anos-letivos");
    expect(res.status).toBe(401);
  });
});
