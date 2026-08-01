import {
  comSessaoOuRedirecionar,
  buscarAlunosPorNome,
  listarAnosLetivos,
  listarTurmasPorAnoLetivo,
} from "@/lib/api";
import { enriquecerAlunos, type SituacaoAluno } from "@/lib/alunoEnriquecido";
import { obterAnoLetivoCorrente } from "@/lib/anoLetivoCorrente";
import Link from "next/link";

interface AlunosPageProps {
  searchParams: Promise<{
    nome?: string;
    turma?: string;
    situacao?: string;
    nascimento?: string;
  }>;
}

function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

const ROTULO_SITUACAO: Record<SituacaoAluno, string> = {
  ATIVA: "Ativa",
  ENCERRADA: "Encerrada",
  SEM: "Sem matrícula",
};

export default async function AlunosPage({ searchParams }: AlunosPageProps) {
  const { nome, turma, situacao, nascimento } = await searchParams;

  const anosLetivos = await comSessaoOuRedirecionar(listarAnosLetivos());
  const anoLetivoCorrente = obterAnoLetivoCorrente(anosLetivos);
  const turmasParaFiltro = anoLetivoCorrente
    ? await listarTurmasPorAnoLetivo(anoLetivoCorrente.id)
    : [];

  const nomeBuscado = nome?.trim() ?? "";
  let resultados: Awaited<ReturnType<typeof enriquecerAlunos>> = [];
  if (nomeBuscado) {
    const alunos = await comSessaoOuRedirecionar(buscarAlunosPorNome(nomeBuscado));
    resultados = await enriquecerAlunos(alunos);

    if (turma) {
      resultados = resultados.filter((item) => item.turmaAtual?.id === turma);
    }
    if (situacao) {
      resultados = resultados.filter((item) => item.situacao === situacao);
    }
    if (nascimento) {
      resultados = resultados.filter((item) => item.aluno.dataNascimento === nascimento);
    }
  }

  return (
    <div className="content-body">
      <div className="topline">
        <h1>Alunos</h1>
        <Link href="/alunos/novo" className="btn btn--outline">
          + Novo aluno
        </Link>
      </div>

      <form method="get" className="toolbar">
        <div className="filtros">
          <div className="field">
            <label htmlFor="nome">Nome completo</label>
            <input id="nome" name="nome" defaultValue={nome ?? ""} placeholder="Buscar por nome…" />
          </div>
          <div className="field">
            <label htmlFor="turma">Turma</label>
            <select id="turma" name="turma" defaultValue={turma ?? ""}>
              <option value="">Todas</option>
              {turmasParaFiltro.map((opcao) => (
                <option key={opcao.id} value={opcao.id}>
                  {opcao.nome}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="situacao">Situação</label>
            <select id="situacao" name="situacao" defaultValue={situacao ?? ""}>
              <option value="">Todas</option>
              <option value="ATIVA">Ativa</option>
              <option value="ENCERRADA">Encerrada</option>
              <option value="SEM">Sem matrícula</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="nascimento">Nascimento</label>
            <input id="nascimento" name="nascimento" type="date" defaultValue={nascimento ?? ""} />
          </div>
        </div>
        <button className="btn btn--outline" type="submit">
          Consultar
        </button>
      </form>

      {!nomeBuscado ? (
        <p className="empty-state">Informe um nome completo (ou parte dele) para consultar.</p>
      ) : resultados.length === 0 ? (
        <p className="empty-state">Nenhum aluno encontrado para os filtros informados.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nome completo</th>
              <th>Nascimento</th>
              <th>Turma atual</th>
              <th>Situação</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {resultados.map(({ aluno, situacao: situacaoAluno, turmaAtual }) => (
              <tr key={aluno.id}>
                <td>{aluno.nomeCompleto}</td>
                <td>{formatarData(aluno.dataNascimento)}</td>
                <td>{turmaAtual?.nome ?? "—"}</td>
                <td>
                  <span className={`stamp stamp--${situacaoAluno === "SEM" ? "sem" : situacaoAluno.toLowerCase()}`}>
                    {ROTULO_SITUACAO[situacaoAluno]}
                  </span>
                </td>
                <td className="row-actions">
                  <Link href={`/alunos/${aluno.id}`}>Ver ficha</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
