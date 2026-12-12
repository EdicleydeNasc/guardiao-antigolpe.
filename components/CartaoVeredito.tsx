import { useState } from "react";
import { realcar } from "./Realce";
import type { Avaliacao } from "@/lib/tipos";
import { lerEmVozAlta, pedirAjuda } from "@/lib/voz";

// Semáforo: vermelho = Pare, amarelo = Confira, verde = Sem sinais. Sempre com ícone + texto (não depende só da cor).
const ESTILO = {
  sem_sinais: {
    topo: "bg-[var(--cor-sem-sinais)] text-white",
    icone: "✓",
    rotulo: "Sem sinais de golpe",
  },
  confira: {
    topo: "bg-amber-100 text-[var(--cor-confira)] border-b-4 border-amber-500",
    icone: "🔎",
    rotulo: "Confira antes",
  },
  pare: {
    topo: "bg-[var(--cor-pare)] text-white",
    icone: "✋",
    rotulo: "Pare",
  },
};
const ICONE = (ok: boolean | null) =>
  ok === true ? "✔" : ok === false ? "✘" : "?";
const COR_ICONE = (ok: boolean | null) =>
  ok === true
    ? "bg-emerald-600"
    : ok === false
      ? "bg-[var(--cor-pare)]"
      : "bg-zinc-500";

export function CartaoVeredito({
  a,
  onSalvar,
  salvo,
}: {
  a: Avaliacao;
  onSalvar?: () => void;
  salvo?: boolean;
}) {
  const e = ESTILO[a.veredito];
  const [duvida, setDuvida] = useState(false);
  const texto = `${e.rotulo}. ${a.titulo} ${a.veredito === "sem_sinais" ? "Atenção: isso não garante que é seguro. Na dúvida, ligue pelo telefone de uma conta antiga ou do site oficial, nunca pelo telefone do boleto ou da mensagem. " : ""}Por quê: ${a.motivos.join(" ")} O que fazer agora: ${a.passos.join(" ")}`;
  return (
    <section
      aria-live="polite"
      className="anima-entrar mt-6 overflow-hidden rounded-3xl border border-zinc-200 bg-white text-zinc-900 shadow-sm"
    >
      <div className={`px-5 py-6 sm:px-7 ${e.topo}`}>
        <p className="text-lg font-bold uppercase tracking-wide">
          <span aria-hidden className="mr-2 text-2xl">
            {e.icone}
          </span>
          {e.rotulo}
        </p>
        <h3 className="mt-2 text-2xl sm:text-3xl font-bold leading-tight">
          {realcar(a.titulo, true)}
        </h3>
      </div>
      <div className="p-5 sm:p-7 pt-4 sm:pt-5">
        {a.origem && (
          <p className="rounded-xl bg-zinc-100 px-4 py-2 text-base font-semibold text-zinc-700">
            {a.origem}
          </p>
        )}
        {a.veredito === "sem_sinais" && (
          <div className="mt-4 rounded-2xl border border-amber-500 bg-amber-50 p-4 text-lg">
            <p className="font-bold">⚠ Isso não garante que é seguro.</p>
            <p className="mt-1">
              Na dúvida, ligue para a empresa pelo telefone de uma{" "}
              <b>conta antiga</b> ou do <b>site oficial</b>. Nunca use o
              telefone que veio no boleto ou na mensagem.
            </p>
            <button
              onClick={() => setDuvida((d) => !d)}
              aria-expanded={duvida}
              className="mt-3 min-h-14 rounded-2xl bg-zinc-900 px-5 text-lg font-bold text-white"
            >
              🤔 Ainda estou em dúvida
            </button>
            {duvida && (
              <div className="anima-entrar mt-3 rounded-2xl bg-white p-4">
                <p className="font-bold">Tudo bem ter dúvida. Faça assim:</p>
                <ol className="mt-1 list-decimal pl-6 space-y-1">
                  <li>
                    {realcar("Não pague")} agora. Uma conta de verdade pode
                    esperar algumas horas.
                  </li>
                  <li>
                    Pegue uma conta antiga em papel ou abra o site oficial
                    digitando o endereço você mesmo. Ligue por esse número.
                  </li>
                  <li>
                    Pergunte se o valor, o banco e o vencimento estão certos.
                  </li>
                  <li>Se ninguém atender, peça ajuda a alguém de confiança.</li>
                </ol>
                <button
                  onClick={pedirAjuda}
                  className="mt-3 min-h-14 rounded-2xl bg-[var(--cor-pare)] px-5 text-lg font-bold text-white"
                >
                  🆘 Chamar minha pessoa de confiança
                </button>
              </div>
            )}
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={() => lerEmVozAlta(texto)}
            className="min-h-14 rounded-2xl bg-violet-700 px-5 text-lg font-bold text-white"
          >
            🔊 Ouvir a resposta
          </button>
          {a.veredito !== "sem_sinais" && (
            <button
              onClick={pedirAjuda}
              className="min-h-14 rounded-2xl bg-[var(--cor-pare)] px-5 text-lg font-bold text-white"
            >
              🆘 Chamar minha pessoa de confiança
            </button>
          )}
        </div>
        {a.veredito === "pare" ? (
          <details className="mt-5 rounded-2xl border border-zinc-200 p-4">
            <summary className="min-h-11 text-lg font-bold text-violet-800">
              Ver por quê ▾
            </summary>
            <ul className="mt-2 list-disc pl-6 text-lg space-y-1">
              {a.motivos.map((m) => (
                <li key={m}>{realcar(m)}</li>
              ))}
            </ul>
          </details>
        ) : (
          <>
            <h4 className="mt-5 text-lg font-bold">Por quê</h4>
            <ul className="mt-1 list-disc pl-6 text-lg space-y-1">
              {a.motivos.map((m) => (
                <li key={m}>{realcar(m)}</li>
              ))}
            </ul>
          </>
        )}
        <h4 className="mt-4 text-lg font-bold">O que fazer agora</h4>
        <ol className="mt-1 list-decimal pl-6 text-lg space-y-1">
          {a.passos.map((p) => (
            <li key={p}>{realcar(p)}</li>
          ))}
        </ol>
        {a.checagens.length > 0 && (
          <details className="mt-5 rounded-2xl border border-zinc-200 p-4">
            <summary className="min-h-11 text-lg font-bold text-violet-800">
              Ver os detalhes: o que eu verifiquei ▾
            </summary>
            <ul className="mt-2 space-y-2">
              {a.checagens.map((c) => (
                <li key={c.texto} className="flex items-start gap-3 text-lg">
                  <span
                    aria-hidden
                    className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-base font-bold text-white ${COR_ICONE(c.ok)}`}
                  >
                    {ICONE(c.ok)}
                  </span>
                  <span>
                    <span className="sr-only">
                      {c.ok === true
                        ? "Conferido: "
                        : c.ok === false
                          ? "Problema: "
                          : "Não verificado: "}
                    </span>
                    {c.texto}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}
        {onSalvar && (
          <button
            onClick={onSalvar}
            disabled={salvo}
            className="mt-5 min-h-14 rounded-2xl border border-zinc-300 bg-white px-6 text-lg font-bold text-violet-800 disabled:opacity-60"
          >
            {salvo
              ? "Guardado em Minhas conferências"
              : "Guardar em Minhas conferências"}
          </button>
        )}
      </div>
    </section>
  );
}
