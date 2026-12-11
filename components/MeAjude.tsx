"use client";
import { useEffect, useRef, useState } from "react";
import { CONTATO_CONFIANCA } from "@/lib/perfis";
import { lerEmVozAlta, pararVoz } from "@/lib/voz";

const FALA = `Tudo bem. Não faça nada agora. Vou avisar ${CONTATO_CONFIANCA.nome}, ${CONTATO_CONFIANCA.relacao}, para te ligar. Isso pode esperar. Se alguém estiver com você pedindo documentos ou dinheiro, peça para voltar outro dia.`;

/** Botão fixo "Me ajude" e a janela que avisa a pessoa de confiança (envio SIMULADO na demonstração). */
export function MeAjude() {
  const [aberto, setAberto] = useState(false);
  const fechar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const abrir = () => setAberto(true);
    window.addEventListener("guardiao:ajuda", abrir);
    return () => window.removeEventListener("guardiao:ajuda", abrir);
  }, []);
  useEffect(() => {
    if (!aberto) return;
    fechar.current?.focus();
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        pararVoz();
        setAberto(false);
      }
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [aberto]);

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <span className="text-sm text-zinc-600">
            Demonstração · dados fictícios
          </span>
          <button
            onClick={() => setAberto(true)}
            className="min-h-14 whitespace-nowrap rounded-full bg-[var(--cor-pare)] px-6 text-xl font-bold text-white shadow-sm focus-visible:outline-4 focus-visible:outline-red-300"
          >
            🆘 Me ajude
          </button>
        </div>
      </div>
      {aberto && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4"
          onClick={() => {
            pararVoz();
            setAberto(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ajuda-titulo"
            onClick={(e) => e.stopPropagation()}
            className="anima-entrar w-full max-w-lg rounded-3xl bg-white p-6 text-zinc-900 shadow-2xl"
          >
            <h2 id="ajuda-titulo" className="text-2xl sm:text-3xl font-bold">
              Tudo bem. Não faça nada agora.
            </h2>
            <p className="mt-3 text-xl leading-relaxed">
              Vou avisar <b>{CONTATO_CONFIANCA.nome}</b> (
              {CONTATO_CONFIANCA.relacao}) para te ligar. Isso pode esperar.
            </p>
            <div
              role="alert"
              className="mt-4 flex gap-3 rounded-2xl border-2 border-[var(--cor-pare)] bg-red-50 p-4"
            >
              <span aria-hidden="true" className="text-3xl leading-none">
                ⚠️
              </span>
              <p className="text-xl leading-snug text-zinc-900">
                <b className="block text-[var(--cor-pare)] uppercase tracking-wide">
                  Atenção
                </b>
                Se alguém estiver com você pedindo <b>documentos ou dinheiro</b>
                , peça para <b>voltar outro dia</b>.
              </p>
            </div>
            <p className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-600 p-3 text-lg font-semibold">
              ✔ Mensagem enviada para {CONTATO_CONFIANCA.nome}{" "}
              <span className="font-normal">
                (simulado: na demonstração nada é enviado)
              </span>
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => lerEmVozAlta(FALA)}
                className="min-h-14 rounded-2xl border border-violet-700 px-4 text-lg font-bold text-violet-800"
              >
                🔊 Ouvir
              </button>
              <button
                ref={fechar}
                onClick={() => {
                  pararVoz();
                  setAberto(false);
                }}
                className="min-h-14 rounded-2xl bg-violet-700 px-4 text-lg font-bold text-white"
              >
                Fechar
              </button>
            </div>
            <p className="mt-4 text-sm text-zinc-600">
              Na versão real, você cadastra a pessoa de confiança e ela aceita
              antes. Contato fictício nesta demonstração.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
