import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSAO_COOKIE_NAME, SESSAO_DURACAO_SEGUNDOS } from "./session";
import type { Aluno, AnoLetivo, Matricula, Turma } from "./types";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:3000";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSAO_COOKIE_NAME)?.value;
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Cookie", `${SESSAO_COOKIE_NAME}=${token}`);

  return fetch(`${API_BASE_URL}${path}`, { ...init, headers, cache: "no-store" });
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({ error: "Erro inesperado" }))) as {
      error?: string;
      fields?: Record<string, string>;
    };
    throw new ApiError(res.status, body.error ?? "Erro inesperado", body.fields);
  }
  return res.json() as Promise<T>;
}

function extrairTokenDoSetCookie(setCookieValues: string[]): string | null {
  for (const value of setCookieValues) {
    const match = value.match(new RegExp(`^${SESSAO_COOKIE_NAME}=([^;]+)`));
    if (match) return match[1];
  }
  return null;
}

export async function login(email: string, senha: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({ error: "Credenciais inválidas" }))) as {
      error?: string;
    };
    throw new ApiError(res.status, body.error ?? "Credenciais inválidas");
  }

  const token = extrairTokenDoSetCookie(res.headers.getSetCookie());
  if (!token) throw new ApiError(500, "Sessão não recebida da API");

  const cookieStore = await cookies();
  cookieStore.set(SESSAO_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSAO_DURACAO_SEGUNDOS,
  });
}

export async function logout(): Promise<void> {
  await apiFetch("/logout", { method: "POST" });
  const cookieStore = await cookies();
  cookieStore.delete(SESSAO_COOKIE_NAME);
}

export async function estaAutenticado(): Promise<boolean> {
  const cookieStore = await cookies();
  return Boolean(cookieStore.get(SESSAO_COOKIE_NAME)?.value);
}

/** O cookie pode existir mas a sessão já ter expirado no lado da API (401);
 *  nesse caso redireciona para o login, como segunda linha de defesa além do middleware. */
export async function comSessaoOuRedirecionar<T>(chamada: Promise<T>): Promise<T> {
  try {
    return await chamada;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect("/login");
    }
    throw err;
  }
}

export async function listarAnosLetivos(): Promise<AnoLetivo[]> {
  return parseJsonOrThrow(await apiFetch("/anos-letivos"));
}

export async function listarTurmasPorAnoLetivo(anoLetivoId: string): Promise<Turma[]> {
  return parseJsonOrThrow(
    await apiFetch(`/turmas?anoLetivoId=${encodeURIComponent(anoLetivoId)}`),
  );
}

export async function listarMatriculasAtivasPorTurma(turmaId: string): Promise<Matricula[]> {
  return parseJsonOrThrow(await apiFetch(`/turmas/${encodeURIComponent(turmaId)}/matriculas`));
}

export async function buscarAlunosPorNome(nome: string): Promise<Aluno[]> {
  return parseJsonOrThrow(await apiFetch(`/alunos?nome=${encodeURIComponent(nome)}`));
}

export async function buscarAluno(id: string): Promise<Aluno> {
  return parseJsonOrThrow(await apiFetch(`/alunos/${encodeURIComponent(id)}`));
}

export async function cadastrarAluno(data: {
  nomeCompleto: string;
  dataNascimento: string;
}): Promise<Aluno> {
  return parseJsonOrThrow(
    await apiFetch("/alunos", { method: "POST", body: JSON.stringify(data) }),
  );
}

export async function listarMatriculasPorAluno(alunoId: string): Promise<Matricula[]> {
  return parseJsonOrThrow(await apiFetch(`/alunos/${encodeURIComponent(alunoId)}/matriculas`));
}

export async function matricular(data: { alunoId: string; turmaId: string }): Promise<Matricula> {
  return parseJsonOrThrow(
    await apiFetch("/matriculas", { method: "POST", body: JSON.stringify(data) }),
  );
}

export async function transferir(data: {
  alunoId: string;
  turmaDestinoId: string;
}): Promise<{ encerrada: Matricula; nova: Matricula }> {
  return parseJsonOrThrow(
    await apiFetch("/matriculas/transferencias", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  );
}
