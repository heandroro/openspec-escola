import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="login-shell">
      <div className="login-card">
        <p className="login-eyebrow">Instância local · sem multi-tenant</p>
        <h1>Sistema Escolar</h1>
        <p className="sub">Acesso restrito à equipe da escola</p>
        <LoginForm />
      </div>
    </div>
  );
}
