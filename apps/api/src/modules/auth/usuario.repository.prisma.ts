import type { PrismaClient } from "@prisma/client";
import type { Sessao, Usuario, UsuarioRepository } from "./auth.types.js";

function toDomain(row: { id: string; email: string; senhaHash: string }): Usuario {
  return { id: row.id, email: row.email, senhaHash: row.senhaHash };
}

function sessaoToDomain(row: { id: string; token: string; usuarioId: string; expiraEm: Date }): Sessao {
  return {
    id: row.id,
    token: row.token,
    usuarioId: row.usuarioId,
    expiraEm: row.expiraEm.toISOString(),
  };
}

export class PrismaUsuarioRepository implements UsuarioRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByEmail(email: string): Promise<Usuario | null> {
    const row = await this.prisma.usuario.findUnique({ where: { email } });
    return row ? toDomain(row) : null;
  }

  async create(data: { email: string; senhaHash: string }): Promise<Usuario> {
    const row = await this.prisma.usuario.create({ data });
    return toDomain(row);
  }

  async criarSessao(data: { usuarioId: string; token: string; expiraEm: Date }): Promise<Sessao> {
    const row = await this.prisma.sessao.create({ data });
    return sessaoToDomain(row);
  }

  async buscarSessaoPorToken(token: string): Promise<Sessao | null> {
    const row = await this.prisma.sessao.findUnique({ where: { token } });
    return row ? sessaoToDomain(row) : null;
  }

  async removerSessao(token: string): Promise<void> {
    await this.prisma.sessao.deleteMany({ where: { token } });
  }
}
