"use client";
import { NOME_APP, SLOGAN } from "@/lib/marca";
import { Logo, Simbolo } from "./Logo";

export function Landing({
  abrirApp,
}: {
  abrirApp: (destino?: "perguntar" | "painel") => void;
}) {
  return (
    <div className="bg-white text-zinc-900">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="flex items-center gap-2 sm:gap-6 text-base font-semibold text-zinc-700">
          <a href="#como" className="hidden sm:inline hover:text-violet-800">
            Como funciona
          </a>
          <a
            href="#instituicoes"
            className="hidden sm:inline hover:text-violet-800"
          >
            Para instituições
          </a>
          <button
            onClick={() => abrirApp()}
            className="min-h-11 rounded-full bg-violet-700 px-5 text-white"
          >
            Experimentar
          </button>
        </nav>
      </header>

      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 70% at 85% 10%, var(--color-violet-100), transparent 70%), radial-gradient(40% 50% at 10% 90%, var(--color-marca-ambar-claro), transparent 70%)",
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-20 pt-10 sm:pt-16 lg:grid-cols-[1.15fr_1fr]">
          <div className="anima-entrar">
            <p className="inline-block rounded-full border border-zinc-200 bg-white px-3 py-1 text-sm font-semibold text-zinc-700">
              Para quem recebe boleto, ligação ou mensagem suspeita
            </p>
            <h1 className="mt-5 text-5xl sm:text-6xl font-bold leading-[1.05] text-violet-900">
              {SLOGAN}
            </h1>
            <p className="mt-5 max-w-xl text-xl leading-relaxed text-zinc-700">
              Mostre a foto do boleto ou conte o que aconteceu. O {NOME_APP}{" "}
              confere e diz se há sinais de golpe, em linguagem simples, com
              áudio e com ajuda de alguém de confiança.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={() => abrirApp()}
                className="min-h-14 rounded-2xl bg-violet-700 px-7 text-xl font-bold text-white"
              >
                Experimentar agora
              </button>
              <a
                href="#instituicoes"
                className="min-h-14 inline-flex items-center px-2 text-lg font-semibold text-violet-800 underline"
              >
                Sou uma instituição →
              </a>
            </div>
          </div>
          <div
            className="anima-entrar mx-auto w-full max-w-xs rounded-[2.2rem] border-[10px] border-zinc-900 bg-violet-50 p-5 shadow-xl"
            aria-hidden
          >
            <div className="flex items-center gap-2 font-bold text-violet-800">
              <Simbolo tamanho={26} /> {NOME_APP}
            </div>
            <p className="mt-10 text-3xl font-bold leading-tight text-zinc-900">
              O que você recebeu?
            </p>
            <div className="mt-6 rounded-2xl bg-violet-700 p-5 text-center text-lg font-bold text-white">
              📷 Mostrar foto ou print
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-center font-bold text-violet-800">
              <div className="rounded-2xl border border-zinc-300 bg-white p-3">
                🎤 Falar
              </div>
              <div className="rounded-2xl border border-zinc-300 bg-white p-3">
                ⌨️ Digitar
              </div>
            </div>
            <div className="mt-10 flex justify-center">
              <span className="rounded-full bg-[var(--cor-pare)] px-5 py-2 font-bold text-white">
                🆘 Me ajude
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-zinc-100 py-16">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl sm:text-4xl font-bold text-violet-900">
            Quem tem menos prática no celular perde mais
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <Dado
              n="4 em 10"
              t="pessoas com 60 anos ou mais já caíram em golpe financeiro"
              f="Serasa, Silverguard e Opinion Box, nov/2025"
            />
            <Dado
              n="R$ 3.400"
              t="é a perda média por golpe com Pix entre pessoas 60+ (R$ 1.890 entre 18 e 24 anos)"
              f="Silverguard, dez/2026"
            />
            <Dado
              n="2,6%"
              t="das pessoas 60+ têm habilidade digital acima do básico"
              f="Anatel, com dados da TIC Domicílios 2025"
            />
          </div>
        </div>
      </section>

      <section id="como" className="bg-violet-50 py-16">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl sm:text-4xl font-bold text-violet-900">
            Como funciona
          </h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            <Passo
              n="1"
              t="Mostre"
              d="Foto, print, fale ou digite. Não precisa saber copiar link."
            />
            <Passo
              n="2"
              t="Responda"
              d="Uma pergunta por vez: sim, não ou não sei."
            />
            <Passo
              n="3"
              t="Decida com calma"
              d={
                'Pare, Confira ou Sem sinais de golpe. Nunca dizemos "pode pagar". Se travar, o 🆘 avisa sua pessoa de confiança.'
              }
            />
          </ol>
        </div>
      </section>

      <section id="instituicoes" className="bg-violet-900 py-16 text-white">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-base font-semibold text-[var(--color-marca-ambar)]">
            Para cooperativas e instituições financeiras
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold">
            Menos golpe, menos reembolso, mais confiança
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <Card
              t="🧮 Cálculo, não opinião de IA"
              d="O boleto é conferido pelas regras da Febraban e comparado com o boleto de confiança que o cliente já pagou."
            />
            <Card
              t="🏦 Dados que só o banco tem"
              d="Com a cooperativa, o app mostra quem é o beneficiário real do boleto e o dono da chave Pix antes do pagamento."
            />
            <Card
              t="📊 Painel com retorno"
              d="Golpes barrados, dinheiro que deixou de sair e retorno estimado sobre o que a instituição paga."
            />
          </div>
          <button
            onClick={() => abrirApp("painel")}
            className="mt-10 min-h-14 rounded-2xl bg-white px-7 text-xl font-bold text-violet-900"
          >
            Ver o painel de demonstração
          </button>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-5 py-8 text-sm text-zinc-600">
        Protótipo de demonstração · todos os dados são fictícios ou simulados ·
        nenhum dado pessoal é coletado · o {NOME_APP} nunca pede senha, código
        ou dados do banco. ·{" "}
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

function Dado({ n, t, f }: { n: string; t: string; f: string }) {
  return (
    <div className="rounded-3xl border border-zinc-200 p-6">
      <p className="text-5xl font-bold tracking-tight text-violet-800">{n}</p>
      <p className="mt-3 text-lg text-zinc-800">{t}</p>
      <p className="mt-3 text-sm text-zinc-500">{f}</p>
    </div>
  );
}
function Passo({ n, t, d }: { n: string; t: string; d: string }) {
  return (
    <li className="rounded-3xl bg-white p-6">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-violet-700 text-lg font-bold text-white">
        {n}
      </span>
      <p className="mt-4 text-xl font-bold">{t}</p>
      <p className="mt-2 text-lg text-zinc-700">{d}</p>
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
