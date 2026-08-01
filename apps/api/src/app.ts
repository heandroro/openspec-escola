import cookieParser from "cookie-parser";
import express, { type Express, type NextFunction, type Request, type Response } from "express";
import { docsRoutes } from "./docs/docs.routes.js";
import { ConflictError, NotFoundError, UnauthorizedError, ValidationError } from "./domain/errors.js";
import { alunoRoutes } from "./modules/aluno/aluno.routes.js";
import type { AlunoService } from "./modules/aluno/aluno.service.js";
import { anoLetivoRoutes } from "./modules/anoLetivo/anoLetivo.routes.js";
import type { AnoLetivoService } from "./modules/anoLetivo/anoLetivo.service.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import type { AuthService } from "./modules/auth/auth.service.js";
import { requireSession } from "./modules/auth/session.middleware.js";
import {
  matriculaRoutes,
  matriculasPorAlunoRoutes,
  matriculasPorTurmaRoutes,
} from "./modules/matricula/matricula.routes.js";
import type { MatriculaService } from "./modules/matricula/matricula.service.js";
import { turmaRoutes } from "./modules/turma/turma.routes.js";
import type { TurmaService } from "./modules/turma/turma.service.js";

export interface AppServices {
  anoLetivoService: AnoLetivoService;
  turmaService: TurmaService;
  alunoService: AlunoService;
  matriculaService: MatriculaService;
  authService: AuthService;
}

export function createApp(services: AppServices): Express {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());

  app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));
  app.use(authRoutes(services.authService));

  if (process.env.NODE_ENV !== "production") {
    app.use(docsRoutes());
  }

  const autenticado = requireSession(services.authService);

  app.use("/anos-letivos", autenticado, anoLetivoRoutes(services.anoLetivoService));
  app.use("/turmas", autenticado, turmaRoutes(services.turmaService));
  app.use("/alunos", autenticado, alunoRoutes(services.alunoService));
  app.use("/matriculas", autenticado, matriculaRoutes(services.matriculaService));
  app.use(
    "/alunos/:alunoId/matriculas",
    autenticado,
    matriculasPorAlunoRoutes(services.matriculaService),
  );
  app.use(
    "/turmas/:turmaId/matriculas",
    autenticado,
    matriculasPorTurmaRoutes(services.matriculaService),
  );

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ValidationError) {
      res.status(400).json({ error: err.message, fields: err.fields });
      return;
    }
    if (err instanceof NotFoundError) {
      res.status(404).json({ error: err.message });
      return;
    }
    if (err instanceof ConflictError) {
      res.status(409).json({ error: err.message });
      return;
    }
    if (err instanceof UnauthorizedError) {
      res.status(401).json({ error: err.message });
      return;
    }
    // eslint-disable-next-line no-console
    console.error(err);
    res.status(500).json({ error: "Erro interno" });
  });

  return app;
}
