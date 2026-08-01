import { CadastroAlunoForm } from "./CadastroAlunoForm";

export default function NovoAlunoPage() {
  return (
    <div className="content-body">
      <div className="topline">
        <h1>Novo aluno</h1>
      </div>
      <div className="panel panel--estreito">
        <CadastroAlunoForm />
      </div>
    </div>
  );
}
