import {
  buscarAluno,
  comSessaoOuRedirecionar,
  listarAnosLetivos,
  listarMatriculasPorAluno,
  listarTurmasPorAnoLetivo,
} from "@/lib/api";
import { obterAnoLetivoCorrente } from "@/lib/anoLetivoCorrente";
import type { Turma } from "@/lib/types";
import { MatricularForm } from "./MatricularForm";
import { TransferirForm } from "./TransferirForm";

interface FichaAlunoProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ anoMatricula?: string }>;
}

function formatarData(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR");
}

export default async function FichaAlunoPage({ params, searchParams }: FichaAlunoProps) {
  const { id } = await params;
  const { anoMatricula } = await searchParams;

  const aluno = await comSessaoOuRedirecionar(buscarAluno(id));
  const matriculas = await comSessaoOuRedirecionar(listarMatriculasPorAluno(id));
  const anosLetivos = await listarAnosLetivos();

  const ativa = matriculas.find((matricula) => matricula.status === "ATIVA") ?? null;

  const turmasPorAno = new Map<string, Turma[]>();
  for (const anoLetivoId of new Set(matriculas.map((m) => m.anoLetivoId))) {
    turmasPorAno.set(anoLetivoId, await listarTurmasPorAnoLetivo(anoLetivoId));
  }

  function nomeTurma(turmaId: string, anoLetivoId: string): string {
    return turmasPorAno.get(anoLetivoId)?.find((t) => t.id === turmaId)?.nome ?? "—";
  }

  function anoDoAnoLetivo(anoLetivoId: string): number | undefined {
    return anosLetivos.find((a) => a.id === anoLetivoId)?.ano;
  }

  return (
    <div className="content-body">
      <div className="topline">
        <h1>{aluno.nomeCompleto}</h1>
        <span className="chip">{formatarData(aluno.dataNascimento)}</span>
      </div>

      {ativa ? (
        <>
          <div className="panel">
            <div className="panel-head">
              <h2>Matrícula atual</h2>
              <span className="meta">iniciada em {formatarData(ativa.iniciadaEm)}</span>
            </div>
            <p>
              {nomeTurma(ativa.turmaId, ativa.anoLetivoId)} · ano letivo{" "}
              {anoDoAnoLetivo(ativa.anoLetivoId)}
            </p>
          </div>

          <div className="panel">
            <div className="panel-head">
              <h2>Transferir para outra turma</h2>
            </div>
            <TransferirForm
              alunoId={id}
              turmas={(turmasPorAno.get(ativa.anoLetivoId) ?? []).filter(
                (t) => t.id !== ativa.turmaId,
              )}
            />
          </div>
        </>
      ) : (
        <MatriculaPendente
          alunoId={id}
          anosLetivos={anosLetivos}
          anoSelecionadoParam={anoMatricula}
        />
      )}

      <p className="ledger-title">Histórico de matrículas</p>
      {matriculas.length === 0 ? (
        <p className="empty-state">Nenhuma matrícula registrada ainda.</p>
      ) : (
        <ul className="ledger">
          {matriculas.map((matricula) => (
            <li key={matricula.id}>
              {nomeTurma(matricula.turmaId, matricula.anoLetivoId)} — ano letivo{" "}
              {anoDoAnoLetivo(matricula.anoLetivoId)}
              <span className="ledger-quando">
                {formatarData(matricula.iniciadaEm)} →{" "}
                {matricula.encerradaEm ? formatarData(matricula.encerradaEm) : "ativa"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

async function MatriculaPendente({
  alunoId,
  anosLetivos,
  anoSelecionadoParam,
}: {
  alunoId: string;
  anosLetivos: Awaited<ReturnType<typeof listarAnosLetivos>>;
  anoSelecionadoParam?: string;
}) {
  if (anosLetivos.length === 0) {
    return <p className="empty-state">Nenhum ano letivo cadastrado ainda.</p>;
  }

  const anoLetivo =
    (anoSelecionadoParam
      ? anosLetivos.find((a) => String(a.ano) === anoSelecionadoParam)
      : obterAnoLetivoCorrente(anosLetivos)) ?? anosLetivos[0];

  const turmas = await listarTurmasPorAnoLetivo(anoLetivo.id);

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>Matricular</h2>
      </div>

      <form method="get" className="toolbar">
        <div className="field">
          <label htmlFor="anoMatricula">Ano letivo</label>
          <select id="anoMatricula" name="anoMatricula" defaultValue={String(anoLetivo.ano)}>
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
          Trocar ano
        </button>
      </form>

      <MatricularForm alunoId={alunoId} turmas={turmas} />
    </div>
  );
}
