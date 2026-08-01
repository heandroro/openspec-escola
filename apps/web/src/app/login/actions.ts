"use server";

import { redirect } from "next/navigation";
import { ApiError, login } from "@/lib/api";

export interface LoginState {
  error?: string;
}

export async function loginAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const senha = String(formData.get("senha") ?? "");

  try {
    await login(email, senha);
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.status === 401 ? "E-mail ou senha incorretos." : err.message };
    }
    throw err;
  }

  redirect("/painel");
}
