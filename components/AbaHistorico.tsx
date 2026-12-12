"use client";
import { realcar } from "./Realce";
import type { ItemHistorico } from "@/lib/historico";
import { PONTOS_POR_DENUNCIA, LIMITE_RECOMPENSAS_MES } from "@/lib/historico";
import { useEffect, useState } from "react";
import {
  listarConfianca,
  formatarCnpj,
  type BoletoConfianca,
} from "@/lib/boletos-confianca";
import { NOME_APP } from "@/lib/marca";
import { Dica } from "./ui";
import { DENUNCIAS_ATIVAS } from "@/lib/recursos";
import { impressaoDigital, telefoneE164, dominioNormalizado } from "@/lib/hash";
import { dominioDe } from "@/lib/avaliar-link";

type NovaDenuncia = {
  tipo: ItemHistorico["tipo"];
  resumo: string;
  impressao?: string;
};
const TIPOS_DENUNCIA: {
  tipo: ItemHistorico["tipo"];
  rotulo: string;
  campo: string;
}[] = [
  {
    tipo: "ligacao",
    rotulo: "📞 Ligação ou WhatsApp",
    campo: "Número que ligou ou mandou mensagem",
  },
  { tipo: "boleto", rotulo: "🧾 Boleto falso", campo: "Números do boleto" },
  { tipo: "link", rotulo: "🔗 Link ou site falso", campo: "Endereço do link" },
  {
    tipo: "pedido",
    rotulo: "🤝 Pedido de dinheiro ou documentos",
    campo: "Nome da empresa ou de quem procurou você",
  },
];

function DenunciarRecebido({ enviar }: { enviar: (d: NovaDenuncia) => void }) {
  const [aberto, setAberto] = useState(false);
  const [tipo, setTipo] = useState<ItemHistorico["tipo"] | null>(null);
  const [valor, setValor] = useState("");
  const [feito, setFeito] = useState(false);
  async function mandar() {
    if (!tipo) return;
    const v = valor.trim();
    let base = "";
    if (v) {
      if (tipo === "ligacao") base = telefoneE164(v) || v;
      else if (tipo === "link")
        base = dominioNormalizado(dominioDe(v).host || v);
      else if (tipo === "boleto") base = v.replace(/\D/g, "");
      else
        base = v
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .trim();
    }
    const h = base ? await impressaoDigital(base) : "";
    const rotulo =
      TIPOS_DENUNCIA.find((t) => t.tipo === tipo)?.rotulo.replace(
        /^\S+\s/,
        "",
      ) ?? "Golpe";
    enviar({
      tipo,
      resumo: `Golpe recebido: ${rotulo.toLowerCase()}`,
      impressao: h.slice(0, 12) || undefined,
    });
    setFeito(true);
    setValor("");
    setTipo(null);
  }
  if (!aberto) {
    return (
      <button
        onClick={() => {
          setAberto(true);
          setFeito(false);
        }}
        className="mt-4 w-full min-h-16 rounded-2xl bg-[var(--cor-pare)] px-5 text-xl font-bold text-white"
      >
        🚩 Denunciar um golpe que recebi
      </button>
    );
  }
  return (
    <div className="mt-4 rounded-3xl border-2 border-red-600 bg-white p-5">
      {feito ? (
        <>
          <p className="text-xl font-bold text-zinc-900">
            Obrigado pela denúncia! Ela entrou como{" "}
            <span className="text-amber-700">suspeita</span>.
          </p>
          <p className="mt-1 text-lg text-zinc-800">
            Quando a instituição confirmar, ela protege outras pessoas e só
            então você ganha pontos. Ela aparece logo abaixo.
          </p>
          <button
            onClick={() => setAberto(false)}
            className="mt-3 min-h-14 rounded-2xl bg-zinc-900 px-5 text-lg font-bold text-white"
          >
            Fechar
          </button>
        </>
      ) : (
        <>
          <p className="text-xl font-bold text-zinc-900">
            Que tipo de golpe você recebeu?
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {TIPOS_DENUNCIA.map((t) => (
              <button
                key={t.tipo}
                onClick={() => setTipo(t.tipo)}
                aria-pressed={tipo === t.tipo}
                className={`min-h-14 rounded-2xl border px-4 text-left text-lg font-bold ${tipo === t.tipo ? "border-violet-700 bg-violet-700 text-white" : "border-zinc-300 bg-white text-zinc-900"}`}
              >
                {realcar(t.rotulo)}
              </button>
            ))}
          </div>
          {tipo && (
            <label className="mt-4 block">
              <span className="text-lg font-bold text-zinc-900">
                {TIPOS_DENUNCIA.find((t) => t.tipo === tipo)?.campo} (opcional)
              </span>
              <input
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                className="mt-2 w-full min-h-14 rounded-2xl border border-zinc-300 bg-white px-4 text-lg text-zinc-900"
              />
              <span className="mt-1 block text-base text-zinc-700">
                Guardamos só a impressão digital disso, nunca o texto. Não
                escreva seus dados pessoais.
              </span>
            </label>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              onClick={mandar}
              disabled={!tipo}
              className="min-h-14 rounded-2xl bg-[var(--cor-pare)] px-5 text-lg font-bold text-white disabled:opacity-40"
            >
              Enviar denúncia
            </button>
            <button
              onClick={() => setAberto(false)}
              className="min-h-14 rounded-2xl border border-zinc-300 px-5 text-lg font-bold text-zinc-800"
            >
              Cancelar
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const TIPO = {
  boleto: { icone: "🧾", nome: "Boleto" },
  ligacao: { icone: "📞", nome: "Ligação" },
  link: { icone: "🔗", nome: "Link" },
  pedido: { icone: "🤝", nome: "Pedido de dinheiro" },
};
const SIGNIFICADO = {
  pare: "PARE: encontrei sinais fortes de golpe. Não pague nem responda, e fale com alguém de confiança.",
  confira:
    "CONFIRA: algo não bate. Confira por um canal oficial antes de pagar ou responder.",
  sem_sinais:
    "SEM SINAIS: não achei sinais de golpe, mas isso não garante que é seguro. Confira o nome de quem recebe no app do banco.",
};
const SELO = {
  pare: {
    texto: "✋ Pare",
    classe: "bg-[var(--cor-pare)] text-white",
    barra: "bg-[var(--cor-pare)]",
  },
  confira: {
    texto: "🔎 Confira",
    classe: "bg-amber-100 text-amber-900 border border-amber-400",
    barra: "bg-amber-400",
  },
  sem_sinais: {
    texto: "✓ Sem sinais",
    classe: "bg-emerald-50 text-emerald-800 border border-emerald-600",
    barra: "bg-emerald-600",
  },
};
type Secao = "tudo" | "bloqueados" | "denuncias" | "confianca";

function quando(iso: string) {
  const d = new Date(iso),
    hoje = new Date();
  const dias = Math.floor(
    (new Date(hoje.toDateString()).getTime() -
      new Date(d.toDateString()).getTime()) /
      86400000,
  );
  const hora = d.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return dias === 0
    ? `Hoje, ${hora}`
    : dias === 1
      ? `Ontem, ${hora}`
      : `${d.toLocaleDateString("pt-BR")}, ${hora}`;
}

function Cartao({ i, acao }: { i: ItemHistorico; acao?: React.ReactNode }) {
  const s = SELO[i.veredito];
  return (
    <li className="relative group anima-entrar flex rounded-2xl border border-zinc-200 bg-white">
      <Dica texto={SIGNIFICADO[i.veredito]} />
      <span
        aria-hidden="true"
        className={`w-2 shrink-0 rounded-l-2xl ${s.barra}`}
      />
      <div className="flex flex-1 flex-wrap items-center justify-between gap-3 p-4 pr-12">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-0.5 text-base font-bold ${s.classe}`}
            >
              {s.texto}
            </span>
            <span className="text-base text-zinc-600">
              {TIPO[i.tipo].icone} {TIPO[i.tipo].nome}
            </span>
          </div>
          <p className="mt-1 text-lg font-bold text-zinc-900">{i.resumo}</p>
          <p className="text-base text-zinc-600">{quando(i.criadoEm)}</p>
        </div>
        {acao}
      </div>
    </li>
  );
}

export function AbaHistorico({
  itens,
  denunciar,
  denunciarRecebido,
  confirmar,
  limpar,
  carregarExemplos,
  irConferir,
}: {
  itens: ItemHistorico[];
  denunciar: (id: string) => void;
  denunciarRecebido: (d: NovaDenuncia) => void;
  confirmar: (id: string) => void;
  limpar: () => void;
  carregarExemplos: () => void;
  irConferir: () => void;
}) {
  const [secao, setSecao] = useState<Secao>("tudo");
  const [confiaveis, setConfiaveis] = useState<BoletoConfianca[]>([]);
  useEffect(() => {
    setConfiaveis(listarConfianca());
  }, []);
  const bloqueados = itens.filter((i) => i.veredito === "pare");
  const denuncias = itens.filter((i) => i.denuncia !== "nenhuma");
  const confirmadas = itens.filter((i) => i.denuncia === "confirmada").length;
  const TODAS_SECOES: { id: Secao; rotulo: string; n: number; dica: string }[] =
    [
      {
        id: "tudo",
        rotulo: "Tudo que conferi",
        n: itens.length,
        dica: "Todas as conferências que você guardou: boletos, ligações, links e pedidos, da mais nova para a mais antiga.",
      },
      {
        id: "bloqueados",
        rotulo: "✋ Golpes parados",
        n: bloqueados.length,
        dica: DENUNCIAS_ATIVAS
          ? "Só as conferências que deram PARE: golpes que você não pagou nem respondeu. Daqui você pode denunciar."
          : "Só as conferências que deram PARE: golpes que você não pagou nem respondeu.",
      },
      {
        id: "denuncias",
        rotulo: "🚩 Denúncias",
        n: denuncias.length,
        dica: "Golpes que você denunciou. Primeiro ficam como suspeita; quando a instituição confirma, protegem outras pessoas e você ganha pontos.",
      },
      {
        id: "confianca",
        rotulo: "⭐ Boletos de confiança",
        n: confiaveis.length,
        dica: "Boletos que você já pagou e deram certo. Nos próximos da mesma empresa, eu comparo e mostro o que mudou.",
      },
    ];
  const SECOES = TODAS_SECOES.filter(
    (s) => DENUNCIAS_ATIVAS || s.id !== "denuncias",
  );
  const botaoDenunciar = (i: ItemHistorico) =>
    !DENUNCIAS_ATIVAS ? undefined : i.denuncia === "nenhuma" &&
      i.veredito !== "sem_sinais" ? (
      <button
        onClick={() => denunciar(i.id)}
        className="min-h-12 rounded-2xl border-2 border-[var(--cor-pare)] px-4 text-lg font-bold text-[var(--cor-pare)]"
      >
        🚩 Denunciar
      </button>
    ) : i.denuncia === "suspeita" ? (
      <span className="text-base font-semibold text-amber-800">
        Denúncia enviada
      </span>
    ) : i.denuncia === "confirmada" ? (
      <span className="text-base font-semibold text-emerald-700">
        Denúncia confirmada
      </span>
    ) : undefined;

  return (
    <div className="anima-entrar">
      <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900">
        Minhas conferências
      </h2>
      <p className="mt-1 text-lg text-zinc-700">Tudo fica só neste aparelho.</p>

      <div
        role="tablist"
        aria-label="Seções"
        className={`mt-4 grid grid-cols-2 gap-2 ${SECOES.length === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}
      >
        {SECOES.map((s, k) => (
          <div
            key={s.id}
            className={`relative group ${SECOES.length % 2 === 1 && k === SECOES.length - 1 ? "col-span-2 sm:col-span-1" : ""}`}
          >
            <button
              role="tab"
              aria-selected={secao === s.id}
              onClick={() => setSecao(s.id)}
              className={`h-full w-full min-h-14 rounded-2xl border py-2 pl-3 pr-11 text-left text-base sm:text-lg font-bold leading-tight ${secao === s.id ? "border-violet-700 bg-violet-700 text-white" : "border-zinc-300 bg-white text-zinc-800"}`}
            >
              {s.rotulo}{" "}
              <span
                className={`ml-1 inline-block rounded-full px-2 text-base ${secao === s.id ? "bg-white/20" : "bg-zinc-100"}`}
              >
                {s.n}
              </span>
            </button>
            <Dica
              texto={s.dica}
              claro={secao === s.id}
              lado={k % 2 === 0 ? "esquerda" : "direita"}
            />
          </div>
        ))}
      </div>

      <section role="tabpanel" className="mt-3">
        {secao === "tudo" &&
          (itens.length === 0 ? (
            <Vazio
              texto="Você ainda não guardou nenhuma conferência."
              irConferir={irConferir}
              carregarExemplos={carregarExemplos}
            />
          ) : (
            <ul className="space-y-3">
              {itens.map((i) => (
                <Cartao key={i.id} i={i} />
              ))}
            </ul>
          ))}

        {secao === "bloqueados" && (
          <>
            <p className="mb-3 text-lg text-zinc-800">
              Aqui ficam os golpes que o {NOME_APP} mandou <b>parar</b>.
              {DENUNCIAS_ATIVAS
                ? " Se ainda não denunciou, denuncie: isso protege outras pessoas."
                : " Você não pagou nem respondeu."}
            </p>
            {bloqueados.length === 0 ? (
              <Vazio
                texto="Nenhum golpe parado ainda."
                irConferir={irConferir}
                carregarExemplos={carregarExemplos}
              />
            ) : (
              <ul className="space-y-3">
                {bloqueados.map((i) => (
                  <Cartao key={i.id} i={i} acao={botaoDenunciar(i)} />
                ))}
              </ul>
            )}
          </>
        )}

        {DENUNCIAS_ATIVAS && secao === "denuncias" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="relative group rounded-2xl border border-zinc-200 bg-white p-4 pr-12">
                <Dica
                  lado="esquerda"
                  texto="Quantos golpes você já denunciou, contando os que ainda esperam a confirmação da instituição."
                />
                <p className="text-base text-zinc-700">Denúncias feitas</p>
                <p className="text-4xl font-bold text-zinc-900">
                  {denuncias.length}
                </p>
              </div>
              <div className="relative group rounded-2xl bg-violet-700 p-4 pr-12 text-white">
                <Dica
                  claro
                  texto="Você ganha 10 pontos por denúncia confirmada pela instituição. Os pontos viram cashback, pagos pelas instituições parceiras. Na demo, são fictícios."
                />
                <p className="text-base opacity-90">Seus pontos (fictícios)</p>
                <p className="text-4xl font-bold">
                  {confirmadas * PONTOS_POR_DENUNCIA}
                </p>
              </div>
            </div>
            <p className="rounded-2xl border border-amber-400 bg-amber-50 p-3 text-lg font-semibold text-amber-900">
              💡 Você só ganha pontos se a instituição <b>confirmar</b> a
              denúncia. Denunciar à toa não dá pontos.
            </p>
            <DenunciarRecebido enviar={denunciarRecebido} />
            {denuncias.length > 0 && (
              <ul className="space-y-3">
                {denuncias.map((i) => (
                  <Cartao
                    key={i.id}
                    i={i}
                    acao={
                      i.denuncia === "suspeita" ? (
                        <div className="flex flex-col items-start gap-2">
                          <span className="rounded-full bg-amber-100 px-3 py-0.5 text-base font-bold text-amber-900">
                            ⏳ Aguardando a instituição
                          </span>
                          <button
                            onClick={() => confirmar(i.id)}
                            className="text-base font-bold text-violet-800 underline"
                          >
                            Simular confirmação
                          </button>
                        </div>
                      ) : (
                        <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-base font-bold text-emerald-800 border border-emerald-600">
                          ✓ Confirmada · +{PONTOS_POR_DENUNCIA} pontos
                        </span>
                      )
                    }
                  />
                ))}
              </ul>
            )}
            <details className="rounded-2xl border border-zinc-200 bg-white p-4 text-lg text-zinc-800">
              <summary className="min-h-11 font-bold text-violet-800">
                Como funciona o "denuncie e ganhe"
              </summary>
              <ol className="mt-2 list-decimal space-y-1 pl-6">
                <li>
                  Você denuncia. A denúncia entra como <b>suspeita</b>.
                </li>
                <li>
                  A instituição confirma (por exemplo, com a devolução pelo MED
                  ou um boletim de ocorrência).
                </li>
                <li>
                  Confirmada, ela protege outras pessoas e você ganha{" "}
                  {PONTOS_POR_DENUNCIA} pontos. Limite de{" "}
                  {LIMITE_RECOMPENSAS_MES} por mês.
                </li>
                <li>
                  Quem denuncia primeiro o mesmo golpe ganha os pontos
                  completos. Quem denuncia coisa que não é golpe muitas vezes
                  perde o direito aos pontos.
                </li>
              </ol>
            </details>
          </div>
        )}

        {secao === "confianca" && (
          <div className="space-y-3">
            <p className="text-lg text-zinc-800">
              Boletos que você já pagou e deram certo. Nos próximos boletos
              dessas empresas, eu comparo e mostro o que mudou.
            </p>
            <ul className="space-y-3">
              {confiaveis.map((c) => (
                <li
                  key={c.id}
                  className="relative group rounded-2xl border border-zinc-200 bg-white p-4 pr-12"
                >
                  <Dica texto="Este é o boleto de referência dessa empresa. Quando chegar outro boleto dela, eu comparo banco, valor, quem recebe, CNPJ e site." />
                  <p className="text-lg font-bold text-zinc-900">
                    ⭐ {c.empresa}
                    {c.ficticio ? (
                      <span className="ml-2 text-base font-normal text-zinc-600">
                        (exemplo)
                      </span>
                    ) : null}
                  </p>
                  <p className="text-base text-zinc-700">
                    {c.bancoNome} ·{" "}
                    {c.valor.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                    {c.cnpj ? ` · CNPJ ${formatarCnpj(c.cnpj)}` : ""}
                    {c.site ? ` · ${c.site}` : ""}
                  </p>
                  <p className="text-base text-zinc-600">
                    Salvo em {c.salvoEm}
                  </p>
                </li>
              ))}
            </ul>
            <p className="text-base text-zinc-700">
              Para salvar um novo, confira um boleto e toque em &quot;Salvar
              como de confiança&quot;.
            </p>
          </div>
        )}
      </section>

      <details className="mt-8 rounded-2xl border border-zinc-200 bg-white p-4 text-base text-zinc-700">
        <summary className="min-h-11 font-bold text-zinc-800">
          🔒 Privacidade e apagar dados
        </summary>
        <p className="mt-2">
          O histórico fica só neste aparelho. Números, links e boletos são
          guardados como impressão digital (HMAC), nunca em texto. Impressão
          digital é dado pseudonimizado, não anônimo.
        </p>
        {itens.length > 0 && (
          <button
            onClick={limpar}
            className="mt-3 min-h-12 rounded-2xl border border-zinc-300 px-5 text-lg text-zinc-800"
          >
            Apagar meu histórico deste aparelho
          </button>
        )}
      </details>
    </div>
  );
}

function Vazio({
  texto,
  irConferir,
  carregarExemplos,
}: {
  texto: string;
  irConferir: () => void;
  carregarExemplos: () => void;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-center">
      <p className="text-lg text-zinc-800">{texto}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button
          onClick={irConferir}
          className="min-h-14 rounded-2xl bg-violet-700 px-5 text-lg font-bold text-white"
        >
          Conferir algo agora
        </button>
        <button
          onClick={carregarExemplos}
          className="min-h-14 rounded-2xl border border-zinc-300 px-5 text-lg font-bold text-zinc-800"
        >
          Ver com exemplos fictícios
        </button>
      </div>
    </div>
  );
}
