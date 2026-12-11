"use client";
import { useEffect, useState } from "react";
import { PERFIS, type PerfilId } from "@/lib/perfis";
import { VERSAO_REGRAS } from "@/lib/tipos";
import {
  lerHistorico,
  salvarHistorico,
  limparHistorico,
  exemplosHistorico,
  type ItemHistorico,
} from "@/lib/historico";
import { Logo } from "@/components/Logo";
import { Landing } from "@/components/Landing";
import { NOME_APP } from "@/lib/marca";
import { AbaPerguntar } from "@/components/AbaPerguntar";
import { AbaHistorico } from "@/components/AbaHistorico";
import { AbaPainel } from "@/components/AbaPainel";
import { MeAjude } from "@/components/MeAjude";
import { ModoApresentacao } from "@/components/ModoApresentacao";

type Aba = "perguntar" | "historico" | "painel";
const MENU: { id: Aba; nome: string; desc: string }[] = [
  {
    id: "perguntar",
    nome: "Conferir algo",
    desc: "Boleto, ligação, link ou pedido",
  },
  {
    id: "historico",
    nome: "Minhas conferências",
    desc: "Golpes parados e boletos de confiança",
  },
  {
    id: "painel",
    nome: "Painel da instituição",
    desc: "Demonstração para cooperativas e bancos",
  },
];

export default function Home() {
  const [aba, setAba] = useState<Aba>("perguntar");
  const [tela, setTela] = useState<"landing" | "app" | "apresentacao">(
    "landing",
  );
  const [menu, setMenu] = useState(false);
  const instituicao = aba === "painel";
  const itensMenu = MENU.filter((m) =>
    instituicao ? m.id === "painel" : m.id !== "painel",
  );
  const [reinicio, setReinicio] = useState(0);
  const [perfilId, setPerfilId] = useState<PerfilId>("mulher50");
  const [itens, setItens] = useState<ItemHistorico[]>([]);

  // A página inicial é a landing; "#app" abre o aplicativo (mesmo endereço, sem servidor).
  useEffect(() => {
    let primeira = true;
    const ler = () => {
      const h = window.location.hash;
      // 🎬 Modo apresentação: #apresentacao, ou ?demo=1 no endereço (só ao abrir a página).
      const demo =
        primeira &&
        h === "" &&
        new URLSearchParams(window.location.search).get("demo") === "1";
      primeira = false;
      if (h === "#apresentacao" || demo) {
        setTela("apresentacao");
        window.scrollTo(0, 0);
      } else if (h.startsWith("#app")) {
        setTela("app");
        if (h === "#app-painel") setAba("painel");
      } else if (
        h === "" ||
        h === "#inicio" ||
        h === "#como-funciona" ||
        h === "#bancos" ||
        h === "#sobre"
      ) {
        setTela("landing");
        window.scrollTo(0, 0);
      }
    };
    ler();
    window.addEventListener("hashchange", ler);
    return () => window.removeEventListener("hashchange", ler);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [menu]);
  function abrirApp(destino: Aba = "perguntar") {
    setAba(destino);
    setTela("app");
    window.location.hash = destino === "painel" ? "app-painel" : "app";
    window.scrollTo(0, 0);
  }
  function irPara(a: Aba) {
    setAba(a);
    setMenu(false);
    if (a === "perguntar") setReinicio((r) => r + 1);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    setItens(lerHistorico());
    try {
      const p = localStorage.getItem("guardiao:v1:perfil");
      if (p === "mulher50" || p === "mae") setPerfilId(p);
    } catch {
      /* ignora */
    }
  }, []);
  const perfil = PERFIS[perfilId];
  function trocarPerfil(id: PerfilId) {
    setPerfilId(id);
    try {
      localStorage.setItem("guardiao:v1:perfil", id);
    } catch {
      /* ignora */
    }
  }
  function atualizar(novos: ItemHistorico[]) {
    setItens(novos);
    salvarHistorico(novos);
  }
  function registrar(
    i: Omit<ItemHistorico, "id" | "criadoEm" | "denuncia" | "versaoRegras">,
  ) {
    atualizar([
      {
        ...i,
        id: crypto.randomUUID(),
        criadoEm: new Date().toISOString(),
        denuncia: "nenhuma",
        versaoRegras: VERSAO_REGRAS,
      },
      ...itens,
    ]);
  }
  // Denunciar só cria uma SUSPEITA. A recompensa só existe depois da confirmação pela instituição.
  function denunciar(id: string) {
    atualizar(
      itens.map((i) => (i.id === id ? { ...i, denuncia: "suspeita" } : i)),
    );
  }
  // "Denunciar um golpe que recebi": entra direto como SUSPEITA, sem verificação antes. O identificador vira impressão digital (HMAC).
  function denunciarRecebido(i: {
    tipo: ItemHistorico["tipo"];
    resumo: string;
    impressao?: string;
  }) {
    atualizar([
      {
        ...i,
        veredito: "pare",
        id: crypto.randomUUID(),
        criadoEm: new Date().toISOString(),
        denuncia: "suspeita",
        versaoRegras: VERSAO_REGRAS,
      },
      ...itens,
    ]);
  }
  function confirmar(id: string) {
    atualizar(
      itens.map((i) =>
        i.id === id && i.denuncia === "suspeita"
          ? { ...i, denuncia: "confirmada" }
          : i,
      ),
    );
  }

  if (tela === "apresentacao")
    return (
      <ModoApresentacao
        abrirPainel={() => abrirApp("painel")}
        sair={() => {
          setTela("landing");
          window.location.hash = "inicio";
          window.scrollTo(0, 0);
        }}
      />
    );
  if (tela === "landing")
    return <Landing abrirApp={(d) => abrirApp(d ?? "perguntar")} />;

  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <button
            onClick={() => irPara(instituicao ? "painel" : "perguntar")}
            className="min-h-11"
            aria-label={`${NOME_APP}: voltar ao início`}
          >
            <Logo tamanho={30} />
          </button>
          {instituicao && (
            <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-bold text-violet-800">
              🏦 Cooperativa Exemplo
            </span>
          )}
          <button
            onClick={() => setMenu(true)}
            aria-expanded={menu}
            aria-controls="menu-principal"
            className="min-h-12 min-w-12 rounded-xl px-3 text-lg font-bold text-violet-800 hover:bg-violet-50"
          >
            ☰ <span className="hidden sm:inline">Menu</span>
          </button>
        </div>
      </header>
      {menu && (
        <div
          className="fixed inset-0 z-50 bg-black/40"
          onClick={() => setMenu(false)}
        >
          <nav
            id="menu-principal"
            aria-label="Menu"
            onClick={(e) => e.stopPropagation()}
            className="anima-entrar ml-auto flex h-full w-full max-w-sm flex-col gap-2 overflow-y-auto bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <Logo tamanho={28} />
              <button
                onClick={() => setMenu(false)}
                className="min-h-12 min-w-12 rounded-xl text-2xl text-zinc-700 hover:bg-zinc-100"
                aria-label="Fechar o menu"
              >
                ✕
              </button>
            </div>
            <p className="mt-2 text-sm font-bold uppercase tracking-wide text-zinc-500">
              {instituicao ? "Área da instituição" : "Área do cliente"}
            </p>
            {itensMenu.map((m) => (
              <button
                key={m.id}
                onClick={() => irPara(m.id)}
                aria-current={aba === m.id ? "page" : undefined}
                className={`mt-1 rounded-2xl px-4 py-3 text-left ${aba === m.id ? "bg-violet-50" : "hover:bg-zinc-50"}`}
              >
                <span className="block text-lg font-bold text-zinc-900">
                  {m.nome}
                </span>
                <span className="block text-base text-zinc-600">{m.desc}</span>
              </button>
            ))}
            {!instituicao && (
              <div className="mt-3 rounded-2xl border border-zinc-200 p-4">
                <p className="text-base font-bold text-zinc-900">
                  Conferir para
                </p>
                <div
                  role="group"
                  aria-label="Para quem é a conferência"
                  className="mt-2 grid grid-cols-2 gap-2"
                >
                  {(Object.keys(PERFIS) as PerfilId[]).map((id) => (
                    <button
                      key={id}
                      onClick={() => trocarPerfil(id)}
                      aria-pressed={perfilId === id}
                      className={`min-h-12 rounded-xl px-3 text-base font-bold border ${perfilId === id ? "bg-violet-700 border-violet-700 text-white" : "bg-white border-zinc-300 text-zinc-800"}`}
                    >
                      {PERFIS[id].nome}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <p className="mt-3 rounded-2xl bg-zinc-100 p-4 text-base text-zinc-800">
              🔒 O {NOME_APP} nunca pede senha, código nem dados do banco, e não
              manda link por SMS. Se alguém pedir em nome dele, é golpe.
            </p>
            <button
              onClick={() => {
                setMenu(false);
                window.location.hash = "apresentacao";
              }}
              className="mt-3 min-h-12 rounded-xl border border-violet-300 px-4 text-left text-lg font-bold text-violet-800"
            >
              🎬 Modo apresentação
            </button>
            <button
              onClick={() => {
                setMenu(false);
                setTela("landing");
                window.location.hash = "inicio";
                window.scrollTo(0, 0);
              }}
              className="mt-auto min-h-12 rounded-xl text-left px-4 text-base font-semibold text-violet-800 underline"
            >
              {instituicao ? "Sair da área da instituição" : "Sair"}
            </button>
          </nav>
        </div>
      )}
      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-10 pb-32">
        {aba === "perguntar" && (
          <AbaPerguntar key={reinicio} perfil={perfil} registrar={registrar} />
        )}
        {aba === "historico" && (
          <AbaHistorico
            itens={itens}
            denunciar={denunciar}
            denunciarRecebido={denunciarRecebido}
            confirmar={confirmar}
            limpar={() => {
              limparHistorico();
              setItens([]);
            }}
            carregarExemplos={() =>
              atualizar([
                ...exemplosHistorico(VERSAO_REGRAS).filter(
                  (e) => !itens.some((i) => i.id === e.id),
                ),
                ...itens,
              ])
            }
            irConferir={() => irPara("perguntar")}
          />
        )}
        {aba === "painel" && <AbaPainel itens={itens} />}
        <p className="mt-16 text-sm text-zinc-500">
          O {NOME_APP} é uma ferramenta de apoio: confere os números do boleto
          pelas regras da Febraban e sinais de golpe, mas não garante que um
          pagamento é seguro. O nome de quem recebe só o seu banco confirma. Sem
          cadastro e sem servidor: tudo fica neste aparelho.
        </p>
      </main>
      <MeAjude />
    </div>
  );
}
