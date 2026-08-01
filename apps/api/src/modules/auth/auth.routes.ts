import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../lib/asyncHandler.js";
import { parseOrThrow } from "../../lib/validate.js";
import { SESSAO_COOKIE_NAME, SESSAO_DURACAO_MS, type AuthService } from "./auth.service.js";

export const loginSchema = z.object({
  email: z.string().email(),
  senha: z.string().min(1),
});

export function authRoutes(service: AuthService): Router {
  const router = Router();

  router.post(
    "/login",
    asyncHandler(async (req, res) => {
      const { email, senha } = parseOrThrow(loginSchema, req.body);
      const sessao = await service.login(email, senha);
      res.cookie(SESSAO_COOKIE_NAME, sessao.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: SESSAO_DURACAO_MS,
      });
      res.status(200).json({ status: "ok" });
    }),
  );

  router.post(
    "/logout",
    asyncHandler(async (req, res) => {
      const token = req.cookies?.[SESSAO_COOKIE_NAME];
      if (token) await service.logout(token);
      res.clearCookie(SESSAO_COOKIE_NAME);
      res.status(200).json({ status: "ok" });
    }),
  );

  return router;
}
