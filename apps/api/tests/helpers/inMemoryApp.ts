import type { Express } from "express";
import { createApp } from "../../src/app.js";
import { InMemoryAlunoRepository } from "../../src/modules/aluno/aluno.repository.memory.js";
import { AlunoService } from "../../src/modules/aluno/aluno.service.js";
import { InMemoryAnoLetivoRepository } from "../../src/modules/anoLetivo/anoLetivo.repository.memory.js";
import { AnoLetivoService } from "../../src/modules/anoLetivo/anoLetivo.service.js";
import { AuthService } from "../../src/modules/auth/auth.service.js";
import type { UsuarioRepository } from "../../src/modules/auth/auth.types.js";
import { InMemoryUsuarioRepository } from "../../src/modules/auth/usuario.repository.memory.js";
import { InMemoryMatriculaRepository } from "../../src/modules/matricula/matricula.repository.memory.js";
import { MatriculaService } from "../../src/modules/matricula/matricula.service.js";
import { InMemoryTurmaRepository } from "../../src/modules/turma/turma.repository.memory.js";
import { TurmaService } from "../../src/modules/turma/turma.service.js";

export function buildInMemoryApp(usuarioRepo: UsuarioRepository = new InMemoryUsuarioRepository()): Express {
  const anoLetivoRepo = new InMemoryAnoLetivoRepository();
  const turmaRepo = new InMemoryTurmaRepository();
  const alunoRepo = new InMemoryAlunoRepository();
  const matriculaRepo = new InMemoryMatriculaRepository();

  return createApp({
    anoLetivoService: new AnoLetivoService(anoLetivoRepo),
    turmaService: new TurmaService(turmaRepo, anoLetivoRepo),
    alunoService: new AlunoService(alunoRepo),
    matriculaService: new MatriculaService(matriculaRepo, alunoRepo, turmaRepo),
    authService: new AuthService(usuarioRepo),
  });
}
