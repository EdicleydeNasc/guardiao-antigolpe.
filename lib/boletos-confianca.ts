// Boletos que a pessoa já pagou, salvos no aparelho, para comparar com os próximos.

export interface BoletoConfianca {
  id: string;
  empresa: string;
  bancoCodigo: string;
  bancoNome: string;
  valor: number; // valor do último boleto pago, em reais
  beneficiario?: string;
  cnpj?: string; // só dígitos
  site?: string; // domínio oficial, ex.: escolapequenosaber.com.br
  salvoEm: string; // data em dd/mm/aaaa
  ficticio?: boolean;
}

/** O que foi lido no boleto novo além da linha digitável (print/OCR ou digitado). */
export interface DadosLidos {
  beneficiario?: string;
  cnpj?: string;
  site?: string;
}

const CHAVE = "guardiao-boletos-confianca";

export const BOLETOS_CONFIANCA_DEMO: BoletoConfianca[] = [
  {
    id: "escola",
    empresa: "Escola Pequeno Saber",
    bancoCodigo: "341",
    bancoNome: "Itaú Unibanco",
    valor: 850,
    beneficiario: "Escola Pequeno Saber Ltda",
    cnpj: "11222333000181",
    site: "escolapequenosaber.com.br",
    salvoEm: "10/09/2026",
    ficticio: true,
  },
  {
    id: "internet",
    empresa: "Conecta Fibra (internet)",
    bancoCodigo: "001",
    bancoNome: "Banco do Brasil",
    valor: 129.9,
    beneficiario: "Conecta Fibra Telecom S.A.",
    cnpj: "44555666000107",
    site: "conectafibra.com.br",
    salvoEm: "05/11/2026",
    ficticio: true,
  },
];

export function listarConfianca(): BoletoConfianca[] {
  if (typeof window === "undefined") return BOLETOS_CONFIANCA_DEMO;
  try {
    const salvos = JSON.parse(
      localStorage.getItem(CHAVE) || "[]",
    ) as BoletoConfianca[];
    const ids = new Set(salvos.map((s) => s.id));
    return [...salvos, ...BOLETOS_CONFIANCA_DEMO.filter((d) => !ids.has(d.id))];
  } catch {
    return BOLETOS_CONFIANCA_DEMO;
  }
}

export function salvarConfianca(b: BoletoConfianca): void {
  const salvos = (() => {
    try {
      return JSON.parse(
        localStorage.getItem(CHAVE) || "[]",
      ) as BoletoConfianca[];
    } catch {
      return [];
    }
  })();
  localStorage.setItem(
    CHAVE,
    JSON.stringify([b, ...salvos.filter((s) => s.id !== b.id)].slice(0, 30)),
  );
}

export const soDigitosCnpj = (s?: string) => (s ?? "").replace(/\D/g, "");
export const formatarCnpj = (s: string) =>
  soDigitosCnpj(s).replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5",
  );
const normalizarNome = (s?: string) =>
  (s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\b(ltda|s\.?a\.?|me|eireli)\b/g, "")
    .replace(/[^a-z0-9]/g, "");

export interface Comparacao {
  mudou: { texto: string; grave: boolean }[];
  igual: string[];
}

/** Compara o boleto novo com o boleto de confiança salvo. Variação de valor até 30% é normal (reajuste, consumo). */
export function compararComConfianca(
  ref: BoletoConfianca,
  novo: { bancoCodigo?: string; bancoNome?: string; valor?: number },
  lido: DadosLidos,
): Comparacao {
  const mudou: Comparacao["mudou"] = [];
  const igual: string[] = [];
  if (novo.bancoCodigo) {
    if (novo.bancoCodigo === ref.bancoCodigo)
      igual.push(`Banco: ${ref.bancoNome}, o mesmo`);
    else
      mudou.push({
        texto: `Banco: era ${ref.bancoNome}, agora é ${novo.bancoNome ?? novo.bancoCodigo}`,
        grave: false,
      });
  }
  const cnpjNovo = soDigitosCnpj(lido.cnpj);
  if (ref.cnpj && cnpjNovo) {
    if (cnpjNovo === ref.cnpj)
      igual.push(`CNPJ: ${formatarCnpj(ref.cnpj)}, o mesmo`);
    else
      mudou.push({
        texto: `CNPJ: era ${formatarCnpj(ref.cnpj)}, agora é ${formatarCnpj(cnpjNovo)}. É outra empresa recebendo`,
        grave: true,
      });
  }
  if (ref.beneficiario && lido.beneficiario) {
    if (normalizarNome(lido.beneficiario) === normalizarNome(ref.beneficiario))
      igual.push(`Quem recebe: ${ref.beneficiario}, o mesmo`);
    else
      mudou.push({
        texto: `Quem recebe: era "${ref.beneficiario}", agora é "${lido.beneficiario}"`,
        grave: true,
      });
  }
  if (ref.site && lido.site) {
    const s = lido.site
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split("/")[0];
    if (s === ref.site) igual.push(`Site: ${ref.site}, o mesmo`);
    else
      mudou.push({
        texto: `Site: era ${ref.site}, agora aparece ${s}`,
        grave: true,
      });
  }
  if (novo.valor && novo.valor > 0) {
    const varia = Math.abs(novo.valor - ref.valor) / ref.valor;
    const brl = (v: number) =>
      v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    if (varia <= 0.3)
      igual.push(
        `Valor: ${brl(novo.valor)}, perto do último (${brl(ref.valor)})`,
      );
    else
      mudou.push({
        texto: `Valor: o último foi ${brl(ref.valor)}, este é ${brl(novo.valor)}`,
        grave: false,
      });
  }
  return { mudou, igual };
}
