import type { Express } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { buildInMemoryApp } from "./helpers/inMemoryApp.js";

describe("estrutura-letiva", () => {
  let app: Express;

  beforeEach(() => {
    app = buildInMemoryApp();
  });

  describe("criar ano letivo", () => {
    it("cria ano letivo com sucesso", async () => {
      const res = await request(app).post("/anos-letivos").send({ ano: 2026 });
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ ano: 2026 });
      expect(res.body.id).toBeTypeOf("string");
    });

    it("rejeita ano letivo duplicado", async () => {
      await request(app).post("/anos-letivos").send({ ano: 2026 });
      const res = await request(app).post("/anos-letivos").send({ ano: 2026 });
      expect(res.status).toBe(409);
    });
  });

  it("lista os anos letivos cadastrados", async () => {
    await request(app).post("/anos-letivos").send({ ano: 2026 });
    await request(app).post("/anos-letivos").send({ ano: 2027 });

    const res = await request(app).get("/anos-letivos");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.map((a: { ano: number }) => a.ano)).toEqual([2026, 2027]);
  });

  describe("criar turma", () => {
    it("cria turma vinculada a um ano letivo existente", async () => {
      const anoLetivo = await request(app).post("/anos-letivos").send({ ano: 2026 });

      const res = await request(app)
        .post("/turmas")
        .send({ nome: "5º Ano A", anoLetivoId: anoLetivo.body.id });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ nome: "5º Ano A", anoLetivoId: anoLetivo.body.id });
    });

    it("rejeita turma com ano letivo inexistente", async () => {
      const res = await request(app)
        .post("/turmas")
        .send({ nome: "5º Ano A", anoLetivoId: "00000000-0000-0000-0000-000000000000" });

      expect(res.status).toBe(400);
    });

    it("rejeita nome de turma duplicado no mesmo ano letivo", async () => {
      const anoLetivo = await request(app).post("/anos-letivos").send({ ano: 2026 });
      await request(app).post("/turmas").send({ nome: "5º Ano A", anoLetivoId: anoLetivo.body.id });

      const res = await request(app)
        .post("/turmas")
        .send({ nome: "5º Ano A", anoLetivoId: anoLetivo.body.id });

      expect(res.status).toBe(409);
    });
  });

  it("lista turmas de um ano letivo", async () => {
    const anoLetivo = await request(app).post("/anos-letivos").send({ ano: 2026 });
    await request(app).post("/turmas").send({ nome: "5º Ano A", anoLetivoId: anoLetivo.body.id });
    await request(app).post("/turmas").send({ nome: "5º Ano B", anoLetivoId: anoLetivo.body.id });

    const res = await request(app).get("/turmas").query({ anoLetivoId: anoLetivo.body.id });
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});
