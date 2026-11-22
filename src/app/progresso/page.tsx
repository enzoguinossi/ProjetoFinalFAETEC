import type { Metadata } from "next";
import ProgressoClient from "./ProgressoClient";

export const metadata: Metadata = {
  title: "Nexus · Progresso",
  description: "Acompanhamento de backup e restauração do Nexus.",
};

/**
 * Acompanhamento de uma operação do NexusAgent.
 *
 * A página não consulta o banco: o proxy valida a sessão e o componente cliente
 * lê `GET /api/backup/status` a cada segundo. Assim ela continua disponível
 * enquanto a aplicação reinicia durante uma restauração.
 */
export default function ProgressoPage() {
  return <ProgressoClient />;
}
