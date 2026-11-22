"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { AgentJob, AgentStatus, AgentStepStatus } from "@/lib/agent";

type RespostaStatus = {
  agentOnline: boolean;
  status?: AgentStatus;
  error?: string;
};

type Fase = "inicial" | "offline" | "vazio" | "ativo" | "concluido" | "falhou";

const INTERVALO_CONSULTA_MS = 1000;

/** Mantém o percentual dentro de 0..100 mesmo se o agente enviar outro valor. */
function limitarPercentual(valor: number): number {
  if (!Number.isFinite(valor)) return 0;
  return Math.max(0, Math.min(100, Math.round(valor)));
}

function resolverFase(
  job: AgentJob | null,
  resposta: RespostaStatus | null,
  semConexao: boolean,
): Fase {
  if (job) {
    if (job.status === "SUCCESS") return "concluido";
    if (job.status === "FAILED") return "falhou";
    return "ativo";
  }
  if (!resposta) return semConexao ? "offline" : "inicial";
  return resposta.agentOnline ? "vazio" : "offline";
}

function classesMarca(status: AgentStepStatus): string {
  switch (status) {
    case "done":
      return "border-[#16a34a] bg-[#16a34a] text-white";
    case "error":
      return "border-[#dc2626] bg-[#dc2626] text-white";
    case "running":
      return "border-[#2563eb] border-r-transparent animate-spin";
    default:
      return "border-[#cbd5e1] text-transparent";
  }
}

function textoMarca(status: AgentStepStatus): string {
  if (status === "done") return "✓";
  if (status === "error") return "✕";
  return "";
}

function classesTextoPasso(status: AgentStepStatus): string {
  if (status === "running") return "font-semibold text-[#1f2937]";
  if (status === "done") return "text-[#475569]";
  return "text-[#64748b]";
}

export default function ProgressoClient() {
  const [resposta, setResposta] = useState<RespostaStatus | null>(null);
  const [semConexao, setSemConexao] = useState(false);

  // Polling de 1 s. Agenda a próxima consulta só depois da resposta para não
  // acumular requisições quando o agente demora a responder.
  useEffect(() => {
    let cancelado = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function consultar() {
      try {
        const retorno = await fetch("/api/backup/status", { cache: "no-store" });
        const dados = (await retorno.json()) as RespostaStatus;
        if (cancelado) return;
        if (typeof dados?.agentOnline !== "boolean") {
          throw new Error("Resposta inesperada do status do backup.");
        }
        setResposta(dados);
        setSemConexao(false);
      } catch {
        if (!cancelado) setSemConexao(true);
      } finally {
        if (!cancelado) {
          timer = setTimeout(consultar, INTERVALO_CONSULTA_MS);
        }
      }
    }

    consultar();

    return () => {
      cancelado = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const status = resposta?.status ?? null;
  const job = status?.current ?? status?.last ?? null;
  const tipo = job?.type === "RESTORE" ? "RESTORE" : "BACKUP";
  const rotulo = tipo === "RESTORE" ? "Restauração" : "Backup";
  const fase = resolverFase(job, resposta, semConexao);
  const percentual = fase === "concluido" ? 100 : limitarPercentual(job?.percent ?? 0);
  const passos = Array.isArray(job?.steps) ? job.steps : [];

  let titulo = "Nexus · Operação";
  let subtitulo = "Aguardando acompanhamento de uma operação.";
  let etapa = "Preparando…";
  let mensagem = "Aguardando o início da operação.";

  if (fase === "ativo") {
    titulo = `Nexus · ${rotulo} em andamento`;
    subtitulo =
      tipo === "RESTORE"
        ? "Não feche esta página durante a restauração."
        : "Acompanhe o backup do sistema.";
  } else if (fase === "concluido") {
    titulo = `Nexus · ${rotulo} ${tipo === "RESTORE" ? "concluída" : "concluído"}`;
    subtitulo = "A operação foi finalizada com sucesso.";
  } else if (fase === "falhou") {
    titulo = `Nexus · ${rotulo} falhou`;
    subtitulo = "A operação não foi concluída.";
  } else if (fase === "offline") {
    subtitulo = "Serviço de backup indisponível.";
  }

  if (job) {
    etapa =
      job.step ||
      (fase === "concluido" ? "Concluído" : fase === "falhou" ? "Falhou" : "Preparando…");
    mensagem = job.message || (fase === "concluido" ? "Operação concluída." : "Operação em andamento.");
  } else if (fase === "vazio") {
    etapa = "Nenhuma operação em andamento";
    mensagem =
      "Nenhuma operação em andamento no momento. Inicie um backup ou uma restauração na administração.";
  } else if (fase === "offline") {
    etapa = "Agente indisponível";
    mensagem =
      resposta?.error ??
      "Não foi possível consultar o serviço local de backup. Tentando novamente…";
  }

  const detalheFalha = job?.message?.trim();
  const erroOperacao =
    fase === "falhou"
      ? `${tipo === "RESTORE" ? "A restauração falhou." : "O backup falhou."}${
          detalheFalha ? ` ${detalheFalha}` : ""
        } Verifique os logs em C:\\ProgramData\\Nexus\\logs.`
      : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#eef2f7] px-6 py-6 font-sans text-[#1f2937]">
      <main className="w-full max-w-[680px] rounded-[14px] border border-[#dbe3ec] bg-white px-9 pb-7 pt-8 shadow-[0_12px_32px_rgba(15,23,42,0.08)]">
        <h1 className="mb-1 text-[22px] font-semibold leading-tight">{titulo}</h1>
        <p className="mb-6 text-sm text-[#64748b]">{subtitulo}</p>

        <div
          className="h-3.5 overflow-hidden rounded-full bg-[#e2e8f0]"
          role="progressbar"
          aria-label="Progresso da operação"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentual}
        >
          <div
            className={`h-full rounded-full transition-[width] duration-[350ms] ease-out ${
              fase === "concluido"
                ? "bg-[linear-gradient(90deg,#22c55e,#16a34a)]"
                : "bg-[linear-gradient(90deg,#3b82f6,#2563eb)]"
            }`}
            style={{ width: `${percentual}%` }}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-4 text-sm">
          <span className="flex items-center gap-2">
            <span className="font-semibold tabular-nums">{percentual}%</span>
            {fase === "concluido" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-2 py-0.5 text-xs font-semibold text-[#15803d]">
                <span aria-hidden="true">✓</span> Concluído
              </span>
            )}
            {fase === "falhou" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fee2e2] px-2 py-0.5 text-xs font-semibold text-[#b91c1c]">
                <span aria-hidden="true">✕</span> Falhou
              </span>
            )}
          </span>
          <span className="text-right text-[#64748b]">{etapa}</span>
        </div>

        <p className="mt-[18px] min-h-11 rounded-lg border border-[#dbe3ec] bg-[#f8fafc] px-3.5 py-3 text-sm text-[#334155]">
          {mensagem}
        </p>

        {semConexao && resposta && fase !== "offline" && (
          <p className="mt-2 text-xs text-[#64748b]">
            Sem conexão com o servidor. Tentando novamente…
          </p>
        )}

        <ul className="mt-[26px] list-none border-t border-[#dbe3ec] p-0">
          {passos.map((passo, indice) => {
            const statusPasso = passo.status ?? "pending";
            return (
              <li
                key={`${passo.name}-${indice}`}
                data-status={statusPasso}
                className="flex items-center gap-3 border-b border-[#dbe3ec] py-2.5 text-sm"
              >
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${classesMarca(
                    statusPasso,
                  )}`}
                >
                  {textoMarca(statusPasso)}
                </span>
                <span className={classesTextoPasso(statusPasso)}>{passo.name}</span>
              </li>
            );
          })}
        </ul>

        {erroOperacao && (
          <div className="mt-[22px] rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3.5 text-sm text-[#991b1b]">
            {erroOperacao}
          </div>
        )}

        <div className="mt-[22px] flex justify-end">
          <Link
            href="/administracao/backup"
            className="text-sm text-[#64748b] underline-offset-4 transition-colors duration-150 hover:text-[#2563eb] hover:underline"
          >
            Voltar ao sistema
          </Link>
        </div>
      </main>
    </div>
  );
}
