"use server";

import { revalidatePath } from "next/cache";
import { ApiError, matricular, transferir } from "@/lib/api";

export interface AcaoMatriculaState {
  error?: string;
}

const initialStateVazio: AcaoMatriculaState = {};

export async function matricularAction(
  alunoId: string,
  _prevState: AcaoMatriculaState,
  formData: FormData,
): Promise<AcaoMatriculaState> {
  const turmaId = String(formData.get("turmaId") ?? "");
  if (!turmaId) return { error: "Selecione uma turma." };

  try {
    await matricular({ alunoId, turmaId });
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message };
    throw err;
  }

  revalidatePath(`/alunos/${alunoId}`);
  return initialStateVazio;
}

export async function transferirAction(
  alunoId: string,
  _prevState: AcaoMatriculaState,
  formData: FormData,
): Promise<AcaoMatriculaState> {
  const turmaDestinoId = String(formData.get("turmaDestinoId") ?? "");
  if (!turmaDestinoId) return { error: "Selecione a turma de destino." };

  try {
    await transferir({ alunoId, turmaDestinoId });
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message };
    throw err;
  }

  revalidatePath(`/alunos/${alunoId}`);
  return initialStateVazio;
}
