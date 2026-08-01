import { http, HttpResponse } from "msw";
import { describe, expect, test, vi } from "vitest";
import { server } from "./msw/server";

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => undefined,
    set: () => {},
    delete: () => {},
  }),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("REDIRECT");
  }),
}));

const { ApiError, matricular, transferir } = await import("@/lib/api");

const ALUNO_ID = "aluno-1";
const TURMA_ID = "turma-1";
const TURMA_DESTINO_ID = "turma-2";

describe("matricular", () => {
  test("matricula aluno sem matrícula ativa com sucesso", async () => {
    server.use(
      http.post("http://localhost:3000/matriculas", () =>
        HttpResponse.json(
          {
            id: "matricula-1",
            alunoId: ALUNO_ID,
            turmaId: TURMA_ID,
            anoLetivoId: "ano-1",
            status: "ATIVA",
            iniciadaEm: new Date().toISOString(),
            encerradaEm: null,
            observacoes: null,
          },
          { status: 201 },
        ),
      ),
    );

    const matricula = await matricular({ alunoId: ALUNO_ID, turmaId: TURMA_ID });

    expect(matricula.status).toBe("ATIVA");
    expect(matricula.turmaId).toBe(TURMA_ID);
  });

  test("rejeita com ApiError 409 quando o aluno já possui matrícula ativa no ano letivo", async () => {
    server.use(
      http.post("http://localhost:3000/matriculas", () =>
        HttpResponse.json(
          { error: "Aluno já possui matrícula ativa (matricula-0) nesse ano letivo" },
          { status: 409 },
        ),
      ),
    );

    let erro: unknown;
    try {
      await matricular({ alunoId: ALUNO_ID, turmaId: TURMA_ID });
    } catch (err) {
      erro = err;
    }

    expect(erro).toBeInstanceOf(ApiError);
    expect((erro as InstanceType<typeof ApiError>).status).toBe(409);
  });
});

describe("transferir", () => {
  test("encerra a matrícula atual e cria a nova na turma de destino", async () => {
    server.use(
      http.post("http://localhost:3000/matriculas/transferencias", () =>
        HttpResponse.json(
          {
            encerrada: {
              id: "matricula-1",
              alunoId: ALUNO_ID,
              turmaId: TURMA_ID,
              anoLetivoId: "ano-1",
              status: "ENCERRADA",
              iniciadaEm: new Date().toISOString(),
              encerradaEm: new Date().toISOString(),
              observacoes: null,
            },
            nova: {
              id: "matricula-2",
              alunoId: ALUNO_ID,
              turmaId: TURMA_DESTINO_ID,
              anoLetivoId: "ano-1",
              status: "ATIVA",
              iniciadaEm: new Date().toISOString(),
              encerradaEm: null,
              observacoes: null,
            },
          },
          { status: 201 },
        ),
      ),
    );

    const resultado = await transferir({ alunoId: ALUNO_ID, turmaDestinoId: TURMA_DESTINO_ID });

    expect(resultado.encerrada.status).toBe("ENCERRADA");
    expect(resultado.nova.status).toBe("ATIVA");
    expect(resultado.nova.turmaId).toBe(TURMA_DESTINO_ID);
  });
});
