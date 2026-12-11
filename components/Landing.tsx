"use client";
import { useEffect, useState } from "react";
import { NOME_APP } from "@/lib/marca";
import { Logo, Simbolo } from "./Logo";

type Cena = {
  origem: string;
  mensagem: string;
  resposta: string;
  motivo: string;
};

const CENAS: Cena[] = [
  {
    origem: "💬 WhatsApp",
    mensagem: "Mãe, a escola mudou o banco. Pague este boleto hoje.",
    resposta: "Não pague.",
    motivo: "O CNPJ e quem recebe mudaram.",
  },
  {
    origem: "📹 Videochamada",
    mensagem: "Para liberar seus R$ 2 milhões, faça hoje um Pix de R$ 108 mil.",
    resposta: "Não faça o Pix.",
    motivo: "Confiro o pedido, não o rosto.",
  },
  {
    origem: "✉️ E-mail",
    mensagem: "Seu cartão foi bloqueado. Acesse іtau.com.br/atualizar",
    resposta: "Não clique.",
    motivo: "Tem uma letra de outro alfabeto.",
  },
];

export function Landing({
  abrirApp,
}: {
  abrirApp: (destino?: "perguntar" | "painel") => void;
}) {
  return (
    <div className="bg-white text-zinc-900">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Logo />
        <nav className="flex items-center gap-3 sm:gap-6 text-base font-semibold text-zinc-700">
          <a href="#como" className="hidden sm:inline hover:text-violet-800">
            Como funciona
          </a>
          <a
            href="#instituicoes"
            className="text-sm sm:text-base hover:text-violet-800"
          >
            Para bancos
          </a>
        </nav>
      </header>

      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 70% at 85% 10%, var(--color-violet-100), transparent 70%)",
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-6 sm:pt-12 lg:grid-cols-[1.1fr_1fr]">
          <div className="anima-entrar text-center lg:text-left">
            <h1 className="text-4xl sm:text-6xl font-bold leading-[1.05] text-violet-900">
              Recebeu algo estranho?
              <br />
              Pergunte antes de pagar.
            </h1>
            <p className="mt-4 text-xl text-zinc-700">
              O {NOME_APP} confere em segundos e diz se há sinal de golpe.
            </p>
            <ul className="mt-6 flex flex-wrap justify-center gap-2 lg:justify-start text-base font-semibold text-violet-800">
              {["🧾 Boleto", "🔗 Link", "📞 Ligação", "📹 Videochamada"].map(
                (t) => (
                  <li key={t} className="rounded-full bg-violet-50 px-4 py-2">
                    {t}
                  </li>
                ),
              )}
            </ul>
            <button
              onClick={() => abrirApp()}
              className="mt-8 min-h-14 w-full sm:w-auto rounded-2xl bg-violet-700 px-9 text-xl font-bold text-white shadow-lg"
            >
              Conferir agora →
            </button>
          </div>
          <CelularAnimado />
        </div>
      </section>

      <section id="como" className="bg-violet-50 py-14">
        <div className="mx-auto max-w-5xl px-5">
          <h2 className="text-center text-3xl sm:text-4xl font-bold text-violet-900">
            Três passos, sem digitar
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            <Passo icone="📷" t="Mostre" d="Foto, print ou fale." />
            <Passo icone="🔎" t="O app confere" d="Uma pergunta por vez." />
            <Passo
              icone="✋"
              t="Você decide"
              d="Pare, Confira ou Sem sinais."
            />
          </ol>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-4xl px-5 text-center">
          <p className="text-6xl sm:text-7xl font-bold tracking-tight text-violet-800">
            4 em 10
          </p>
          <p className="mt-3 text-2xl text-zinc-800">
            pessoas com 60 anos ou mais já caíram em golpe financeiro.
          </p>
          <p className="mt-2 text-sm text-zinc-500">
            Serasa, Silverguard e Opinion Box, nov/2025
          </p>
          <button
            onClick={() => abrirApp()}
            className="mt-8 min-h-14 rounded-2xl bg-violet-700 px-9 text-xl font-bold text-white"
          >
            Conferir agora →
          </button>
        </div>
      </section>

      <section id="instituicoes" className="bg-violet-900 py-14 text-white">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-base font-semibold text-[var(--color-marca-ambar)]">
            Para bancos e cooperativas
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold">
            Menos golpe, menos reembolso
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <Card
              t="🧮 Cálculo, não opinião"
              d="Regras da Febraban e o boleto que o cliente já pagou."
            />
            <Card
              t="🏦 Dados do banco"
              d="Quem recebe de verdade, antes do pagamento."
            />
            <Card
              t="📊 Painel de retorno"
              d="Golpes barrados e dinheiro que não saiu."
            />
          </div>
          <button
            onClick={() => abrirApp("painel")}
            className="mt-8 min-h-14 rounded-2xl bg-white px-7 text-xl font-bold text-violet-900"
          >
            Ver o painel →
          </button>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-5 py-8 text-sm text-zinc-600">
        Protótipo · dados fictícios · o {NOME_APP} nunca pede senha ou código. ·{" "}
        <a
          href="#apresentacao"
          className="font-semibold text-violet-800 underline"
        >
          🎬 Modo apresentação
        </a>
      </footer>
    </div>
  );
}

function CelularAnimado() {
  const [cena, setCena] = useState(0);
  const [fase, setFase] = useState(2);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setFase(0);
    const tempos = [1800, 1100, 2600];
    let f = 0,
      c = 0;
    let t: ReturnType<typeof setTimeout>;
    const passo = () => {
      t = setTimeout(() => {
        f = (f + 1) % 3;
        if (f === 0) {
          c = (c + 1) % CENAS.length;
          setCena(c);
        }
        setFase(f);
        passo();
      }, tempos[f]);
    };
    passo();
    return () => clearTimeout(t);
  }, []);

  const s = CENAS[cena];
  return (
    <div
      className="mx-auto w-full max-w-[300px] rounded-[2.2rem] border-[10px] border-zinc-900 bg-violet-50 p-4 shadow-xl"
      aria-label="Exemplo animado do app"
    >
      <div className="flex items-center gap-2 font-bold text-violet-800">
        <Simbolo tamanho={24} /> {NOME_APP}
      </div>
      <div className="mt-5 min-h-[300px]">
        <div key={`m${cena}`} className="anima-entrar">
          <p className="text-sm font-semibold text-zinc-500">{s.origem}</p>
          <div className="mt-1 rounded-2xl rounded-tl-sm bg-white p-3 text-base shadow-sm">
            {s.mensagem}
          </div>
        </div>
        {fase >= 1 && (
          <div className="anima-entrar mt-5 flex items-center gap-2 text-base font-semibold text-violet-800">
            <span className="inline-block h-3 w-3 animate-ping rounded-full bg-violet-600" />{" "}
            Conferindo...
          </div>
        )}
        {fase === 2 && (
          <div
            key={`r${cena}`}
            className="anima-entrar mt-3 rounded-2xl bg-[var(--cor-pare)] p-4 text-white"
          >
            <p className="text-sm font-bold uppercase tracking-wide">✋ Pare</p>
            <p className="mt-1 text-2xl font-bold leading-tight">
              {s.resposta}
            </p>
            <p className="mt-1 text-base">{s.motivo}</p>
          </div>
        )}
      </div>
      <div className="mt-2 flex justify-center gap-2" aria-hidden>
        {CENAS.map((_, i) => (
          <span
            key={i}
            className={`h-2 w-2 rounded-full ${i === cena ? "bg-violet-700" : "bg-violet-200"}`}
          />
        ))}
      </div>
    </div>
  );
}

function Passo({ icone, t, d }: { icone: string; t: string; d: string }) {
  return (
    <li className="rounded-3xl bg-white p-6 text-center">
      <span className="text-4xl" aria-hidden>
        {icone}
      </span>
      <p className="mt-3 text-xl font-bold">{t}</p>
      <p className="mt-1 text-lg text-zinc-700">{d}</p>
    </li>
  );
}

function Card({ t, d }: { t: string; d: string }) {
  return (
    <div className="rounded-3xl bg-white/10 p-6">
      <p className="text-xl font-bold">{t}</p>
      <p className="mt-2 text-lg text-white/85">{d}</p>
    </div>
  );
}
