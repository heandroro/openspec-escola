import { beforeEach, describe, expect, it } from "vitest";
import { buildAuthenticatedTestContext, type TestAgent } from "./helpers/authenticatedAgent.js";

const INEXISTENTE = "00000000-0000-0000-0000-000000000000";

describe("comportamento 404 (recurso não encontrado)", () => {
  let agent: TestAgent;

  beforeEach(async () => {
    ({ agent } = await buildAuthenticatedTestContext());
  });

  it("GET /alunos/{id} retorna 404 quando o aluno não existe", async () => {
    const res = await agent.get(`/alunos/${INEXISTENTE}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it("PUT /alunos/{id} retorna 404 quando o aluno não existe", async () => {
    const res = await agent
      .put(`/alunos/${INEXISTENTE}`)
      .send({ nomeCompleto: "Maria Silva", dataNascimento: "2015-03-10" });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it("GET /matriculas/{id} retorna 404 quando a matrícula não existe", async () => {
    const res = await agent.get(`/matriculas/${INEXISTENTE}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it("PUT /matriculas/{id} retorna 404 quando a matrícula não existe", async () => {
    const res = await agent
      .put(`/matriculas/${INEXISTENTE}`)
      .send({ observacoes: "Aluno com laudo de acompanhamento" });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it("GET /alunos/{alunoId}/matriculas retorna 404 quando o aluno não existe", async () => {
    const res = await agent.get(`/alunos/${INEXISTENTE}/matriculas`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it("GET /turmas/{turmaId}/matriculas retorna 404 quando a turma não existe", async () => {
    const res = await agent.get(`/turmas/${INEXISTENTE}/matriculas`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });
});
