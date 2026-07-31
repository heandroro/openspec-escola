import type { Express } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { buildInMemoryApp } from "./helpers/inMemoryApp.js";

async function criarFixtures(app: Express) {
  const anoLetivo = await request(app).post("/anos-letivos").send({ ano: 2026 });
  const turmaA = await request(app)
    .post("/turmas")
    .send({ nome: "5º Ano A", anoLetivoId: anoLetivo.body.id });
  const turmaB = await request(app)
    .post("/turmas")
    .send({ nome: "5º Ano B", anoLetivoId: anoLetivo.body.id });
  const aluno = await request(app)
    .post("/alunos")
    .send({ nomeCompleto: "Maria Silva", dataNascimento: "2015-03-10" });

  return { anoLetivoId: anoLetivo.body.id, turmaAId: turmaA.body.id, turmaBId: turmaB.body.id, alunoId: aluno.body.id };
}

describe("matricula", () => {
  let app: Express;

  beforeEach(() => {
    app = buildInMemoryApp();
  });

  describe("matricular aluno em turma", () => {
    it("matricula com sucesso", async () => {
      const { turmaAId, alunoId } = await criarFixtures(app);

      const res = await request(app).post("/matriculas").send({ alunoId, turmaId: turmaAId });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ alunoId, turmaId: turmaAId, status: "ATIVA" });
    });

    it("rejeita quando aluno já tem matrícula ativa no mesmo ano letivo", async () => {
      const { turmaAId, turmaBId, alunoId } = await criarFixtures(app);
      await request(app).post("/matriculas").send({ alunoId, turmaId: turmaAId });

      const res = await request(app).post("/matriculas").send({ alunoId, turmaId: turmaBId });

      expect(res.status).toBe(409);
    });

    it("rejeita matrícula com aluno inexistente", async () => {
      const { turmaAId } = await criarFixtures(app);

      const res = await request(app)
        .post("/matriculas")
        .send({ alunoId: "00000000-0000-0000-0000-000000000000", turmaId: turmaAId });

      expect(res.status).toBe(400);
    });

    it("rejeita matrícula com turma inexistente", async () => {
      const { alunoId } = await criarFixtures(app);

      const res = await request(app)
        .post("/matriculas")
        .send({ alunoId, turmaId: "00000000-0000-0000-0000-000000000000" });

      expect(res.status).toBe(400);
    });
  });

  describe("consultar matrícula", () => {
    it("retorna a matrícula ativa de um aluno", async () => {
      const { turmaAId, alunoId } = await criarFixtures(app);
      await request(app).post("/matriculas").send({ alunoId, turmaId: turmaAId });

      const res = await request(app).get("/matriculas").query({ alunoId });
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0]).toMatchObject({ alunoId, turmaId: turmaAId, status: "ATIVA" });
    });

    it("retorna os alunos com matrícula ativa numa turma", async () => {
      const { turmaAId, alunoId } = await criarFixtures(app);
      await request(app).post("/matriculas").send({ alunoId, turmaId: turmaAId });

      const res = await request(app).get("/matriculas").query({ turmaId: turmaAId });
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].alunoId).toBe(alunoId);
    });
  });

  it("edita observações de uma matrícula sem trocar de turma", async () => {
    const { turmaAId, alunoId } = await criarFixtures(app);
    const matricula = await request(app).post("/matriculas").send({ alunoId, turmaId: turmaAId });

    const res = await request(app)
      .put(`/matriculas/${matricula.body.id}`)
      .send({ observacoes: "Aluno com laudo de acompanhamento" });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ turmaId: turmaAId, observacoes: "Aluno com laudo de acompanhamento" });
  });
});
