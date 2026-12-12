export type AssuntoFala = "boleto" | "ligacao" | "link" | "pedido";
export interface Entendido {
  assunto: AssuntoFala;
  entendi: string;
  boleto?: string;
  pedido?: string;
}

const REGRAS: { padrao: RegExp; resultado: Entendido }[] = [
  {
    padrao: /v[ií]deo|videochamada|ju[ií]z|audi[eê]ncia/,
    resultado: {
      assunto: "pedido",
      entendi: "uma videochamada pedindo dinheiro",
    },
  },
  {
    padrao: /enterro|falec|pec[uú]lio|vel[oó]rio|vi[uú]v/,
    resultado: {
      assunto: "pedido",
      entendi: "um pedido depois de um falecimento",
    },
  },
  {
    padrao: /inss|aposentadoria|benef[ií]cio/,
    resultado: { assunto: "pedido", entendi: "alguém dizendo ser do INSS" },
  },
  {
    padrao: /advogad|processo|custas|indeniza/,
    resultado: { assunto: "pedido", entendi: "alguém dizendo ser advogado" },
  },
  {
    padrao: /investi|rende|rendimento|lucro|aplica/,
    resultado: { assunto: "pedido", entendi: "uma oferta de investimento" },
  },
  {
    padrao: /boleto|c[oó]digo de barras|fatura|mensalidade/,
    resultado: { assunto: "boleto", entendi: "um boleto" },
  },
  {
    padrao: /link|site|clicar|cliquei|endere[cç]o|sms|e-?mail/,
    resultado: { assunto: "link", entendi: "um link" },
  },
  {
    padrao: /ligaram|liga[cç][aã]o|ligou|telefon|central|atendente/,
    resultado: { assunto: "ligacao", entendi: "uma ligação" },
  },
  {
    padrao: /pix|transfer|dinheiro|pedindo|emprest|taxa|dep[oó]sito|documento/,
    resultado: {
      assunto: "pedido",
      entendi: "um pedido de dinheiro ou documentos",
    },
  },
];

export function entenderFala(texto: string): Entendido | null {
  const t = texto.toLowerCase();
  const achado = REGRAS.find((r) => r.padrao.test(t));
  if (!achado) return null;
  const r = { ...achado.resultado };
  if (r.assunto === "boleto" && /escola|col[eé]gio/.test(t)) {
    r.boleto = "escola";
    r.entendi = "um boleto da escola";
  }
  return r;
}
