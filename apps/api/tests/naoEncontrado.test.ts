import type { Express } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { buildInMemoryApp } from "./helpers/inMemoryApp.js";

const INEXISTENTE = "00000000-0000-0000-0000-000000000000";

describe("comportamento 404 (recurso não encontrado)", () => {
  let app: Express;

  beforeEach(() => {
    app = buildInMemoryApp();
  });

  it("GET /alunos/{id} retorna 404 quando o aluno não existe", async () => {
    const res = await request(app).get(`/alunos/${INEXISTENTE}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it("PUT /alunos/{id} retorna 404 quando o aluno não existe", async () => {
    const res = await request(app)
      .put(`/alunos/${INEXISTENTE}`)
      .send({ nomeCompleto: "Maria Silva", dataNascimento: "2015-03-10" });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it("GET /matriculas/{id} retorna 404 quando a matrícula não existe", async () => {
    const res = await request(app).get(`/matriculas/${INEXISTENTE}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it("PUT /matriculas/{id} retorna 404 quando a matrícula não existe", async () => {
    const res = await request(app)
      .put(`/matriculas/${INEXISTENTE}`)
      .send({ observacoes: "Aluno com laudo de acompanhamento" });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it("GET /alunos/{alunoId}/matriculas retorna 404 quando o aluno não existe", async () => {
    const res = await request(app).get(`/alunos/${INEXISTENTE}/matriculas`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it("GET /turmas/{turmaId}/matriculas retorna 404 quando a turma não existe", async () => {
    const res = await request(app).get(`/turmas/${INEXISTENTE}/matriculas`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: expect.any(String) });
  });
});
