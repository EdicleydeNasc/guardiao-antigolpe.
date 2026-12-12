"use client";
import { realcar } from "./Realce";
import type { ReactNode } from "react";
// Modo apresentação: usa as mesmas regras do app.
import { useMemo, useState } from "react";
import { PERFIS } from "@/lib/perfis";
import { avaliarPedido } from "@/lib/avaliar-pedido";
import { avaliarBoleto } from "@/lib/avaliar-boleto";
import { decodificarLinha } from "@/lib/boleto";
import { gerarExemplos } from "@/lib/exemplos";
import {
  BOLETOS_CONFIANCA_DEMO,
  formatarCnpj,
  soDigitosCnpj,
} from "@/lib/boletos-confianca";
import type { Avaliacao } from "@/lib/tipos";
import { Logo } from "./Logo";

type Tela = "menu" | "caso1" | "caso2";
const brl = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function destaque(texto: string): ReactNode {
  return texto
    .split("**")
    .map((parte, i) => (i % 2 ? <strong key={i}>{parte}</strong> : parte));
}

const PERGUNTAS_CASO1 = [
  {
    id: "videochamada",
    texto: "Foi por **VIDEOCHAMADA**, com **JUIZ** e **ADVOGADO** na tela?",
  },
  {
    id: "transferencia",
    texto: 'Pediram **PIX** para "liberar" o **DINHEIRO** do processo?',
  },
  {
    id: "taxa",
    texto: "Disseram que precisa ser **HOJE**, antes de falar com **ALGUÉM**?",
  },
];

export function ModoApresentacao({
  abrirHistorico,
  sair,
}: {
  abrirHistorico: () => void;
  sair: () => void;
}) {
  const [tela, setTela] = useState<Tela>("menu");
  const voltar = () => {
    setTela("menu");
    window.scrollTo(0, 0);
  };
  return (
    <div className="min-h-screen bg-[var(--cor-fundo)]">
      <header className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
        <Logo tamanho={34} />
        <span className="rounded-full bg-violet-100 px-4 py-1 text-lg font-bold text-violet-900">
          🎬 Modo apresentação
        </span>
      </header>
      <main className="mx-auto max-w-4xl px-5 pb-16">
        {tela === "menu" && (
          <Menu
            abrir={(t) => {
              setTela(t);
              window.scrollTo(0, 0);
            }}
            abrirHistorico={abrirHistorico}
            sair={sair}
          />
        )}
        {tela === "caso1" && <Caso1 voltar={voltar} />}
        {tela === "caso2" && <Caso2 voltar={voltar} />}
      </main>
    </div>
  );
}

function Menu({
  abrir,
  abrirHistorico,
  sair,
}: {
  abrir: (t: Tela) => void;
  abrirHistorico: () => void;
  sair: () => void;
}) {
  return (
    <div className="anima-entrar">
      <h1 className="mt-6 text-4xl sm:text-5xl font-bold text-zinc-900">
        Antes de pagar ou responder, pergunte.
      </h1>
      <p className="mt-3 text-2xl text-zinc-700">
        Dois golpes reais. Nada para digitar.
      </p>
      <div className="mt-8 grid gap-5">
        <button
          onClick={() => abrir("caso1")}
          className="rounded-3xl border-2 border-zinc-200 bg-white p-6 sm:p-8 text-left shadow-sm hover:border-violet-600"
        >
          <span className="text-xl font-bold text-violet-800">📹 Caso 1</span>
          <span className="mt-1 block text-3xl sm:text-4xl font-bold text-zinc-900">
            VIDEOCHAMADA falsa do ADVOGADO
          </span>
          <span className="mt-2 block text-2xl font-normal text-zinc-700">
            Sou o Seu Elias, tenho 72 anos e perdi <strong>R$ 324 MIL</strong>.
          </span>
        </button>
        <button
          onClick={() => abrir("caso2")}
          className="rounded-3xl border-2 border-zinc-200 bg-white p-6 sm:p-8 text-left shadow-sm hover:border-violet-600"
        >
          <span className="text-xl font-bold text-violet-800">🧾 Caso 2</span>
          <span className="mt-1 block text-3xl sm:text-4xl font-bold text-zinc-900">
            Boleto da escola adulterado
          </span>
          <span className="mt-2 block text-2xl text-zinc-700">
            &quot;A escola mudou o banco. Pague hoje.&quot;
          </span>
        </button>
      </div>
      <button
        onClick={abrirHistorico}
        className="mt-8 min-h-16 w-full rounded-2xl text-2xl font-bold text-violet-800 underline underline-offset-4"
      >
        Ver meu histórico →
      </button>
      <p className="mt-10 text-center text-base text-zinc-500">
        Demonstração com dados fictícios.{" "}
        <button onClick={sair} className="underline">
          Sair do modo apresentação
        </button>
      </p>
    </div>
  );
}

function Situacao({
  titulo,
  texto,
  fonte,
}: {
  titulo: string;
  texto: ReactNode;
  fonte?: string;
}) {
  return (
    <div className="rounded-3xl border-l-8 border-violet-700 bg-white p-6">
      <p className="text-xl font-bold text-violet-800">{realcar(titulo)}</p>
      <p className="mt-2 text-2xl sm:text-3xl leading-snug text-zinc-900">
        {texto}
      </p>
      {fonte && <p className="mt-3 text-lg text-[#5b6472]">{fonte}</p>}
    </div>
  );
}

function Pare({
  titulo,
  frase,
  passos,
  voltar,
  extra,
}: {
  titulo: string;
  frase?: string;
  passos: ReactNode[];
  voltar: () => void;
  extra?: ReactNode;
}) {
  return (
    <div className="anima-entrar mt-6" role="status">
      <div className="rounded-3xl bg-[var(--cor-pare)] p-6 sm:p-8 text-white">
        <p className="text-2xl font-bold">✋ PARE</p>
        <p className="mt-2 text-4xl sm:text-5xl font-bold leading-tight">
          {realcar(titulo, true)}
        </p>
        {frase && (
          <p className="mt-4 text-2xl sm:text-3xl font-semibold leading-snug">
            {frase}
          </p>
        )}
      </div>
      <ol className="mt-5 space-y-3">
        {passos.map((p, i) => (
          <li
            key={i}
            className="flex gap-4 rounded-2xl bg-white p-4 text-2xl text-zinc-900"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-700 text-xl font-bold text-white">
              {i + 1}
            </span>
            <span>{typeof p === "string" ? realcar(p) : p}</span>
          </li>
        ))}
      </ol>
      {extra}
      <button
        onClick={voltar}
        className="mt-8 min-h-16 w-full rounded-2xl bg-violet-700 text-2xl font-bold text-white"
      >
        ← Voltar ao modo apresentação
      </button>
    </div>
  );
}

function Caso1({ voltar }: { voltar: () => void }) {
  const [passo, setPasso] = useState(0);
  const [res, setRes] = useState<Avaliacao | null>(null);
  function sim() {
    if (passo < PERGUNTAS_CASO1.length - 1) {
      setPasso(passo + 1);
      return;
    }
    setRes(
      avaliarPedido(
        { videochamada: true, transferencia: true, taxa: true, segredo: true },
        "",
        PERFIS.mulher50,
        108000,
      ),
    );
  }
  return (
    <div className="anima-entrar mt-4 space-y-6">
      <Situacao
        titulo="📹 A situação"
        texto={destaque(
          "Sou o Seu Elias, tenho 72 anos. Meu **ADVOGADO** marcou uma **AUDIÊNCIA** por **VIDEOCHAMADA**. Na tela apareceram o **JUIZ**, o promotor e o **ADVOGADO**. Eles disseram: “Para liberar seus **R$ 2 MILHÕES**, faça **HOJE** um **PIX** de **R$ 108 MIL**.”",
        )}
        fonte="Baseado em caso real noticiado pela imprensa (Juristas, 23/10/2026)."
      />
      {!res && (
        <div
          key={passo}
          className="anima-entrar rounded-3xl border-2 border-zinc-200 bg-white p-6 sm:p-8"
        >
          <p className="text-xl font-semibold text-zinc-600">
            Pergunta {passo + 1} de {PERGUNTAS_CASO1.length}
          </p>
          <div className="mt-2 h-2 rounded-full bg-zinc-100">
            <div
              className="h-2 rounded-full bg-violet-700"
              style={{
                width: `${((passo + 1) / PERGUNTAS_CASO1.length) * 100}%`,
              }}
            />
          </div>
          <p className="mt-5 text-3xl sm:text-4xl font-normal leading-snug text-zinc-900">
            {destaque(PERGUNTAS_CASO1[passo].texto)}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <button
              onClick={sim}
              className="min-h-20 rounded-2xl bg-violet-700 text-3xl font-bold text-white"
            >
              Sim
            </button>
            <button
              disabled
              className="min-h-20 rounded-2xl border-2 border-zinc-200 text-3xl font-bold text-zinc-400"
              title="Na demonstração, siga com Sim"
            >
              Não
            </button>
          </div>
        </div>
      )}
      {res && res.veredito === "pare" && (
        <Pare
          titulo="Não faça o Pix."
          voltar={voltar}
          passos={[
            <span key="1" className="font-bold text-[var(--cor-pare)]">
              DESLIGUE AGORA. Justiça e advogado não pedem PIX por vídeo.
            </span>,
            destaque(
              "⚠ Ligue para o seu **ADVOGADO** pelo número antigo, que está no seu histórico de ligações ou na sua agenda.",
            ),
            destaque(
              "**VALOR ALTO**: espere 24 horas e chame **ALGUÉM** de confiança.",
            ),
          ]}
        />
      )}
    </div>
  );
}

function Caso2({ voltar }: { voltar: () => void }) {
  const [conferido, setConferido] = useState(false);
  const dados = useMemo(() => {
    const ex = gerarExemplos().find((e) => e.id === "escola")!;
    const ref = BOLETOS_CONFIANCA_DEMO.find((b) => b.id === "escola")!;
    const r = decodificarLinha(ex.linha);
    const res = avaliarBoleto(r, {}, ex.sinais, PERFIS.mulher50, new Date(), {
      ref,
      lido: ex.lido ?? {},
    });
    const lido = ex.lido ?? {};
    const linhas = [
      {
        campo: "Banco",
        antes: ref.bancoNome,
        agora: r.bancoNome ?? "?",
        mudou: r.bancoCodigo !== ref.bancoCodigo,
      },
      {
        campo: "CNPJ",
        antes: formatarCnpj(ref.cnpj ?? ""),
        agora: lido.cnpj ?? "?",
        mudou: soDigitosCnpj(lido.cnpj) !== ref.cnpj,
      },
      {
        campo: "Quem recebe",
        antes: ref.beneficiario ?? "",
        agora: lido.beneficiario ?? "?",
        mudou: (lido.beneficiario ?? "") !== ref.beneficiario,
      },
      {
        campo: "Valor",
        antes: brl(ref.valor),
        agora: brl((r.valorCentavos ?? 0) / 100),
        mudou:
          Math.abs((r.valorCentavos ?? 0) / 100 - ref.valor) / ref.valor > 0.3,
      },
    ];
    return { res, linhas, numerosOk: r.valido };
  }, []);
  return (
    <div className="anima-entrar mt-4 space-y-6">
      <Situacao
        titulo="WhatsApp de um número novo"
        texto={
          '"Mãe, a escola mudou o banco. Pague este boleto hoje para não perder a vaga."'
        }
      />
      {!conferido ? (
        <button
          onClick={() => setConferido(true)}
          className="min-h-20 w-full rounded-2xl bg-violet-700 text-3xl font-bold text-white"
        >
          Conferir este boleto
        </button>
      ) : (
        <>
          {dados.res.veredito === "pare" && (
            <Pare
              titulo="Este boleto não é igual ao que você pagou antes: mudou quem recebe."
              voltar={voltar}
              passos={[
                "Não pague. Ligue para a escola pelo número que você já tinha.",
                "No app do banco, leia o nome de quem recebe antes de pagar.",
              ]}
              extra={
                <details className="mt-5 rounded-2xl bg-white p-4">
                  <summary className="min-h-11 text-2xl font-bold text-violet-800">
                    Ver por quê ▾
                  </summary>
                  <div className="mt-3">
                    <div className="anima-entrar overflow-hidden rounded-3xl border-2 border-zinc-200 bg-white">
                      <div className="grid grid-cols-[1fr_1.3fr_1.3fr] bg-zinc-100 text-lg sm:text-xl font-bold text-zinc-800">
                        <span className="p-3 sm:p-4"></span>
                        <span className="p-3 sm:p-4">
                          ⭐ Boleto de confiança{" "}
                          <span className="block text-base font-normal">
                            pago em setembro
                          </span>
                        </span>
                        <span className="p-3 sm:p-4">
                          🆕 Boleto novo{" "}
                          <span className="block text-base font-normal">
                            recebido hoje
                          </span>
                        </span>
                      </div>
                      {dados.linhas.map((l) => (
                        <div
                          key={l.campo}
                          className={`grid grid-cols-[1fr_1.3fr_1.3fr] border-t border-zinc-200 text-lg sm:text-2xl ${l.mudou ? "bg-red-50" : ""}`}
                        >
                          <span className="p-3 sm:p-4 font-bold text-zinc-900">
                            {l.campo}
                          </span>
                          <span className="p-3 sm:p-4 text-zinc-800 break-words">
                            {l.antes}
                          </span>
                          <span
                            className={`p-3 sm:p-4 break-words ${l.mudou ? "font-bold text-[var(--cor-pare)]" : "text-zinc-800"}`}
                          >
                            {l.mudou ? "✗ " : "✓ "}
                            {l.agora}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-xl text-zinc-800">
                    {dados.numerosOk
                      ? "Os números do boleto estão certos pela regra da Febraban: o golpe está em quem recebe."
                      : "Os números do boleto não fecham pela regra da Febraban."}
                  </p>
                </details>
              }
            />
          )}
        </>
      )}
    </div>
  );
}
