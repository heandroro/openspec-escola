import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { server } from "./msw/server";

const cookieStore = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (cookieStore.has(name) ? { name, value: cookieStore.get(name)! } : undefined),
    set: (name: string, value: string) => {
      cookieStore.set(name, value);
    },
    delete: (name: string) => {
      cookieStore.delete(name);
    },
  }),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("REDIRECT");
  }),
}));

const { ApiError, login } = await import("@/lib/api");
const { SESSAO_COOKIE_NAME } = await import("@/lib/session");

describe("login", () => {
  beforeEach(() => {
    cookieStore.clear();
  });

  test("login bem-sucedido grava o cookie de sessão a partir do Set-Cookie da API", async () => {
    server.use(
      http.post("http://localhost:3000/login", () =>
        HttpResponse.json(
          { status: "ok" },
          { headers: { "Set-Cookie": `${SESSAO_COOKIE_NAME}=abc123; Path=/; HttpOnly` } },
        ),
      ),
    );

    await login("secretaria@escola.local", "senha-correta");

    expect(cookieStore.get(SESSAO_COOKIE_NAME)).toBe("abc123");
  });

  test("credenciais inválidas rejeita com ApiError 401 e não grava cookie", async () => {
    server.use(
      http.post("http://localhost:3000/login", () =>
        HttpResponse.json({ error: "Credenciais inválidas" }, { status: 401 }),
      ),
    );

    let erro: unknown;
    try {
      await login("secretaria@escola.local", "senha-errada");
    } catch (err) {
      erro = err;
    }

    expect(erro).toBeInstanceOf(ApiError);
    expect((erro as InstanceType<typeof ApiError>).status).toBe(401);
    expect(cookieStore.has(SESSAO_COOKIE_NAME)).toBe(false);
  });
});
