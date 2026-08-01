import { randomUUID } from "node:crypto";
import type { Sessao, Usuario, UsuarioRepository } from "./auth.types.js";

export class InMemoryUsuarioRepository implements UsuarioRepository {
  private readonly usuarios = new Map<string, Usuario>();
  private readonly sessoesPorToken = new Map<string, Sessao>();

  async findByEmail(email: string): Promise<Usuario | null> {
    return [...this.usuarios.values()].find((usuario) => usuario.email === email) ?? null;
  }

  async create(data: { email: string; senhaHash: string }): Promise<Usuario> {
    const usuario: Usuario = { id: randomUUID(), ...data };
    this.usuarios.set(usuario.id, usuario);
    return usuario;
  }

  async criarSessao(data: { usuarioId: string; token: string; expiraEm: Date }): Promise<Sessao> {
    const sessao: Sessao = {
      id: randomUUID(),
      token: data.token,
      usuarioId: data.usuarioId,
      expiraEm: data.expiraEm.toISOString(),
    };
    this.sessoesPorToken.set(sessao.token, sessao);
    return sessao;
  }

  async buscarSessaoPorToken(token: string): Promise<Sessao | null> {
    return this.sessoesPorToken.get(token) ?? null;
  }

  async removerSessao(token: string): Promise<void> {
    this.sessoesPorToken.delete(token);
  }
}
