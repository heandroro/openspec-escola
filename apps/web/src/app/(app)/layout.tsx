import type { ReactNode } from "react";
import { SidebarNav } from "./SidebarNav";
import { logoutAction } from "./actions";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <nav className="sidebar">
        <div className="brand">Sistema Escolar</div>
        <SidebarNav />
        <form action={logoutAction}>
          <button type="submit" className="sidebar-link sidebar-link--button">
            Sair
          </button>
        </form>
      </nav>
      <main className="main">{children}</main>
    </div>
  );
}
