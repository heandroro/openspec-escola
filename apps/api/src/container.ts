import { PrismaClient } from "@prisma/client";
import type { AppServices } from "./app.js";
import { PrismaAlunoRepository } from "./modules/aluno/aluno.repository.prisma.js";
import { AlunoService } from "./modules/aluno/aluno.service.js";
import { PrismaAnoLetivoRepository } from "./modules/anoLetivo/anoLetivo.repository.prisma.js";
import { AnoLetivoService } from "./modules/anoLetivo/anoLetivo.service.js";
import { AuthService } from "./modules/auth/auth.service.js";
import { PrismaUsuarioRepository } from "./modules/auth/usuario.repository.prisma.js";
import { PrismaMatriculaRepository } from "./modules/matricula/matricula.repository.prisma.js";
import { MatriculaService } from "./modules/matricula/matricula.service.js";
import { PrismaTurmaRepository } from "./modules/turma/turma.repository.prisma.js";
import { TurmaService } from "./modules/turma/turma.service.js";

export function buildPrismaServices(prisma: PrismaClient): AppServices {
  const anoLetivoRepo = new PrismaAnoLetivoRepository(prisma);
  const turmaRepo = new PrismaTurmaRepository(prisma);
  const alunoRepo = new PrismaAlunoRepository(prisma);
  const matriculaRepo = new PrismaMatriculaRepository(prisma);
  const usuarioRepo = new PrismaUsuarioRepository(prisma);

  return {
    anoLetivoService: new AnoLetivoService(anoLetivoRepo),
    turmaService: new TurmaService(turmaRepo, anoLetivoRepo),
    alunoService: new AlunoService(alunoRepo),
    matriculaService: new MatriculaService(matriculaRepo, alunoRepo, turmaRepo),
    authService: new AuthService(usuarioRepo),
  };
}

export { PrismaClient };
