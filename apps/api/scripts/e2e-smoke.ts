import request from "supertest";
import { buildInMemoryApp } from "../tests/helpers/inMemoryApp.js";

async function main() {
  const app = buildInMemoryApp();
  const log = (etapa: string, res: { status: number; body: unknown }) =>
    console.log(`\n[${etapa}] status=${res.status}\n${JSON.stringify(res.body, null, 2)}`);

  const anoLetivo = await request(app).post("/anos-letivos").send({ ano: 2026 });
  log("1. criar ano letivo", anoLetivo);

  const turmaA = await request(app)
    .post("/turmas")
    .send({ nome: "5º Ano A", anoLetivoId: anoLetivo.body.id });
  log("2. criar turma 5º Ano A", turmaA);

  const turmaB = await request(app)
    .post("/turmas")
    .send({ nome: "5º Ano B", anoLetivoId: anoLetivo.body.id });
  log("3. criar turma 5º Ano B", turmaB);

  const aluno = await request(app)
    .post("/alunos")
    .send({ nomeCompleto: "Maria Silva", dataNascimento: "2015-03-10" });
  log("4. cadastrar aluno", aluno);

  const matricula = await request(app)
    .post("/matriculas")
    .send({ alunoId: aluno.body.id, turmaId: turmaA.body.id });
  log("5. matricular aluno na turma A", matricula);

  const transferencia = await request(app)
    .post("/matriculas/transferencias")
    .send({ alunoId: aluno.body.id, turmaDestinoId: turmaB.body.id });
  log("6. transferir aluno para a turma B", transferencia);

  const historico = await request(app).get("/matriculas").query({ alunoId: aluno.body.id });
  log("7. consultar histórico de matrículas do aluno", historico);

  const ativosNaTurmaB = await request(app).get("/matriculas").query({ turmaId: turmaB.body.id });
  log("8. consultar alunos ativos na turma B", ativosNaTurmaB);

  const falhaMesmaTurma = await request(app)
    .post("/matriculas/transferencias")
    .send({ alunoId: aluno.body.id, turmaDestinoId: turmaB.body.id });
  log("9. (esperado falhar) transferir para a mesma turma", falhaMesmaTurma);

  console.log("\nFluxo ponta a ponta concluído.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
