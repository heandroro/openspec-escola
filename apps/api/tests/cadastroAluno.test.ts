import { beforeEach, describe, expect, it } from "vitest";
import { buildAuthenticatedTestContext } from "./helpers/authenticatedAgent.js";

describe("cadastro-aluno", () => {
  let agent: Awaited<ReturnType<typeof buildAuthenticatedTestContext>>["agent"];

  beforeEach(async () => {
    ({ agent } = await buildAuthenticatedTestContext());
  });

  describe("cadastrar aluno", () => {
    it("cadastra aluno com sucesso", async () => {
      const res = await agent
        .post("/alunos")
        .send({ nomeCompleto: "Maria Silva", dataNascimento: "2015-03-10" });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        nomeCompleto: "Maria Silva",
        dataNascimento: "2015-03-10",
      });
      expect(res.body.id).toBeTypeOf("string");
    });

    it("rejeita cadastro sem nome completo", async () => {
      const res = await agent.post("/alunos").send({ dataNascimento: "2015-03-10" });
      expect(res.status).toBe(400);
    });

    it("rejeita cadastro sem data de nascimento", async () => {
      const res = await agent.post("/alunos").send({ nomeCompleto: "Maria Silva" });
      expect(res.status).toBe(400);
    });
  });

  it("busca aluno por parte do nome", async () => {
    await agent.post("/alunos").send({ nomeCompleto: "Maria Silva", dataNascimento: "2015-03-10" });
    await agent.post("/alunos").send({ nomeCompleto: "João Souza", dataNascimento: "2014-06-01" });

    const res = await agent.get("/alunos").query({ nome: "Maria" });
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].nomeCompleto).toBe("Maria Silva");
  });

  it("exibe os dados cadastrais completos de um aluno", async () => {
    const criado = await agent
      .post("/alunos")
      .send({ nomeCompleto: "Maria Silva", dataNascimento: "2015-03-10" });

    const res = await agent.get(`/alunos/${criado.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ nomeCompleto: "Maria Silva", dataNascimento: "2015-03-10" });
  });

  describe("editar dados cadastrais", () => {
    it("salva a edição mantendo o mesmo identificador", async () => {
      const criado = await agent
        .post("/alunos")
        .send({ nomeCompleto: "Maria Silva", dataNascimento: "2015-03-10" });

      const res = await agent
        .put(`/alunos/${criado.body.id}`)
        .send({ nomeCompleto: "Maria S. Oliveira", dataNascimento: "2015-03-10" });

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ id: criado.body.id, nomeCompleto: "Maria S. Oliveira" });
    });

    it("rejeita edição que deixa nome completo em branco", async () => {
      const criado = await agent
        .post("/alunos")
        .send({ nomeCompleto: "Maria Silva", dataNascimento: "2015-03-10" });

      const res = await agent
        .put(`/alunos/${criado.body.id}`)
        .send({ nomeCompleto: "", dataNascimento: "2015-03-10" });

      expect(res.status).toBe(400);
    });
  });
});
