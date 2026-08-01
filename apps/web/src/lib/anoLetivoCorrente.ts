import type { AnoLetivo } from "./types";

/** Não há flag "corrente" em AnoLetivo — usa o ano civil atual quando cadastrado,
 *  senão cai para o ano letivo mais recente cadastrado. */
export function obterAnoLetivoCorrente(anosLetivos: AnoLetivo[]): AnoLetivo | null {
  if (anosLetivos.length === 0) return null;

  const anoAtual = new Date().getFullYear();
  const exato = anosLetivos.find((anoLetivo) => anoLetivo.ano === anoAtual);
  if (exato) return exato;

  return [...anosLetivos].sort((a, b) => b.ano - a.ano)[0];
}
