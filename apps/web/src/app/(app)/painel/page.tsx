import {
  comSessaoOuRedirecionar,
  listarAnosLetivos,
  listarMatriculasAtivasPorTurma,
  listarTurmasPorAnoLetivo,
} from "@/lib/api";
import { obterAnoLetivoCorrente } from "@/lib/anoLetivoCorrente";

export default async function PainelPage() {
  const anosLetivos = await comSessaoOuRedirecionar(listarAnosLetivos());
  const anoLetivoCorrente = obterAnoLetivoCorrente(anosLetivos);

  if (!anoLetivoCorrente) {
    return (
      <div className="content-body">
        <div className="topline">
          <h1>Painel</h1>
        </div>
        <p className="empty-state">Nenhum ano letivo cadastrado ainda.</p>
      </div>
    );
  }

  const turmas = await comSessaoOuRedirecionar(
    listarTurmasPorAnoLetivo(anoLetivoCorrente.id),
  );
  const matriculasPorTurma = await Promise.all(
    turmas.map((turma) => listarMatriculasAtivasPorTurma(turma.id)),
  );
  const totalMatriculasAtivas = matriculasPorTurma.reduce(
    (total, matriculas) => total + matriculas.length,
    0,
  );

  return (
    <div className="content-body">
      <div className="topline">
        <h1>
          Painel <span className="chip">{anoLetivoCorrente.ano}</span>
        </h1>
      </div>

      <div className="tiles">
        <div className="tile">
          <div className="num">{turmas.length}</div>
          <div className="label">turmas em {anoLetivoCorrente.ano}</div>
        </div>
        <div className="tile">
          <div className="num">{totalMatriculasAtivas}</div>
          <div className="label">matrículas ativas</div>
        </div>
      </div>
    </div>
  );
}
