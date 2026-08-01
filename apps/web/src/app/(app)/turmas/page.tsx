import {
  comSessaoOuRedirecionar,
  listarAnosLetivos,
  listarMatriculasAtivasPorTurma,
  listarTurmasPorAnoLetivo,
} from "@/lib/api";
import { obterAnoLetivoCorrente } from "@/lib/anoLetivoCorrente";

interface TurmasPageProps {
  searchParams: Promise<{ ano?: string }>;
}

export default async function TurmasPage({ searchParams }: TurmasPageProps) {
  const { ano } = await searchParams;
  const anosLetivos = await comSessaoOuRedirecionar(listarAnosLetivos());

  if (anosLetivos.length === 0) {
    return (
      <div className="content-body">
        <div className="topline">
          <h1>Turmas</h1>
        </div>
        <p className="empty-state">Nenhum ano letivo cadastrado ainda.</p>
      </div>
    );
  }

  const anoSelecionado = ano
    ? anosLetivos.find((anoLetivo) => String(anoLetivo.ano) === ano)
    : obterAnoLetivoCorrente(anosLetivos);
  const anoLetivo = anoSelecionado ?? anosLetivos[0];

  const turmas = await comSessaoOuRedirecionar(listarTurmasPorAnoLetivo(anoLetivo.id));
  const matriculasPorTurma = await Promise.all(
    turmas.map((turma) => listarMatriculasAtivasPorTurma(turma.id)),
  );

  return (
    <div className="content-body">
      <div className="topline">
        <h1>
          Turmas <span className="chip">{anoLetivo.ano}</span>
        </h1>
      </div>

      <form method="get" className="toolbar">
        <div className="field">
          <label htmlFor="ano">Ano letivo</label>
          <select id="ano" name="ano" defaultValue={String(anoLetivo.ano)}>
            {[...anosLetivos]
              .sort((a, b) => b.ano - a.ano)
              .map((opcao) => (
                <option key={opcao.id} value={opcao.ano}>
                  {opcao.ano}
                </option>
              ))}
          </select>
        </div>
        <button className="btn btn--outline" type="submit">
          Consultar
        </button>
      </form>

      {turmas.length === 0 ? (
        <p className="empty-state">Nenhuma turma cadastrada em {anoLetivo.ano}.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Turma</th>
              <th>Alunos matriculados</th>
            </tr>
          </thead>
          <tbody>
            {turmas.map((turma, i) => (
              <tr key={turma.id}>
                <td>{turma.nome}</td>
                <td>{matriculasPorTurma[i].length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
