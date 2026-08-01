"use client";

import { useActionState } from "react";
import type { Turma } from "@/lib/types";
import { transferirAction, type AcaoMatriculaState } from "./actions";

const initialState: AcaoMatriculaState = {};

export function TransferirForm({ alunoId, turmas }: { alunoId: string; turmas: Turma[] }) {
  const acao = transferirAction.bind(null, alunoId);
  const [state, formAction, pending] = useActionState(acao, initialState);

  return (
    <form action={formAction}>
      {state.error && <p className="error-text">{state.error}</p>}
      <div className="field">
        <label htmlFor="turmaDestinoId">Turma de destino</label>
        <select id="turmaDestinoId" name="turmaDestinoId" required defaultValue="">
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
      <p className="note">
        Transferir encerra a matrícula atual e cria uma nova matrícula ativa na turma de destino,
        na mesma operação.
      </p>
      <button className="btn btn--ghost" type="submit" disabled={pending}>
        {pending ? "Transferindo…" : "Confirmar transferência"}
      </button>
    </form>
  );
}
