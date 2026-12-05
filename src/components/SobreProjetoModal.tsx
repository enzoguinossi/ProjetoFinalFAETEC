"use client";

import { useState } from "react";
import Modal from "@/components/Modal";

type Integrante = {
  nome: string;
  cargo: string;
  foto: string;
  email?: string;
  site?: string;
};

const INTEGRANTES: Integrante[] = [
  {
    nome: "Enzo Guinossi",
    cargo: "Gestão do projeto e desenvolvimento back-end e front-end",
    foto: "/equipe/enzo.webp",
    site: "https://enzo.guinossi.com",
  },
  {
    nome: "Diego Almeida",
    cargo: "Cogestor, qualidade e documentação",
    foto: "/equipe/diego.webp",
    email: "diego.a.d.silva958@gmail.com",
  },
  {
    nome: "Gabriel Carrijo",
    cargo: "Design e identidade visual",
    foto: "/equipe/gabriel.webp",
    email: "biel.carrijo1@gmail.com",
  },
  {
    nome: "Jefferson Henrique",
    cargo: "Desenvolvimento de software",
    foto: "/equipe/jefferson.webp",
    email: "lc300br1@gmail.com",
  },
  {
    nome: "Thiago Rocha",
    cargo: "Documentação técnica",
    foto: "/equipe/thiago.webp",
    email: "thiagobck420@gmail.com",
  },
];

/**
 * Links pessoais dos integrantes, por nome.
 *
 * A foto só vira link quando o valor não é vazio; `null` mantém a foto
 * estática, sem ícone de link. Para publicar um link, basta preencher aqui.
 */
const LINKS_EQUIPE: Record<string, string | null> = {
  "Enzo Guinossi": "https://enzo.guinossi.com",
  "Diego Almeida": "https://linktr.ee/diego.a.d.silva",
  "Gabriel Carrijo": "https://linktr.ee/GabrielCarrijo",
  "Jefferson Henrique": "https://linktr.ee/lc300br1",
  "Thiago Rocha": "https://www.linkedin.com/in/thiago-rocha-339143380",
};

const ODS = [4, 8, 9, 12, 16];

function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  if (partes.length === 1) return partes[0]!.slice(0, 2).toUpperCase();
  return `${partes[0]![0]}${partes[partes.length - 1]![0]}`.toUpperCase();
}

function FotoIntegrante({
  nome,
  cargo,
  foto,
  email,
  site,
  link,
  className,
}: Integrante & { link: string | null; className?: string }) {
  const [falhou, setFalhou] = useState(false);

  const contato = email
    ? { href: `mailto:${email}`, texto: email, externo: false, rotulo: `Enviar e-mail para ${nome}` }
    : site
      ? {
          href: site,
          texto: site.replace(/^https?:\/\//, "").replace(/\/$/, ""),
          externo: true,
          rotulo: `Abrir o portfólio de ${nome}`,
        }
      : null;

  const avatar = (
    <div className="relative h-20 w-20 overflow-hidden rounded-full border border-border bg-hover">
      {falhou ? (
        <span
          className="flex h-full w-full items-center justify-center font-sans text-xl font-semibold text-brand"
          aria-hidden="true"
        >
          {iniciais(nome)}
        </span>
      ) : (
        <img
          src={foto}
          alt={nome}
          width={512}
          height={512}
          loading="lazy"
          decoding="async"
          onError={() => setFalhou(true)}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );

  return (
    <li
      className={`col-span-2 flex min-w-0 flex-col items-center gap-2 text-center ${className ?? ""}`}
    >
      {link ? (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Abrir o link de ${nome}`}
          className="group relative rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2"
        >
          {avatar}
          <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-brand text-white shadow-sm transition-colors duration-200 group-hover:bg-brand-hover">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path
                d="M3.5 2.5H9.5V8.5M9.5 2.5L2.5 9.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </a>
      ) : (
        avatar
      )}
      <span className="font-sans text-sm leading-5 text-ink-strong">{nome}</span>
      <div className="flex min-h-5 w-full items-center justify-center">
        {contato && (
          <a
            href={contato.href}
            {...(contato.externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            aria-label={contato.rotulo}
            className="max-w-full break-words font-sans text-sm leading-5 text-ink transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2"
          >
            {contato.texto}
          </a>
        )}
      </div>
      <span className="font-sans text-xs leading-4 text-[#697077] text-balance">{cargo}</span>
    </li>
  );
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function SobreProjetoModal({ open, onClose }: Props) {
  return (
    <Modal open={open} onClose={onClose} title="Sobre o projeto" width="720px">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p className="m-0 font-sans text-sm leading-6 text-ink">
            O <strong className="font-semibold text-ink-strong">Nexus</strong> é o sistema web de
            controle de estoque e logística de remessas desenvolvido como trabalho final do
            Técnico em Informática.
          </p>
          <p className="m-0 font-sans text-sm font-semibold leading-5 text-brand">
            Projeto Final — FAETEC Teresópolis, Técnico em Informática 2026
          </p>
        </div>

        <section className="flex flex-col gap-3">
          <h3 className="m-0 font-display text-base font-semibold text-ink-strong">
            ODS do projeto
          </h3>
          <ul className="m-0 grid list-none grid-cols-5 items-center gap-3 p-0">
            {ODS.map((numero) => (
              <li key={numero} className="flex items-center justify-center">
                <img
                  src={`/ods/ods-${numero}.svg`}
                  alt={`Objetivo de Desenvolvimento Sustentável ${numero}`}
                  className="h-[5.25rem] w-auto"
                />
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="m-0 font-display text-base font-semibold text-ink-strong">Equipe</h3>
          <ul className="m-0 grid list-none grid-cols-6 gap-x-2 gap-y-3 p-0">
            {INTEGRANTES.map((integrante, indice) => (
              <FotoIntegrante
                key={integrante.nome}
                {...integrante}
                link={LINKS_EQUIPE[integrante.nome] ?? null}
                className={indice === 3 ? "col-start-2" : undefined}
              />
            ))}
          </ul>
        </section>
      </div>
    </Modal>
  );
}
