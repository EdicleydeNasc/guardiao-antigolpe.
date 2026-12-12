"use client";
import { realcar } from "./Realce";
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
    origem: "WhatsApp",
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

type Pagina = "inicio" | "como" | "bancos" | "sobre";

export function Landing({
  abrirApp,
}: {
  abrirApp: (destino?: "perguntar" | "painel") => void;
}) {
  const [pagina, setPagina] = useState<Pagina>("inicio");

  useEffect(() => {
    const ler = () => {
      const h = window.location.hash;
      setPagina(
        h === "#como-funciona"
          ? "como"
          : h === "#bancos"
            ? "bancos"
            : h === "#sobre"
              ? "sobre"
              : "inicio",
      );
    };
    ler();
    window.addEventListener("hashchange", ler);
    return () => window.removeEventListener("hashchange", ler);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-white text-zinc-900">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4">
        <a href="#inicio" aria-label="Página inicial">
          <Logo />
        </a>
        {pagina !== "inicio" ? (
          <a href="#inicio" className="text-base font-semibold text-violet-800">
            ← Voltar
          </a>
        ) : (
          <a href="#sobre" className="text-base font-semibold text-violet-800">
            Sobre nós
          </a>
        )}
      </header>
      <main className="flex-1">
        {pagina === "inicio" && <Inicio abrirApp={abrirApp} />}
        {pagina === "como" && <ComoFunciona abrirApp={abrirApp} />}
        {pagina === "bancos" && <ParaBancos abrirApp={abrirApp} />}
        {pagina === "sobre" && <Sobre />}
      </main>
      <footer className="mx-auto w-full max-w-6xl px-5 py-6 text-center text-sm text-zinc-500">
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

type Abrir = { abrirApp: (destino?: "perguntar" | "painel") => void };

function Inicio({ abrirApp }: Abrir) {
  return (
    <section className="anima-entrar mx-auto flex max-w-xl flex-col items-center px-5 pt-10 sm:pt-20 text-center">
      <Simbolo tamanho={72} />
      <h1 className="mt-6 text-4xl sm:text-5xl font-bold leading-tight text-violet-900">
        Recebeu algo estranho?
        <br />
        Pergunte antes de pagar.
      </h1>
      <button
        onClick={() => abrirApp()}
        className="mt-10 min-h-16 w-full rounded-2xl bg-violet-700 px-8 text-2xl font-bold text-white shadow-lg"
      >
        Conferir agora
      </button>
      <a
        href="#como-funciona"
        className="mt-4 flex min-h-14 w-full items-center justify-center rounded-2xl border-2 border-violet-200 text-xl font-bold text-violet-800"
      >
        Entenda como funciona
      </a>
      <a
        href="#bancos"
        className="mt-10 flex min-h-12 w-full items-center justify-center rounded-2xl bg-zinc-100 text-lg font-semibold text-zinc-700"
      >
        🏦 Sou instituição
      </a>
    </section>
  );
}

function ComoFunciona({ abrirApp }: Abrir) {
  return (
    <section className="anima-entrar mx-auto grid max-w-5xl items-center gap-10 px-5 py-8 lg:grid-cols-2">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-violet-900">
          Como funciona
        </h1>
        <ol className="mt-6 space-y-4">
          <Passo icone="📷" t="Mostre" d="Foto, print ou fale." />
          <Passo icone="🔎" t="O app confere" d="Uma pergunta por vez." />
          <Passo icone="✋" t="Você decide" d="Pare, Confira ou Sem sinais." />
        </ol>
        <p className="mt-6 text-lg text-zinc-700">
          <b className="text-violet-800">4 em 10</b> pessoas com 60+ já caíram
          em golpe.{" "}
          <span className="text-sm text-zinc-500">
            (Serasa, Silverguard e Opinion Box, nov/2025)
          </span>
        </p>
        <button
          onClick={() => abrirApp()}
          className="mt-6 min-h-14 w-full sm:w-auto rounded-2xl bg-violet-700 px-9 text-xl font-bold text-white"
        >
          Conferir agora
        </button>
      </div>
      <CelularAnimado />
    </section>
  );
}

function ParaBancos({ abrirApp }: Abrir) {
  return (
    <section className="anima-entrar mx-auto max-w-5xl px-5 py-8">
      <h1 className="text-3xl sm:text-4xl font-bold text-violet-900">
        Área da instituição
      </h1>
      <div className="mt-6 max-w-md rounded-3xl border-2 border-violet-200 p-6">
        <p className="text-sm font-bold uppercase tracking-wide text-zinc-500">
          Entrar
        </p>
        <p className="mt-2 text-xl font-bold text-zinc-900">
          🏦 Cooperativa Exemplo
        </p>
        <p className="text-base text-zinc-600">
          Instituição fictícia, só para demonstração. Sem senha.
        </p>
        <button
          onClick={() => abrirApp("painel")}
          className="mt-5 min-h-14 w-full rounded-2xl bg-violet-700 px-9 text-xl font-bold text-white"
        >
          Entrar no painel →
        </button>
      </div>
      <h2 className="mt-10 text-2xl font-bold text-violet-900">
        O que a instituição ganha
      </h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Card
          t="📉 Menos reembolso"
          d="Menos golpe pago pelo cliente, menos dinheiro devolvido."
        />
        <Card
          t="☎️ Menos atendimento"
          d="Menos ligações de clientes que caíram em golpe."
        />
        <Card
          t="📊 Painel de retorno"
          d="Golpes barrados e dinheiro que não saiu."
        />
      </div>
    </section>
  );
}

function Sobre() {
  return (
    <section className="anima-entrar mx-auto max-w-4xl px-5 py-8">
      <h1 className="text-3xl sm:text-4xl font-bold text-violet-900">
        Sobre o {NOME_APP}
      </h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Card
          t="🎯 Missão"
          d="Ajudar quem tem menos prática no celular a parar antes de cair num golpe."
        />
        <Card
          t="🔭 Visão"
          d="Que ninguém perca dinheiro por não ter a quem perguntar."
        />
      </div>
      <h2 className="mt-10 text-2xl font-bold text-violet-900">Valores</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 text-lg text-zinc-800">
        <li className="rounded-2xl bg-violet-50 p-4">
          <b>Clareza.</b> Frases curtas, uma pergunta por vez.
        </li>
        <li className="rounded-2xl bg-violet-50 p-4">
          <b>Honestidade.</b> Nunca dizemos &ldquo;pode pagar&rdquo;. Mostramos
          o que conferimos e o que não deu para conferir.
        </li>
        <li className="rounded-2xl bg-violet-50 p-4">
          <b>Privacidade.</b> Nunca pedimos senha. Os dados ficam no aparelho.
        </li>
        <li className="rounded-2xl bg-violet-50 p-4">
          <b>Só segurança.</b> Alertamos sobre golpes, nunca sobre
          investimentos.
        </li>
      </ul>
      <h2 className="mt-10 text-2xl font-bold text-violet-900">
        Por que não é um chatbot
      </h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Card
          t="🧮 Cálculo, não opinião"
          d="O boleto é conferido pelas regras da Febraban e comparado com o boleto de confiança que a pessoa já pagou. Mesmo boleto, mesmo resultado, sempre."
        />
        <Card
          t="🏦 Dados que só o banco tem"
          d="Com a instituição, o app mostra quem recebe de verdade o boleto e o dono da chave Pix, antes do pagamento."
        />
        <Card
          t="🙋 Confere o pedido, não o rosto"
          d="Vídeo e voz podem ser feitos por IA. O pedido do golpe (Pix com pressa, taxa para liberar, segredo) muda pouco, e é isso que o app confere."
        />
      </div>
    </section>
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
          <p className="text-sm font-semibold text-zinc-500">
            {realcar(s.origem)}
          </p>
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
              {realcar(s.resposta, true)}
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
    <li className="flex items-center gap-4 rounded-2xl bg-violet-50 p-4">
      <span className="text-4xl" aria-hidden>
        {icone}
      </span>
      <span>
        <b className="block text-xl">{t}</b>
        <span className="text-lg text-zinc-700">{d}</span>
      </span>
    </li>
  );
}

function Card({ t, d }: { t: string; d: string }) {
  return (
    <div className="rounded-3xl border border-zinc-200 p-6">
      <p className="text-xl font-bold text-violet-900">{t}</p>
      <p className="mt-2 text-lg text-zinc-700">{d}</p>
    </div>
  );
}
