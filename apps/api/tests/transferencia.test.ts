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

  return { turmaAId: turmaA.body.id, turmaBId: turmaB.body.id, alunoId: aluno.body.id };
}

describe("transferência entre turmas", () => {
  let app: Express;

  beforeEach(() => {
    app = buildInMemoryApp();
  });

  it("transfere aluno preservando a matrícula anterior no histórico", async () => {
    const { turmaAId, turmaBId, alunoId } = await criarFixtures(app);
    await request(app).post("/matriculas").send({ alunoId, turmaId: turmaAId });

    const res = await request(app)
      .post("/matriculas/transferencias")
      .send({ alunoId, turmaDestinoId: turmaBId });

    expect(res.status).toBe(201);
    expect(res.body.encerrada).toMatchObject({ turmaId: turmaAId, status: "ENCERRADA" });
    expect(res.body.nova).toMatchObject({ turmaId: turmaBId, status: "ATIVA" });

    const historico = await request(app).get("/matriculas").query({ alunoId });
    expect(historico.body).toHaveLength(2);
    expect(historico.body.map((m: { status: string }) => m.status).sort()).toEqual([
      "ATIVA",
      "ENCERRADA",
    ]);
  });

  it("rejeita transferência para a turma em que o aluno já está", async () => {
    const { turmaAId, alunoId } = await criarFixtures(app);
    await request(app).post("/matriculas").send({ alunoId, turmaId: turmaAId });

    const res = await request(app)
      .post("/matriculas/transferencias")
      .send({ alunoId, turmaDestinoId: turmaAId });

    expect(res.status).toBe(409);
  });

  it("rejeita transferência quando não há matrícula ativa", async () => {
    const { turmaBId, alunoId } = await criarFixtures(app);

    const res = await request(app)
      .post("/matriculas/transferencias")
      .send({ alunoId, turmaDestinoId: turmaBId });

    expect(res.status).toBe(409);
  });
});
