"use client";

import { useActionState } from "react";
import type { Turma } from "@/lib/types";
import { matricularAction, type AcaoMatriculaState } from "./actions";

const initialState: AcaoMatriculaState = {};

export function MatricularForm({ alunoId, turmas }: { alunoId: string; turmas: Turma[] }) {
  const acao = matricularAction.bind(null, alunoId);
  const [state, formAction, pending] = useActionState(acao, initialState);

  if (turmas.length === 0) {
    return <p className="empty-state">Nenhuma turma cadastrada nesse ano letivo.</p>;
  }

  return (
    <form action={formAction}>
      {state.error && <p className="error-text">{state.error}</p>}
      <div className="field">
        <label htmlFor="turmaId">Turma</label>
        <select id="turmaId" name="turmaId" required defaultValue="">
          <option value="" disabled>
            Selecione…
          </option>
          {turmas.map((turma) => (
            <option key={turma.id} value={turma.id}>
              {turma.nome}
            </option>
          ))}
        </select>
      </div>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Matriculando…" : "Matricular"}
      </button>
    </form>
  );
}
