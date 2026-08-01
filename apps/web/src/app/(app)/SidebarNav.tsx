"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS = [
  { href: "/painel", label: "Painel" },
  { href: "/turmas", label: "Turmas" },
  { href: "/alunos", label: "Alunos" },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      {ITENS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={pathname.startsWith(item.href) ? "sidebar-link active" : "sidebar-link"}
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}
