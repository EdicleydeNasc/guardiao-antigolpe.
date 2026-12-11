"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export function BotaoGrande({
  ativo,
  onClick,
  children,
  className = "",
}: {
  ativo?: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`min-h-14 rounded-2xl border px-5 py-3 text-lg font-bold text-left focus-visible:outline-4 focus-visible:outline-violet-400 ${ativo ? "border-violet-700 bg-violet-700 text-white" : "border-zinc-300 bg-white text-zinc-900 hover:border-violet-500"} ${className}`}
    >
      {children}
    </button>
  );
}

export function SimNao({
  pergunta,
  valor,
  onChange,
}: {
  pergunta: string;
  valor: boolean | undefined;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="rounded-2xl bg-white border border-zinc-200 p-4">
      <p className="text-lg font-semibold text-zinc-900">{pergunta}</p>
      <div className="mt-3 flex gap-3">
        <BotaoGrande
          ativo={valor === true}
          onClick={() => onChange(true)}
          className="flex-1 text-center"
        >
          Sim
        </BotaoGrande>
        <BotaoGrande
          ativo={valor === false}
          onClick={() => onChange(false)}
          className="flex-1 text-center"
        >
          Não
        </BotaoGrande>
      </div>
    </div>
  );
}

export function SeloFicticio() {
  return null;
}

export type Resposta = boolean | undefined; // undefined = "Não sei"
const ROTULO = (v: Resposta) =>
  v === true ? "Sim" : v === false ? "Não" : "Não sei";

/** Uma pergunta por vez, com progresso. */
export function PerguntaPorVez({
  perguntas,
  respostas,
  onResponder,
  comecarNoResumo,
  fim,
}: {
  perguntas: { id: string; texto: string }[];
  respostas: Record<string, Resposta>;
  onResponder: (id: string, v: Resposta) => void;
  comecarNoResumo?: boolean;
  fim: ReactNode;
}) {
  const n = perguntas.length;
  const [i, setI] = useState(comecarNoResumo ? n : 0);
  if (i < n) {
    const p = perguntas[i];
    const responder = (v: Resposta) => {
      onResponder(p.id, v);
      setI(i + 1);
    };
    return (
      <div
        key={p.id}
        className="anima-entrar rounded-3xl bg-white border border-zinc-200 p-5 sm:p-7"
      >
        <div className="flex items-center justify-between text-base text-zinc-600">
          <span>
            Pergunta {i + 1} de {n}
          </span>
          {i > 0 && (
            <button
              onClick={() => setI(i - 1)}
              className="min-h-11 px-2 font-semibold text-violet-800 underline"
            >
              Voltar
            </button>
          )}
        </div>
        <div className="mt-2 h-2 rounded-full bg-zinc-100" aria-hidden>
          <div
            className="h-2 rounded-full bg-violet-700"
            style={{
              width: `${(i / n) * 100}%`,
              transition: "width 300ms ease",
            }}
          />
        </div>
        <p className="mt-6 text-2xl sm:text-3xl font-bold leading-snug text-zinc-900">
          {p.texto}
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            onClick={() => responder(true)}
            className="min-h-16 rounded-2xl bg-violet-700 text-2xl font-bold text-white"
          >
            Sim
          </button>
          <button
            onClick={() => responder(false)}
            className="min-h-16 rounded-2xl border border-zinc-300 bg-white text-2xl font-bold text-violet-800"
          >
            Não
          </button>
        </div>
        <button
          onClick={() => responder(undefined)}
          className="mt-3 w-full min-h-12 text-lg font-semibold text-violet-800 underline"
        >
          Não sei
        </button>
      </div>
    );
  }
  return (
    <div className="anima-entrar space-y-4">
      <div className="rounded-3xl bg-white border border-zinc-200 p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-lg font-bold text-zinc-900">Suas respostas</p>
          <button
            onClick={() => setI(0)}
            className="min-h-11 px-2 text-base font-semibold text-violet-800 underline"
          >
            Mudar respostas
          </button>
        </div>
        <ul className="mt-2 divide-y divide-zinc-100">
          {perguntas.map((p) => (
            <li
              key={p.id}
              className="flex items-start justify-between gap-4 py-2 text-base text-zinc-800"
            >
              <span>{p.texto}</span>
              <b className="shrink-0">{ROTULO(respostas[p.id])}</b>
            </li>
          ))}
        </ul>
      </div>
      {fim}
    </div>
  );
}

/** Tooltip: hover no computador, toque no celular. O pai precisa de "relative group". */
export function Dica({
  texto,
  claro = false,
  lado = "direita",
}: {
  texto: string;
  claro?: boolean;
  lado?: "direita" | "esquerda";
}) {
  const [aberta, setAberta] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!aberta) return;
    const fora = (e: Event) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setAberta(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberta(false);
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberta]);
  return (
    <span
      ref={ref}
      className={`absolute right-2 top-2 ${aberta ? "z-50" : "z-20 [@media(hover:hover)]:group-hover:z-50"}`}
    >
      <button
        type="button"
        aria-label="O que é isto?"
        aria-expanded={aberta}
        aria-describedby={id}
        onClick={(e) => {
          e.stopPropagation();
          setAberta((a) => !a);
        }}
        className={`flex h-8 w-8 items-center justify-center rounded-full border text-base font-bold italic leading-none focus-visible:outline-4 focus-visible:outline-violet-400 ${claro ? "border-white/60 text-white" : "border-zinc-300 bg-white text-violet-800"}`}
      >
        i
      </button>
      <span
        role="tooltip"
        id={id}
        className={`${aberta ? "block" : "hidden"} [@media(hover:hover)]:group-hover:block absolute top-10 ${lado === "direita" ? "right-0" : "left-0"} w-64 max-w-[75vw] rounded-xl bg-zinc-900 p-3 text-left text-base font-normal not-italic leading-snug text-white shadow-xl anima-entrar`}
      >
        {texto}
      </span>
    </span>
  );
}
