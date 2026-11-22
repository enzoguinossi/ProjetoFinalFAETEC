/**
 * Selos dos ODS que decoram a tela de login.
 *
 * A faixa superior central (~0–25% da altura) fica reservada ao selo
 * institucional "INOVAÇÃO CIÊNCIA TECNOLOGIA", cujo arquivo ainda será
 * fornecido; nenhum ODS ocupa essa área.
 *
 * A camada é puramente decorativa: `aria-hidden` a esconde dos leitores de
 * tela, `pointer-events-none` não captura cliques e `z-0` a mantém atrás do
 * card do formulário (`z-10`).
 *
 * Cada selo recebe um halo claro feito com `drop-shadow` no próprio SVG e um
 * leve ganho de brilho/saturação na imagem. Como o `drop-shadow` acompanha o
 * alfa do desenho, o halo fica centrado na arte mesmo com as margens internas
 * diferentes de cada selo. O fundo do login tem contraste baixo com as cores
 * dos ODS; o halo separa a arte do fundo sem alterar posição, tamanho ou o
 * layout do card.
 */
type Selo = {
  arquivo: string;
  posicao: string;
};

const SELOS: Selo[] = [
  { arquivo: "/ods/ods-8.svg", posicao: "left-[25.5%] top-[34%]" },
  { arquivo: "/ods/ods-4.svg", posicao: "left-[74.5%] top-[34%]" },
  { arquivo: "/ods/ods-12.svg", posicao: "left-[25.5%] top-[66.5%]" },
  { arquivo: "/ods/ods-16.svg", posicao: "left-[74.5%] top-[66.5%]" },
  { arquivo: "/ods/ods-9.svg", posicao: "left-1/2 top-[88%]" },
];

export default function LoginOds() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
      aria-hidden="true"
    >
      {SELOS.map((selo) => (
        <div
          key={selo.arquivo}
          className={`absolute w-[clamp(8.5rem,10.5vw,11.5rem)] -translate-x-1/2 -translate-y-1/2 ${selo.posicao}`}
        >
          <img
            src={selo.arquivo}
            alt=""
            draggable={false}
            className="relative h-auto w-full [filter:brightness(1.06)_saturate(1.1)_drop-shadow(0_0_6px_rgba(255,255,255,0.95))_drop-shadow(0_0_18px_rgba(255,255,255,0.6))_drop-shadow(0_0_38px_rgba(236,255,246,0.35))_drop-shadow(0_1px_2px_rgba(0,0,0,0.18))]"
          />
        </div>
      ))}
    </div>
  );
}
