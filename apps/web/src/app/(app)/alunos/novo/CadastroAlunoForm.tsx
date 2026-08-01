"use client";

import { useActionState } from "react";
import { cadastrarAlunoAction, type CadastroAlunoState } from "./actions";

const initialState: CadastroAlunoState = {};

export function CadastroAlunoForm() {
  const [state, formAction, pending] = useActionState(cadastrarAlunoAction, initialState);

  return (
    <form action={formAction}>
      {state.error && <p className="error-text">{state.error}</p>}

      <div className="field">
        <label htmlFor="nomeCompleto">Nome completo</label>
        <input id="nomeCompleto" name="nomeCompleto" required />
        {state.fields?.nomeCompleto && <p className="error-text">{state.fields.nomeCompleto}</p>}
      </div>

      <div className="field">
        <label htmlFor="dataNascimento">Data de nascimento</label>
        <input id="dataNascimento" name="dataNascimento" type="date" required />
        {state.fields?.dataNascimento && (
          <p className="error-text">{state.fields.dataNascimento}</p>
        )}
      </div>

      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Cadastrando…" : "Cadastrar"}
      </button>
    </form>
  );
}
