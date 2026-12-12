"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  decodificarLinha,
  formatarLinha,
  soDigitos,
  BANCOS,
} from "@/lib/boleto";
import { avaliarBoleto, type SinaisBoleto } from "@/lib/avaliar-boleto";
import {
  avaliarLigacao,
  PERGUNTAS_LIGACAO,
  PERGUNTA_SELO,
} from "@/lib/avaliar-ligacao";
import { avaliarLink, dominioDe } from "@/lib/avaliar-link";
import { gerarExemplos, type ExemploBoleto } from "@/lib/exemplos";
import {
  listarConfianca,
  salvarConfianca,
  formatarCnpj,
  soDigitosCnpj,
  type BoletoConfianca,
  type DadosLidos,
} from "@/lib/boletos-confianca";
import { impressaoDigital, telefoneE164, dominioNormalizado } from "@/lib/hash";
import {
  TELEFONES_DENUNCIADOS,
  DOMINIOS_DENUNCIADOS,
  DENUNCIAS_POR_HASH,
} from "@/lib/base-ficticia";
import type { Perfil } from "@/lib/perfis";
import { VERSAO_REGRAS, type Avaliacao } from "@/lib/tipos";
import type { ItemHistorico } from "@/lib/historico";
import { BotaoGrande, SeloFicticio, PerguntaPorVez, type Resposta } from "./ui";
import { pedirAjuda } from "@/lib/voz";
import { entenderFala } from "@/lib/entender-fala";
import {
  avaliarPedido,
  PERGUNTAS_PEDIDO,
  EMPRESAS_EXEMPLO,
  normalizarEmpresa,
  VALOR_ALTO,
} from "@/lib/avaliar-pedido";
import { CartaoVeredito } from "./CartaoVeredito";

type Assunto = "boleto" | "ligacao" | "link" | "pedido";
type Modo = "inicio" | "foto" | "falar" | "escolher";
type Registrar = (
  i: Omit<ItemHistorico, "id" | "criadoEm" | "denuncia" | "versaoRegras">,
) => void;
/** O que a foto/print ou a fala "entendeu" (na demo, escolhido pela pessoa) e com que exemplo o formulário abre. */
interface Entrada {
  assunto: Assunto;
  entendi: string;
  boleto?: string;
  link?: string;
  numero?: string;
  pedido?: string;
}

const PERGUNTAS_BOLETO: { id: keyof SinaisBoleto; texto: string }[] = [
  {
    id: "chegouPorWhatsappDesconhecido",
    texto: "Chegou por um número que você não conhece?",
  },
  { id: "pediramPressa", texto: "Pediram para pagar com pressa?" },
  {
    id: "pediramTrocarDados",
    texto: "Disseram que o banco ou o boleto mudou?",
  },
  { id: "descontoMuitoGrande", texto: "O desconto parece bom demais?" },
  { id: "temQrCode", texto: "O boleto tem QR Code para pagar?" },
];
const SINAIS_VAZIOS: SinaisBoleto = {
  chegouPorWhatsappDesconhecido: false,
  pediramPressa: false,
  descontoMuitoGrande: false,
  pediramTrocarDados: false,
  temQrCode: false,
};
const brl = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const FRASES: (Entrada & { frase: string })[] = [
  {
    frase: "Recebi um boleto da escola dizendo que o banco mudou",
    assunto: "boleto",
    boleto: "escola",
    entendi: "um boleto da escola dizendo que o banco mudou",
  },
  {
    frase: "Me ligaram dizendo que são do banco",
    assunto: "ligacao",
    numero: "(11) 90000-0001",
    entendi: "uma ligação de alguém dizendo ser do banco",
  },
  {
    frase: "Mandaram um link de prêmio",
    assunto: "link",
    link: "bit.ly/premio-nubank",
    entendi: "um link de prêmio",
  },
  {
    frase: "Disseram que são do INSS e que tenho dinheiro para receber",
    assunto: "pedido",
    pedido: "inss",
    entendi: "alguém dizendo ser do INSS, com dinheiro para você receber",
  },
  {
    frase: "Fiz uma videochamada com o juiz e o advogado e pediram um Pix",
    assunto: "pedido",
    pedido: "videochamada",
    entendi: 'uma videochamada com "juiz" e "advogado" pedindo Pix',
  },
  {
    frase: "Vieram aqui em casa pedir meus documentos depois do enterro",
    assunto: "pedido",
    pedido: "luto",
    entendi: "uma visita pedindo documentos depois de um falecimento",
  },
  {
    frase: "Me ofereceram um investimento que rende muito",
    assunto: "pedido",
    pedido: "investimento",
    entendi: "uma oferta de investimento com rendimento alto",
  },
];

export function AbaPerguntar({
  perfil,
  registrar,
}: {
  perfil: Perfil;
  registrar: Registrar;
}) {
  const [modo, setModo] = useState<Modo>("inicio");
  const [entrada, setEntrada] = useState<Entrada | null>(null); // o que vai ser conferido
  const [proposta, setProposta] = useState<Entrada | null>(null); // "Entendi assim. É isso?"
  const [versao, setVersao] = useState(0);
  const recomecar = () => {
    setModo("inicio");
    setEntrada(null);
    setProposta(null);
  };
  const propor = (e: Entrada) => {
    setProposta(e);
    window.scrollTo(0, 0);
  };
  const confirmar = (e: Entrada) => {
    setEntrada(e);
    setProposta(null);
    setVersao((v) => v + 1);
  };

  if (modo === "inicio") {
    return (
      <div className="anima-entrar mx-auto max-w-xl pt-4 sm:pt-10">
        <h2 className="text-4xl sm:text-5xl font-bold text-zinc-900">
          O que você recebeu?
        </h2>
        <button
          onClick={() => setModo("foto")}
          className="mt-8 w-full min-h-32 rounded-3xl bg-violet-700 px-6 text-center text-white shadow-sm"
        >
          <span className="block text-3xl font-bold">
            📷 Mostrar foto ou print
          </span>
          <span className="mt-1 block text-lg opacity-90">
            Não precisa digitar
          </span>
        </button>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <button
            onClick={() => setModo("falar")}
            className="min-h-20 rounded-3xl border border-zinc-300 bg-white text-2xl font-bold text-violet-800"
          >
            🎤 Falar
          </button>
          <button
            onClick={() => setModo("escolher")}
            className="min-h-20 rounded-3xl border border-zinc-300 bg-white text-2xl font-bold text-violet-800"
          >
            ⌨️ Digitar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={recomecar}
        className="mb-5 min-h-12 px-1 text-lg font-semibold text-violet-800 underline"
      >
        ← Voltar ao início
      </button>
      {proposta && !entrada && (
        <div className="anima-entrar mb-6 rounded-3xl border-2 border-violet-700 bg-white p-5">
          <p className="text-2xl font-bold text-zinc-900">
            Entendi assim: {proposta.entendi}.
          </p>
          <p className="mt-1 text-xl text-zinc-800">É isso?</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => confirmar(proposta)}
              className="min-h-14 rounded-2xl bg-violet-700 text-xl font-bold text-white"
            >
              Sim, é isso
            </button>
            <button
              onClick={() => setProposta(null)}
              className="min-h-14 rounded-2xl border border-zinc-300 bg-white text-xl font-bold text-zinc-800"
            >
              Não, escolher outro
            </button>
          </div>
        </div>
      )}
      {!entrada && !proposta && modo === "foto" && (
        <EntradaFoto
          escolher={(assunto) => confirmar({ assunto, entendi: "" })}
        />
      )}
      {!entrada && !proposta && modo === "falar" && (
        <EntradaFala propor={propor} escolher={confirmar} />
      )}
      {!entrada && modo === "escolher" && (
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900">
            O que você quer conferir?
          </h2>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <BotaoGrande
              onClick={() => confirmar({ assunto: "boleto", entendi: "" })}
            >
              🧾&nbsp; Um boleto
            </BotaoGrande>
            <BotaoGrande
              onClick={() => confirmar({ assunto: "ligacao", entendi: "" })}
            >
              📞&nbsp; Uma ligação
            </BotaoGrande>
            <BotaoGrande
              onClick={() => confirmar({ assunto: "link", entendi: "" })}
            >
              🔗&nbsp; Um link
            </BotaoGrande>
            <BotaoGrande
              onClick={() => confirmar({ assunto: "pedido", entendi: "" })}
            >
              🤝&nbsp; Pedido de dinheiro ou documentos
            </BotaoGrande>
          </div>
        </div>
      )}
      {entrada && (
        <div key={versao}>
          {entrada.assunto === "boleto" && (
            <VerificarBoleto
              perfil={perfil}
              registrar={registrar}
              exemploInicial={entrada.boleto}
            />
          )}
          {entrada.assunto === "ligacao" && (
            <VerificarLigacao
              perfil={perfil}
              registrar={registrar}
              numeroInicial={entrada.numero}
            />
          )}
          {entrada.assunto === "link" && (
            <VerificarLink registrar={registrar} linkInicial={entrada.link} />
          )}
          {entrada.assunto === "pedido" && (
            <VerificarPedido
              perfil={perfil}
              registrar={registrar}
              exemploInicial={entrada.pedido}
            />
          )}
        </div>
      )}
    </div>
  );
}

const ASSUNTOS: { assunto: Entrada["assunto"]; rotulo: string }[] = [
  { assunto: "boleto", rotulo: "🧾 Boleto" },
  { assunto: "ligacao", rotulo: "📞 Ligação" },
  { assunto: "link", rotulo: "🔗 Link" },
  { assunto: "pedido", rotulo: "🤝 Pedido de dinheiro" },
];

function EntradaFoto({
  escolher,
}: {
  escolher: (a: Entrada["assunto"]) => void;
}) {
  const [arquivo, setArquivo] = useState<{ url?: string; nome: string } | null>(
    null,
  );
  useEffect(
    () => () => {
      if (arquivo?.url) URL.revokeObjectURL(arquivo.url);
    },
    [arquivo],
  );
  return (
    <div className="anima-entrar space-y-5">
      <label className="flex min-h-64 cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-4 border-dashed border-violet-500 bg-violet-50 px-4 text-center">
        <span className="text-6xl" aria-hidden>
          📷
        </span>
        <span className="text-2xl font-bold text-violet-900">
          Anexe aqui a foto ou o print do celular
        </span>
        <span className="text-base text-zinc-600">
          JPG, PNG, HEIC, WEBP ou PDF
        </span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/heic,image/heif,image/webp,application/pdf"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const imagem = /^image\/(jpeg|png|webp)$/.test(f.type);
            setArquivo({
              url: imagem ? URL.createObjectURL(f) : undefined,
              nome: f.name,
            });
          }}
        />
      </label>
      {arquivo && (
        <div className="anima-entrar space-y-4">
          {arquivo.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={arquivo.url}
              alt="Arquivo que você anexou"
              className="mx-auto max-h-64 rounded-2xl border-2 border-zinc-200"
            />
          ) : (
            <p className="rounded-2xl border-2 border-zinc-200 bg-white p-4 text-lg font-semibold text-zinc-900">
              📄 {arquivo.nome}
            </p>
          )}
          <p className="rounded-2xl bg-amber-100 p-4 text-lg text-zinc-900">
            <b>Leitura simulada nesta demonstração.</b> O arquivo não sai do seu
            aparelho.
          </p>
          <p className="text-2xl font-bold text-zinc-900">Do que se trata?</p>
          <div className="grid grid-cols-2 gap-3">
            {ASSUNTOS.map((x) => (
              <BotaoGrande key={x.assunto} onClick={() => escolher(x.assunto)}>
                {x.rotulo}
              </BotaoGrande>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function BotaoDitar({ aoDitar }: { aoDitar: (digitos: string) => void }) {
  const [ouvindo, setOuvindo] = useState(false);
  const [suportado, setSuportado] = useState(false);
  const rec = useRef<Reconhecedor | null>(null);
  useEffect(() => {
    setSuportado(!!criarReconhecedor());
    return () => rec.current?.stop();
  }, []);
  if (!suportado) return null;
  function ditar() {
    if (ouvindo) {
      rec.current?.stop();
      return;
    }
    const r = criarReconhecedor();
    if (!r) return;
    r.lang = "pt-BR";
    r.interimResults = false;
    r.continuous = false;
    r.onresult = (ev) => {
      const t = Array.from(ev.results)
        .map((x) => x[0].transcript)
        .join(" ");
      const d = t.replace(/\D/g, "");
      if (d) aoDitar(d);
    };
    r.onerror = () => setOuvindo(false);
    r.onend = () => setOuvindo(false);
    rec.current = r;
    setOuvindo(true);
    r.start();
  }
  return (
    <button
      type="button"
      onClick={ditar}
      aria-pressed={ouvindo}
      aria-label={ouvindo ? "Parar de ouvir" : "Falar os números"}
      className={`flex min-h-14 min-w-14 shrink-0 items-center justify-center rounded-2xl text-2xl text-white ${ouvindo ? "animate-pulse bg-[var(--cor-pare)]" : "bg-violet-700"}`}
    >
      🎤
    </button>
  );
}

type Reconhecedor = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult:
    | ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
    | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

function criarReconhecedor(): Reconhecedor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => Reconhecedor;
    webkitSpeechRecognition?: new () => Reconhecedor;
  };
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return C ? new C() : null;
}

function EntradaFala({
  propor,
  escolher,
}: {
  propor: (e: Entrada) => void;
  escolher: (e: Entrada) => void;
}) {
  const [suportado, setSuportado] = useState(false);
  const [ouvindo, setOuvindo] = useState(false);
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");
  const [naoEntendi, setNaoEntendi] = useState(false);
  const rec = useRef<Reconhecedor | null>(null);
  const final = useRef("");

  useEffect(() => {
    setSuportado(!!criarReconhecedor());
    return () => rec.current?.stop();
  }, []);

  function concluir() {
    setOuvindo(false);
    const falado = final.current.trim();
    if (!falado) return;
    const e = entenderFala(falado);
    if (e) propor({ ...e, entendi: `${e.entendi} ("${falado}")` });
    else setNaoEntendi(true);
  }

  function falar() {
    if (ouvindo) {
      rec.current?.stop();
      return;
    }
    const r = criarReconhecedor();
    if (!r) return;
    r.lang = "pt-BR";
    r.interimResults = true;
    r.continuous = false;
    final.current = "";
    setTexto("");
    setErro("");
    setNaoEntendi(false);
    r.onresult = (ev) => {
      const t = Array.from(ev.results)
        .map((x) => x[0].transcript)
        .join(" ");
      final.current = t;
      setTexto(t);
    };
    r.onerror = (ev) => {
      setOuvindo(false);
      setErro(
        ev.error === "not-allowed"
          ? "O microfone não foi liberado. Toque no cadeado ao lado do endereço e permita o microfone."
          : "Não consegui ouvir. Tente de novo.",
      );
    };
    r.onend = concluir;
    rec.current = r;
    setOuvindo(true);
    r.start();
  }

  return (
    <div className="anima-entrar space-y-5">
      <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900">
        🎤 Conte o que aconteceu
      </h2>
      {suportado ? (
        <div className="flex flex-col items-center gap-4 rounded-3xl bg-violet-50 p-6">
          <button
            onClick={falar}
            aria-pressed={ouvindo}
            className={`flex h-28 w-28 items-center justify-center rounded-full text-5xl text-white shadow-lg ${ouvindo ? "animate-pulse bg-[var(--cor-pare)]" : "bg-violet-700"}`}
          >
            🎤
          </button>
          <p className="text-xl font-bold text-violet-900">
            {ouvindo ? "Estou ouvindo... toque para parar" : "Toque e fale"}
          </p>
          {texto && (
            <p
              className="w-full rounded-2xl bg-white p-4 text-xl text-zinc-900"
              aria-live="polite"
            >
              &ldquo;{texto}&rdquo;
            </p>
          )}
          {erro && (
            <p
              className="w-full rounded-2xl bg-amber-100 p-4 text-lg text-zinc-900"
              role="alert"
            >
              {erro}
            </p>
          )}
          <p className="text-center text-base text-zinc-600">
            🔒 Para virar texto, o navegador envia sua voz ao serviço dele (no
            Chrome, o Google). O app não grava nem guarda o áudio. Não fale
            senhas nem números de documento.
          </p>
        </div>
      ) : (
        <p className="rounded-2xl bg-amber-100 p-4 text-lg text-zinc-900">
          Este navegador não tem microfone para texto. Use o Chrome ou o Edge,
          ou toque numa frase abaixo.
        </p>
      )}
      {naoEntendi && (
        <div className="anima-entrar rounded-3xl bg-white border border-zinc-200 p-5">
          <p className="text-2xl font-bold text-zinc-900">É sobre o quê?</p>
          <div className="mt-4 grid gap-3">
            <BotaoGrande
              onClick={() =>
                escolher({
                  assunto: "pedido",
                  entendi: "um pedido de dinheiro",
                })
              }
            >
              🤝 Pedido de dinheiro
            </BotaoGrande>
            <BotaoGrande
              onClick={() =>
                escolher({ assunto: "boleto", entendi: "um boleto ou conta" })
              }
            >
              🧾 Boleto ou conta
            </BotaoGrande>
            <BotaoGrande
              onClick={() =>
                escolher({ assunto: "link", entendi: "um link ou mensagem" })
              }
            >
              🔗 Link ou mensagem
            </BotaoGrande>
          </div>
        </div>
      )}
      <button
        onClick={pedirAjuda}
        className="min-h-14 w-full rounded-2xl bg-[var(--cor-pare)] px-5 text-left text-lg font-bold text-white"
      >
        &ldquo;Não estou conseguindo&rdquo;
      </button>
      <ExemplosParaTestar>
        {FRASES.map((f) => (
          <BotaoGrande key={f.frase} onClick={() => propor(f)}>
            &ldquo;{f.frase}&rdquo;
          </BotaoGrande>
        ))}
      </ExemplosParaTestar>
    </div>
  );
}

function VerificarBoleto({
  perfil,
  registrar,
  exemploInicial,
}: {
  perfil: Perfil;
  registrar: Registrar;
  exemploInicial?: string;
}) {
  const [exemplos, setExemplos] = useState<ExemploBoleto[]>([]);
  // As datas dos exemplos dependem do dia de hoje, então são geradas só no navegador.
  useEffect(() => {
    const lista = gerarExemplos().filter((e) => e.perfis.includes(perfil.id));
    setExemplos(lista);
    const ini = lista.find((e) => e.id === exemploInicial);
    if (ini) usarExemplo(ini);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perfil.id, exemploInicial]);
  const [linha, setLinha] = useState("");
  const [exemplo, setExemplo] = useState<ExemploBoleto | null>(null);
  const [valor, setValor] = useState("");
  const [valorAtual, setValorAtual] = useState<string | null>(null);
  const [tipo, setTipo] = useState("");
  const [banco, setBanco] = useState("");
  const [sinais, setSinais] = useState<SinaisBoleto>(SINAIS_VAZIOS);
  const [res, setRes] = useState<Avaliacao | null>(null);
  const [salvo, setSalvo] = useState(false);
  const [confiaveis, setConfiaveis] = useState<BoletoConfianca[]>([]);
  useEffect(() => {
    setConfiaveis(listarConfianca());
  }, []);
  const [confId, setConfId] = useState("");
  const [lido, setLido] = useState<DadosLidos>({});
  const [nomeEmpresa, setNomeEmpresa] = useState("");
  const [guardadoConf, setGuardadoConf] = useState(false);
  const decod = useMemo(
    () => (soDigitos(linha).length >= 47 ? decodificarLinha(linha) : null),
    [linha],
  );

  function usarExemplo(e: ExemploBoleto) {
    setExemplo(e);
    setLinha(formatarLinha(e.linha));
    setValorAtual(null);
    setValor(
      e.esperado.valor ? String(e.esperado.valor).replace(".", ",") : "",
    );
    setBanco(e.esperado.bancoCodigo || "");
    setSinais(e.sinais);
    setRes(null);
    setSalvo(false);
    setConfId(e.confianca ?? "");
    setLido(e.lido ?? {});
    setGuardadoConf(false);
  }
  const refConf = confiaveis.find((c) => c.id === confId);
  function guardarComoConfianca() {
    const r = decodificarLinha(linha);
    if (!r.valido || !r.bancoCodigo || !nomeEmpresa.trim()) return;
    const hoje = new Date().toLocaleDateString("pt-BR");
    const novo: BoletoConfianca = {
      id: "u-" + Date.now(),
      empresa: nomeEmpresa.trim(),
      bancoCodigo: r.bancoCodigo,
      bancoNome: r.bancoNome ?? r.bancoCodigo,
      valor: (r.valorCentavos ?? 0) / 100,
      beneficiario: lido.beneficiario || undefined,
      cnpj: soDigitosCnpj(lido.cnpj) || undefined,
      site:
        lido.site
          ?.toLowerCase()
          .replace(/^https?:\/\//, "")
          .replace(/^www\./, "")
          .split("/")[0] || undefined,
      salvoEm: hoje,
    };
    salvarConfianca(novo);
    setConfiaveis(listarConfianca());
    setGuardadoConf(true);
  }
  async function conferir() {
    const lidaDoBoleto = decodificarLinha(linha);
    const atual = valorAtual
      ? Number(valorAtual.replace(/\./g, "").replace(",", "."))
      : 0;
    const r =
      atual > 0
        ? { ...lidaDoBoleto, valorCentavos: Math.round(atual * 100) }
        : lidaDoBoleto;
    const v = Number(valor.replace(/\./g, "").replace(",", "."));
    setRes(
      avaliarBoleto(
        r,
        { valor: v > 0 ? v : undefined, bancoCodigo: banco || undefined },
        sinais,
        perfil,
        new Date(),
        refConf ? { ref: refConf, lido } : undefined,
      ),
    );
    setSalvo(false);
  }
  async function salvar() {
    if (!res) return;
    const h = await impressaoDigital(soDigitos(linha));
    registrar({
      tipo: "boleto",
      veredito: res.veredito,
      resumo: exemplo ? exemplo.titulo : tipo.trim() || "Boleto colado",
      impressao: h.slice(0, 12),
    });
    setSalvo(true);
  }
  const sinal = (k: keyof SinaisBoleto, v: boolean) =>
    setSinais((s) => ({ ...s, [k]: v }));

  return (
    <div className="anima-entrar space-y-5">
      <SeloFicticio />
      <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900">
        🧾 Conferir um boleto
      </h2>
      <label className="block">
        <span className="text-lg font-bold text-zinc-900">
          Qual é o tipo do boleto?
        </span>
        <input
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
          className="mt-2 w-full min-h-14 rounded-2xl border border-zinc-300 bg-white px-4 text-lg text-zinc-900 placeholder:text-zinc-400"
          placeholder="Ex.: conta de internet, mensalidade da escola, boleto atualizado"
        />
      </label>
      {exemplo && (
        <blockquote className="rounded-2xl bg-white border-l-4 border-violet-700 p-4 text-lg text-zinc-800">
          <b>A situação:</b> {exemplo.mensagem}
        </blockquote>
      )}
      <div className="rounded-2xl bg-white border border-zinc-200 p-4">
        <div className="space-y-4">
          <label className="block">
            <span className="text-lg font-bold text-zinc-900">
              Cole ou fale os números do boleto
            </span>
            <span className="mt-2 flex items-start gap-2">
              <textarea
                value={linha}
                onChange={(e) => {
                  setLinha(e.target.value);
                  setExemplo(null);
                  setRes(null);
                }}
                rows={2}
                inputMode="numeric"
                className="w-full rounded-2xl border border-zinc-300 bg-white p-4 text-lg tracking-wide text-zinc-900 focus:border-violet-600 focus:outline-none"
                placeholder="00190.00009 01234.567004 ..."
              />
              <BotaoDitar
                aoDitar={(d) => {
                  setLinha((l) => soDigitos(l) + d);
                  setExemplo(null);
                  setRes(null);
                }}
              />
            </span>
          </label>
          {decod && decod.valido && (
            <div className="rounded-2xl bg-white border-2 border-zinc-200 p-4 text-lg text-zinc-800">
              <b>O que está escrito no boleto:</b>{" "}
              {decod.tipo === "bancario"
                ? `banco ${decod.bancoCodigo} (${decod.bancoNome})`
                : `conta de ${decod.segmento}`}
              {decod.valorCentavos
                ? `, valor ${brl(decod.valorCentavos / 100)}`
                : ""}
              {decod.vencimento
                ? `, vencimento ${decod.vencimento.toLocaleDateString("pt-BR", { timeZone: "UTC" })}`
                : ""}
              .
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-lg font-bold text-zinc-900">
                Valor da fatura atual (R$)
              </span>
              <input
                value={
                  valorAtual ??
                  (decod?.valorCentavos
                    ? (decod.valorCentavos / 100).toLocaleString("pt-BR", {
                        minimumFractionDigits: 2,
                      })
                    : "")
                }
                onChange={(e) => {
                  setValorAtual(e.target.value);
                  setRes(null);
                }}
                inputMode="decimal"
                className="mt-2 w-full min-h-14 rounded-2xl border border-zinc-300 bg-white px-4 text-lg text-zinc-900"
                placeholder="129,90"
              />
            </label>
            <label className="block">
              <span className="text-lg font-bold text-zinc-900">
                Valor da fatura anterior (R$)
              </span>
              <input
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                inputMode="decimal"
                className="mt-2 w-full min-h-14 rounded-2xl border border-zinc-300 bg-white px-4 text-lg text-zinc-900"
                placeholder="129,90"
              />
            </label>
            <label className="block">
              <span className="text-lg font-bold text-zinc-900">
                Banco que geralmente é usado
              </span>
              <select
                value={banco}
                onChange={(e) => setBanco(e.target.value)}
                className="mt-2 w-full min-h-14 rounded-2xl border border-zinc-300 bg-white px-4 text-lg text-zinc-900"
              >
                <option value="">Não sei</option>
                {Object.entries(BANCOS).map(([c, n]) => (
                  <option key={c} value={c}>
                    {c} · {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>
      <details className="rounded-2xl bg-white border border-zinc-200 p-4">
        <summary className="min-h-11 text-lg font-bold text-violet-800">
          Comparar com um boleto que já paguei (opcional)
        </summary>
        <div className="mt-3 space-y-3">
          {exemplo?.lido && (
            <p className="rounded-2xl bg-violet-50 p-4 text-base text-zinc-800">
              📷 <b>O que eu li no print</b> (leitura simulada): quem recebe{" "}
              <b>{exemplo.lido.beneficiario}</b>, CNPJ{" "}
              <b>{exemplo.lido.cnpj}</b>, site <b>{exemplo.lido.site}</b>.
            </p>
          )}
          <div className="rounded-2xl bg-white border border-zinc-200 p-4 space-y-3">
            <label className="block">
              <span className="text-lg font-bold text-zinc-900">
                ⭐ Comparar com um boleto de confiança
              </span>
              <span className="block text-base text-zinc-700">
                Um boleto dessa empresa que você já pagou e deu certo. Eu mostro
                o que mudou.
              </span>
              <select
                value={confId}
                onChange={(e) => {
                  setConfId(e.target.value);
                  setRes(null);
                }}
                className="mt-2 w-full min-h-14 rounded-2xl border border-zinc-300 bg-white px-4 text-lg text-zinc-900"
              >
                <option value="">Não comparar</option>
                {confiaveis.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.empresa} (salvo em {c.salvoEm})
                    {c.ficticio ? " · exemplo" : ""}
                  </option>
                ))}
              </select>
            </label>
            {refConf && (
              <p className="text-base text-zinc-700">
                Salvo: {refConf.bancoNome}, {brl(refConf.valor)}
                {refConf.beneficiario ? `, ${refConf.beneficiario}` : ""}
                {refConf.cnpj ? `, CNPJ ${formatarCnpj(refConf.cnpj)}` : ""}
                {refConf.site ? `, ${refConf.site}` : ""}.
              </p>
            )}
            {!exemplo && (
              <details className="text-base">
                <summary className="min-h-11 font-bold text-violet-800">
                  O que o boleto mostra além dos números (opcional)
                </summary>
                <p className="text-zinc-700">
                  Os números do boleto não trazem CNPJ nem nome. Na versão real,
                  eu leio isso da foto.
                </p>
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  <input
                    value={lido.beneficiario ?? ""}
                    onChange={(e) => {
                      setLido({ ...lido, beneficiario: e.target.value });
                      setRes(null);
                    }}
                    placeholder="Quem recebe"
                    className="min-h-12 rounded-xl border border-zinc-300 px-3 text-lg"
                  />
                  <input
                    value={lido.cnpj ?? ""}
                    onChange={(e) => {
                      setLido({ ...lido, cnpj: e.target.value });
                      setRes(null);
                    }}
                    placeholder="CNPJ"
                    inputMode="numeric"
                    className="min-h-12 rounded-xl border border-zinc-300 px-3 text-lg"
                  />
                  <input
                    value={lido.site ?? ""}
                    onChange={(e) => {
                      setLido({ ...lido, site: e.target.value });
                      setRes(null);
                    }}
                    placeholder="Site"
                    className="min-h-12 rounded-xl border border-zinc-300 px-3 text-lg"
                  />
                </div>
              </details>
            )}
          </div>
        </div>
      </details>
      <PerguntaPorVez
        key={`boleto-${exemplo?.id ?? "manual"}`}
        perguntas={PERGUNTAS_BOLETO}
        comecarNoResumo={!!exemplo}
        respostas={sinais as unknown as Record<string, Resposta>}
        onResponder={(id, v) => {
          sinal(id as keyof SinaisBoleto, v === true);
          setRes(null);
        }}
        fim={
          <button
            onClick={conferir}
            disabled={!linha.trim()}
            className="w-full min-h-16 rounded-2xl bg-violet-700 text-xl font-bold text-white disabled:opacity-40"
          >
            Esse boleto é confiável?
          </button>
        }
      />
      {res && <CartaoVeredito a={res} onSalvar={salvar} salvo={salvo} />}
      {res && res.veredito !== "pare" && decod?.valido && !confId && (
        <div className="rounded-2xl bg-white border border-zinc-200 p-4 space-y-3">
          <p className="text-lg font-bold text-zinc-900">
            ⭐ Já pagou este boleto e deu certo?
          </p>
          <p className="text-base text-zinc-700">
            Salve como boleto de confiança. Nos próximos boletos dessa empresa,
            eu comparo banco, valor, quem recebe, CNPJ e site. Fica só no seu
            celular.
          </p>
          {guardadoConf ? (
            <p className="text-lg font-bold text-[var(--cor-sem-sinais)]">
              ✓ Guardado nos seus boletos de confiança.
            </p>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={nomeEmpresa}
                onChange={(e) => setNomeEmpresa(e.target.value)}
                placeholder="Nome da empresa"
                className="min-h-14 flex-1 rounded-2xl border border-zinc-300 px-4 text-lg"
              />
              <button
                onClick={guardarComoConfianca}
                disabled={!nomeEmpresa.trim()}
                className="min-h-14 rounded-2xl bg-violet-700 px-5 text-lg font-bold text-white disabled:opacity-40"
              >
                Salvar como de confiança
              </button>
            </div>
          )}
        </div>
      )}
      <ExemplosParaTestar>
        {exemplos.map((e) => (
          <BotaoGrande
            key={e.id}
            ativo={exemplo?.id === e.id}
            onClick={() => {
              usarExemplo(e);
              window.scrollTo(0, 0);
            }}
          >
            {e.titulo}
          </BotaoGrande>
        ))}
      </ExemplosParaTestar>
    </div>
  );
}

function ExemplosParaTestar({ children }: { children: React.ReactNode }) {
  return (
    <details className="rounded-2xl border border-dashed border-zinc-300 p-4">
      <summary className="min-h-11 text-lg font-bold text-zinc-600">
        Exemplos para testar (opcional)
      </summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">{children}</div>
    </details>
  );
}

const TELEFONES_EXEMPLO = [
  { rotulo: "(11) 90000-0001", numero: "(11) 90000-0001" },
  { rotulo: "0800 000 1234", numero: "0800 000 1234" },
  { rotulo: "(31) 98888-7777", numero: "(31) 98888-7777" },
];

function VerificarLigacao({
  perfil,
  registrar,
  numeroInicial,
}: {
  perfil: Perfil;
  registrar: Registrar;
  numeroInicial?: string;
}) {
  const [numero, setNumero] = useState(numeroInicial ?? "");
  const [resp, setResp] = useState<Record<string, boolean>>({});
  const [selo, setSelo] = useState<boolean | undefined>(undefined);
  const [res, setRes] = useState<Avaliacao | null>(null);
  const [hash, setHash] = useState("");
  const [salvo, setSalvo] = useState(false);
  async function conferir() {
    const n = telefoneE164(numero);
    const h = n ? await impressaoDigital(n) : "";
    setHash(h);
    const denunciado =
      h && TELEFONES_DENUNCIADOS.has(h) ? DENUNCIAS_POR_HASH[h] : 0;
    setRes(avaliarLigacao(resp, selo, denunciado, perfil));
    setSalvo(false);
  }
  return (
    <div className="anima-entrar space-y-5">
      <SeloFicticio />
      <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900">
        📞 Conferir uma ligação
      </h2>
      <div>
        <p className="text-lg font-bold text-zinc-900">
          Qual número ligou?{" "}
          <span className="font-normal text-zinc-600">
            Toque num exemplo fictício ou digite.
          </span>
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {TELEFONES_EXEMPLO.map((t) => (
            <BotaoGrande
              key={t.numero}
              ativo={numero === t.numero}
              onClick={() => {
                setNumero(t.numero);
                setRes(null);
              }}
            >
              {t.rotulo}
            </BotaoGrande>
          ))}
        </div>
        <input
          value={numero}
          onChange={(e) => {
            setNumero(e.target.value);
            setRes(null);
          }}
          inputMode="tel"
          className="mt-3 w-full min-h-14 rounded-2xl border border-zinc-300 bg-white px-4 text-lg text-zinc-900"
          placeholder="Número que apareceu na tela"
        />
      </div>
      <PerguntaPorVez
        key={`ligacao-${numeroInicial ?? "manual"}`}
        perguntas={[...PERGUNTAS_LIGACAO, { id: "selo", texto: PERGUNTA_SELO }]}
        respostas={{ ...resp, selo }}
        onResponder={(id, v) => {
          if (id === "selo") setSelo(v);
          else setResp((r) => ({ ...r, [id]: v === true }));
          setRes(null);
        }}
        fim={
          <>
            <p className="text-base text-zinc-600">
              Sobre o selo: ele mostra que o número é mesmo da empresa. Ainda
              não aparece em todos os celulares e operadoras.
            </p>
            <button
              onClick={conferir}
              className="w-full min-h-16 rounded-2xl bg-violet-700 text-xl font-bold text-white"
            >
              Essa ligação é golpe?
            </button>
          </>
        }
      />
      {res && (
        <CartaoVeredito
          a={res}
          salvo={salvo}
          onSalvar={() => {
            registrar({
              tipo: "ligacao",
              veredito: res.veredito,
              resumo: "Ligação suspeita",
              impressao: hash.slice(0, 12) || undefined,
            });
            setSalvo(true);
          }}
        />
      )}
    </div>
  );
}

const LINKS_EXEMPLO = [
  "https://caixa-desbloqueio.net/pix",
  "https://www.nubamk.com.br/premio",
  "https://www.\u0456tau.com.br/atualizar",
  "bit.ly/premio-nubank",
  "https://www.bb.com.br",
  "https://escolapequenosaber-pagamentos.com/boleto",
];

function VerificarLink({
  registrar,
  linkInicial,
}: {
  registrar: Registrar;
  linkInicial?: string;
}) {
  const [link, setLink] = useState(linkInicial ?? "");
  const [res, setRes] = useState<Avaliacao | null>(null);
  const [hash, setHash] = useState("");
  const [salvo, setSalvo] = useState(false);
  async function conferir() {
    const { host } = dominioDe(link);
    const h = host ? await impressaoDigital(dominioNormalizado(host)) : "";
    setHash(h);
    const salvos = listarConfianca()
      .map((c) => c.site)
      .filter((x): x is string => !!x);
    setRes(
      avaliarLink(
        link,
        h && DOMINIOS_DENUNCIADOS.has(h) ? DENUNCIAS_POR_HASH[h] : 0,
        salvos,
      ),
    );
    setSalvo(false);
  }
  return (
    <div className="anima-entrar space-y-5">
      <SeloFicticio />
      <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900">
        🔗 Conferir um link
      </h2>
      <p className="text-lg font-bold text-zinc-900">
        Toque num exemplo ou cole o link que você recebeu:
      </p>
      <p className="text-base text-zinc-700">
        Eu só leio o endereço. Não abro o link, nem aqui nem em servidor nenhum.
        Comparo letra por letra com os sites oficiais e com os sites dos seus
        boletos de confiança.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {LINKS_EXEMPLO.map((l) => (
          <BotaoGrande
            key={l}
            ativo={link === l}
            onClick={() => {
              setLink(l);
              setRes(null);
            }}
          >
            <span className="break-all">{l}</span>
            <span className="sr-only"> (texto, não é um link clicável)</span>
          </BotaoGrande>
        ))}
      </div>
      <input
        value={link}
        onChange={(e) => {
          setLink(e.target.value);
          setRes(null);
        }}
        className="w-full min-h-14 rounded-2xl border border-zinc-300 bg-white px-4 text-lg text-zinc-900"
        placeholder="Cole o link aqui"
      />
      <button
        onClick={conferir}
        disabled={!link.trim()}
        className="w-full min-h-16 rounded-2xl bg-violet-700 text-xl font-bold text-white disabled:opacity-40"
      >
        Posso abrir esse link?
      </button>
      {res && (
        <CartaoVeredito
          a={res}
          salvo={salvo}
          onSalvar={() => {
            registrar({
              tipo: "link",
              veredito: res.veredito,
              resumo: "Link recebido",
              impressao: hash.slice(0, 12) || undefined,
            });
            setSalvo(true);
          }}
        />
      )}
    </div>
  );
}

const PEDIDOS_EXEMPLO: {
  id: string;
  titulo: string;
  mensagem: string;
  respostas: Record<string, boolean>;
  empresa: string;
  valor?: string;
}[] = [
  {
    id: "videochamada",
    titulo: "Videochamada: audiência falsa com IA",
    mensagem:
      '"Seu advogado" avisou que você ganhou um processo e marcou uma audiência por vídeo. Na tela apareceram juiz, promotor e advogado, com rosto e voz que pareciam reais. Pediram três Pix para "liberar o valor" ainda hoje.',
    respostas: {
      videochamada: true,
      transferencia: true,
      taxa: true,
      segredo: true,
      visita: true,
    },
    empresa: "",
    valor: "108000",
  },
  {
    id: "luto",
    titulo: "Visita depois de um falecimento",
    mensagem:
      'Uma semana depois do enterro, duas pessoas bateram na porta: "Viemos transferir o pecúlio do seu marido para os netos. Precisamos do seu RG, CPF, cartão do banco e de uma assinatura. Tem que ser hoje."',
    respostas: { documentos: true, segredo: true, luto: true, visita: true },
    empresa: "Pecúlio Família Seguros",
  },
  {
    id: "investimento",
    titulo: "Oferta de investimento no WhatsApp",
    mensagem:
      '"Rende 5% ao mês, garantido. Vagas só até hoje. Não comente com o gerente do seu banco, ele vai querer te segurar lá."',
    respostas: { retorno: true, segredo: true, visita: true },
    empresa: "Rende Fácil Investimentos",
  },
  {
    id: "inss",
    titulo: "Falso INSS: revisão da aposentadoria",
    mensagem:
      'Ligação e depois WhatsApp: "Aqui é do INSS. A senhora tem R$ 9.400 de revisão da aposentadoria liberados. Para receber, pague R$ 380 de taxa e mande foto do RG e do cartão. O prazo acaba hoje."',
    respostas: { taxa: true, documentos: true, segredo: true, visita: true },
    empresa: "",
  },
  {
    id: "advogado",
    titulo: "Falso advogado: dinheiro de processo",
    mensagem:
      '"Aqui é o escritório do Dr. Paulo. A senhora ganhou um processo de R$ 18 mil. Para liberar, pague R$ 1.200 de custas por Pix hoje."',
    respostas: { taxa: true, segredo: true, visita: true },
    empresa: "",
  },
];

const INTRO_PEDIDO: {
  pergunta: string;
  opcoes: { rotulo: string; respostas: Record<string, boolean> }[];
}[] = [
  {
    pergunta: "Pedindo dinheiro para quê?",
    opcoes: [
      {
        rotulo: "Para eu receber um dinheiro",
        respostas: { taxa: true, retorno: false },
      },
      { rotulo: "Para investir", respostas: { taxa: false, retorno: true } },
      {
        rotulo: "Uma emergência ou um favor",
        respostas: { taxa: false, retorno: false },
      },
      { rotulo: "Outro motivo", respostas: { taxa: false, retorno: false } },
    ],
  },
  {
    pergunta: "Quem pediu?",
    opcoes: [
      { rotulo: "Alguém da família ou conhecido", respostas: {} },
      { rotulo: "Banco, INSS, advogado ou juiz", respostas: {} },
      { rotulo: "Alguém que eu não conheço", respostas: {} },
    ],
  },
  {
    pergunta: "Por onde pediu?",
    opcoes: [
      {
        rotulo: "Pessoalmente",
        respostas: { visita: true, videochamada: false },
      },
      {
        rotulo: "Vídeo, áudio ou ligação",
        respostas: { visita: false, videochamada: true },
      },
      {
        rotulo: "Mensagem (WhatsApp, SMS)",
        respostas: { visita: false, videochamada: false },
      },
    ],
  },
];
const RESPONDIDAS_NA_INTRO = ["taxa", "retorno", "visita", "videochamada"];

function VerificarPedido({
  perfil,
  registrar,
  exemploInicial,
}: {
  perfil: Perfil;
  registrar: Registrar;
  exemploInicial?: string;
}) {
  const ini = PEDIDOS_EXEMPLO.find((e) => e.id === exemploInicial) ?? null;
  const [exemplo, setExemplo] = useState(ini);
  const [resp, setResp] = useState<Record<string, boolean>>(
    ini?.respostas ?? {},
  );
  const [empresa, setEmpresa] = useState(ini?.empresa ?? "");
  const [etapa, setEtapa] = useState(0);
  const [valor, setValor] = useState(ini?.valor ?? "");
  const [res, setRes] = useState<Avaliacao | null>(null);
  const [salvo, setSalvo] = useState(false);
  function usar(e: (typeof PEDIDOS_EXEMPLO)[number]) {
    setExemplo(e);
    setResp(e.respostas);
    setEmpresa(e.empresa);
    setValor(e.valor ?? "");
    setRes(null);
    setSalvo(false);
  }
  const valorNum = Number(valor.replace(/\./g, "").replace(",", "."));
  async function salvar() {
    if (!res) return;
    const nome = normalizarEmpresa(empresa);
    const h = nome ? await impressaoDigital(nome) : "";
    registrar({
      tipo: "pedido",
      veredito: res.veredito,
      resumo: exemplo ? exemplo.titulo : "Pedido recebido",
      impressao: h.slice(0, 12) || undefined,
    });
    setSalvo(true);
  }
  return (
    <div className="anima-entrar space-y-5">
      <SeloFicticio />
      <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900">
        🤝 Pediram dinheiro, documentos ou ofereceram um ganho?
      </h2>
      {!exemplo && etapa < INTRO_PEDIDO.length && (
        <div
          key={INTRO_PEDIDO[etapa].pergunta}
          className="anima-entrar rounded-3xl bg-white border border-zinc-200 p-5 sm:p-7"
        >
          <p className="text-2xl sm:text-3xl font-bold leading-snug text-zinc-900">
            {INTRO_PEDIDO[etapa].pergunta}
          </p>
          <div className="mt-6 grid gap-3">
            {INTRO_PEDIDO[etapa].opcoes.map((o) => (
              <BotaoGrande
                key={o.rotulo}
                onClick={() => {
                  setResp((r) => ({ ...r, ...o.respostas }));
                  setEtapa(etapa + 1);
                }}
              >
                {o.rotulo}
              </BotaoGrande>
            ))}
          </div>
        </div>
      )}
      {exemplo && (
        <blockquote className="rounded-2xl bg-white border-l-4 border-violet-700 p-4 text-lg text-zinc-800">
          <b>A situação:</b> {exemplo.mensagem}
        </blockquote>
      )}
      {(exemplo || etapa >= INTRO_PEDIDO.length) && (
        <PerguntaPorVez
          key={`pedido-${exemplo?.id ?? "manual"}`}
          perguntas={
            exemplo
              ? PERGUNTAS_PEDIDO
              : PERGUNTAS_PEDIDO.filter(
                  (q) => !RESPONDIDAS_NA_INTRO.includes(q.id),
                )
          }
          comecarNoResumo={!!exemplo}
          respostas={resp}
          onResponder={(id, v) => {
            setResp((r) => ({ ...r, [id]: v === true }));
            setRes(null);
          }}
          fim={
            <>
              <details className="rounded-2xl bg-white border border-zinc-200 p-4">
                <summary className="min-h-11 text-lg font-bold text-violet-800">
                  Disseram o nome de uma empresa? (opcional) ▾
                </summary>
                <div className="mt-3 flex flex-wrap gap-2">
                  {EMPRESAS_EXEMPLO.map((n) => (
                    <BotaoGrande
                      key={n}
                      ativo={empresa === n}
                      onClick={() => {
                        setEmpresa(n);
                        setRes(null);
                      }}
                    >
                      {n}
                    </BotaoGrande>
                  ))}
                </div>
                <input
                  value={empresa}
                  onChange={(e) => {
                    setEmpresa(e.target.value);
                    setRes(null);
                  }}
                  className="mt-3 w-full min-h-14 rounded-2xl border border-zinc-300 bg-white px-4 text-lg text-zinc-900"
                  placeholder="Nome da empresa ou do escritório"
                />
                <p className="mt-2 text-base text-zinc-600">
                  Confiro numa lista de alertas. Nesta demonstração a lista é
                  fictícia, inspirada na lista pública de alertas da CVM.
                </p>
              </details>
              <label className="block rounded-2xl bg-white border border-zinc-200 p-4">
                <span className="text-lg font-bold text-zinc-900">
                  Quanto estão pedindo?{" "}
                  <span className="font-normal text-zinc-600">(opcional)</span>
                </span>
                <input
                  value={valor}
                  onChange={(e) => {
                    setValor(e.target.value);
                    setRes(null);
                  }}
                  inputMode="decimal"
                  className="mt-2 w-full min-h-14 rounded-2xl border border-zinc-300 bg-white px-4 text-lg text-zinc-900"
                  placeholder="Ex.: 1.200"
                />
                <span className="mt-2 block text-base text-zinc-600">
                  Acima de{" "}
                  {VALOR_ALTO.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                  , eu sugiro esperar 24 horas e falar com alguém de confiança.
                </span>
              </label>
              <button
                onClick={() => {
                  setRes(
                    avaliarPedido(
                      resp,
                      empresa,
                      perfil,
                      valorNum > 0 ? valorNum : undefined,
                    ),
                  );
                  setSalvo(false);
                }}
                className="w-full min-h-16 rounded-2xl bg-violet-700 text-xl font-bold text-white"
              >
                Isso é golpe?
              </button>
            </>
          }
        />
      )}
      {res && <CartaoVeredito a={res} onSalvar={salvar} salvo={salvo} />}
      <ExemplosParaTestar>
        {PEDIDOS_EXEMPLO.map((e) => (
          <BotaoGrande
            key={e.id}
            ativo={exemplo?.id === e.id}
            onClick={() => {
              usar(e);
              window.scrollTo(0, 0);
            }}
          >
            {e.titulo}
          </BotaoGrande>
        ))}
      </ExemplosParaTestar>
    </div>
  );
}
