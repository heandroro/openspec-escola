import { asyncHandler } from "../../lib/asyncHandler.js";
import { UnauthorizedError } from "../../domain/errors.js";
import { SESSAO_COOKIE_NAME, type AuthService } from "./auth.service.js";

export function requireSession(service: AuthService) {
  return asyncHandler(async (req, _res, next) => {
    const token = req.cookies?.[SESSAO_COOKIE_NAME];
    if (!token) throw new UnauthorizedError("Não autenticado");
    await service.validarSessao(token);
    next();
  });
}
