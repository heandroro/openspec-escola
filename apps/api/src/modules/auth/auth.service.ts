import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { UnauthorizedError } from "../../domain/errors.js";
import type { Sessao, UsuarioRepository } from "./auth.types.js";

const BCRYPT_ROUNDS = process.env.NODE_ENV === "test" ? 4 : 12;
export const SESSAO_DURACAO_MS = 7 * 24 * 60 * 60 * 1000;
export const SESSAO_COOKIE_NAME = "escola_session";

export async function hashSenha(senha: string): Promise<string> {
  return bcrypt.hash(senha, BCRYPT_ROUNDS);
}

export class AuthService {
  constructor(private readonly repo: UsuarioRepository) {}

  async login(email: string, senha: string): Promise<Sessao> {
    const usuario = await this.repo.findByEmail(email);
    if (!usuario) throw new UnauthorizedError("Credenciais inválidas");

    const senhaCorreta = await bcrypt.compare(senha, usuario.senhaHash);
    if (!senhaCorreta) throw new UnauthorizedError("Credenciais inválidas");

    const token = randomBytes(32).toString("hex");
    const expiraEm = new Date(Date.now() + SESSAO_DURACAO_MS);
    return this.repo.criarSessao({ usuarioId: usuario.id, token, expiraEm });
  }

  async logout(token: string): Promise<void> {
    await this.repo.removerSessao(token);
  }

  async validarSessao(token: string): Promise<{ usuarioId: string }> {
    const sessao = await this.repo.buscarSessaoPorToken(token);
    if (!sessao || new Date(sessao.expiraEm).getTime() < Date.now()) {
      throw new UnauthorizedError("Não autenticado");
    }
    return { usuarioId: sessao.usuarioId };
  }
}
