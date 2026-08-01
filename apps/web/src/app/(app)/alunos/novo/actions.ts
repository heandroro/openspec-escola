"use server";

import { redirect } from "next/navigation";
import { ApiError, cadastrarAluno } from "@/lib/api";

export interface CadastroAlunoState {
  error?: string;
  fields?: Record<string, string>;
}

export async function cadastrarAlunoAction(
  _prevState: CadastroAlunoState,
  formData: FormData,
): Promise<CadastroAlunoState> {
  const nomeCompleto = String(formData.get("nomeCompleto") ?? "");
  const dataNascimento = String(formData.get("dataNascimento") ?? "");

  let aluno;
  try {
    aluno = await cadastrarAluno({ nomeCompleto, dataNascimento });
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message, fields: err.fields };
    }
    throw err;
  }

  redirect(`/alunos/${aluno.id}`);
}
