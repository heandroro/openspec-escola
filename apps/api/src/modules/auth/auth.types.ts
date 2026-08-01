export interface Usuario {
  id: string;
  email: string;
  senhaHash: string;
}

export interface Sessao {
  id: string;
  token: string;
  usuarioId: string;
  expiraEm: string; // ISO datetime
}

export interface UsuarioRepository {
  findByEmail(email: string): Promise<Usuario | null>;
  create(data: { email: string; senhaHash: string }): Promise<Usuario>;
  criarSessao(data: { usuarioId: string; token: string; expiraEm: Date }): Promise<Sessao>;
  buscarSessaoPorToken(token: string): Promise<Sessao | null>;
  removerSessao(token: string): Promise<void>;
}
