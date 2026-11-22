"use client";

import { usePathname } from "next/navigation";
import DashboardLayout from "./DashboardLayout";

/**
 * Rotas sem o shell (header + sidebar): as públicas e a tela de progresso do
 * backup, que precisa continuar visível enquanto a aplicação reinicia.
 * A rota raiz apenas redireciona para o dashboard.
 */
const ROTAS_SEM_SHELL = new Set([
  "/",
  "/login",
  "/primeiro-acesso",
  "/definir-senha",
  "/progresso",
]);

/** Remove a barra final para comparar rotas como `/login/` com `/login`. */
function normalizarRota(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const rota = normalizarRota(pathname ?? "/");

  if (ROTAS_SEM_SHELL.has(rota)) {
    return <>{children}</>;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}
