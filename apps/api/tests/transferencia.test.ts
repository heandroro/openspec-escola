import { beforeEach, describe, expect, it } from "vitest";
import { buildAuthenticatedTestContext, type TestAgent } from "./helpers/authenticatedAgent.js";

async function criarFixtures(agent: TestAgent) {
  const anoLetivo = await agent.post("/anos-letivos").send({ ano: 2026 });
  const turmaA = await agent
    .post("/turmas")
    .send({ nome: "5º Ano A", anoLetivoId: anoLetivo.body.id });
  const turmaB = await agent
    .post("/turmas")
    .send({ nome: "5º Ano B", anoLetivoId: anoLetivo.body.id });
  const aluno = await agent
    .post("/alunos")
    .send({ nomeCompleto: "Maria Silva", dataNascimento: "2015-03-10" });

  return { turmaAId: turmaA.body.id, turmaBId: turmaB.body.id, alunoId: aluno.body.id };
}

describe("transferência entre turmas", () => {
  let agent: TestAgent;

  beforeEach(async () => {
    ({ agent } = await buildAuthenticatedTestContext());
  });

  it("transfere aluno preservando a matrícula anterior no histórico", async () => {
    const { turmaAId, turmaBId, alunoId } = await criarFixtures(agent);
    await agent.post("/matriculas").send({ alunoId, turmaId: turmaAId });

    const res = await agent
      .post("/matriculas/transferencias")
      .send({ alunoId, turmaDestinoId: turmaBId });

    expect(res.status).toBe(201);
    expect(res.body.encerrada).toMatchObject({ turmaId: turmaAId, status: "ENCERRADA" });
    expect(res.body.nova).toMatchObject({ turmaId: turmaBId, status: "ATIVA" });

    const historico = await agent.get(`/alunos/${alunoId}/matriculas`);
    expect(historico.body).toHaveLength(2);
    expect(historico.body.map((m: { status: string }) => m.status).sort()).toEqual([
      "ATIVA",
      "ENCERRADA",
    ]);
  });

  it("rejeita transferência para a turma em que o aluno já está", async () => {
    const { turmaAId, alunoId } = await criarFixtures(agent);
    await agent.post("/matriculas").send({ alunoId, turmaId: turmaAId });

    const res = await agent
      .post("/matriculas/transferencias")
      .send({ alunoId, turmaDestinoId: turmaAId });

    expect(res.status).toBe(409);
  });

  it("rejeita transferência quando não há matrícula ativa", async () => {
    const { turmaBId, alunoId } = await criarFixtures(agent);

    const res = await agent
      .post("/matriculas/transferencias")
      .send({ alunoId, turmaDestinoId: turmaBId });

    expect(res.status).toBe(409);
  });
});
