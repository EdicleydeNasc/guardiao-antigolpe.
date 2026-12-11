import type { Veredito } from "./tipos";

export type TipoVerificacao = "boleto" | "ligacao" | "link" | "pedido";
export type StatusDenuncia = "nenhuma" | "suspeita" | "confirmada";

export interface ItemHistorico {
  id: string;
  tipo: TipoVerificacao;
  veredito: Veredito;
  resumo: string; // nunca contém número, link ou dado pessoal em texto
  impressao?: string; // primeiros caracteres da impressão digital (HMAC) do número, link ou boleto
  criadoEm: string;
  denuncia: StatusDenuncia;
  versaoRegras?: string; // qual versão das regras gerou o veredito
}

const CHAVE = "guardiao:v1:historico";
export const PONTOS_POR_DENUNCIA = 10;
export const LIMITE_RECOMPENSAS_MES = 20;

// Converte itens gravados pela versão anterior da demo.
function migrar(
  i: Omit<ItemHistorico, "veredito" | "denuncia"> & {
    veredito: string;
    denuncia: string;
  },
): ItemHistorico {
  const veredito = (
    i.veredito === "pague" ? "sem_sinais" : i.veredito
  ) as Veredito;
  const denuncia = (
    i.denuncia === "em_analise" ? "suspeita" : i.denuncia
  ) as StatusDenuncia;
  return { ...i, veredito, denuncia };
}

export function lerHistorico(): ItemHistorico[] {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE) || "[]");
    return Array.isArray(dados) ? dados.map(migrar) : [];
  } catch {
    return [];
  }
}
export function salvarHistorico(itens: ItemHistorico[]) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(itens.slice(0, 200)));
  } catch {
    /* navegador sem armazenamento */
  }
}
export function limparHistorico() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    /* ignora */
  }
}

/** Exemplos fictícios para a demonstração (o histórico começa vazio). */
export function exemplosHistorico(versao: string): ItemHistorico[] {
  const h = (dias: number, horas: number) =>
    new Date(Date.now() - dias * 86400000 - horas * 3600000).toISOString();
  const base = { versaoRegras: versao };
  return [
    {
      ...base,
      id: "ex-1",
      tipo: "pedido",
      veredito: "pare",
      resumo: "Videochamada: audiência falsa com IA (exemplo)",
      criadoEm: h(0, 1),
      denuncia: "nenhuma",
    },
    {
      ...base,
      id: "ex-2",
      tipo: "boleto",
      veredito: "pare",
      resumo: 'Boleto "atualizado" da escola (exemplo)',
      criadoEm: h(1, 3),
      denuncia: "suspeita",
    },
    {
      ...base,
      id: "ex-3",
      tipo: "link",
      veredito: "pare",
      resumo: "Link imitando o Itaú (exemplo)",
      criadoEm: h(3, 2),
      denuncia: "confirmada",
    },
    {
      ...base,
      id: "ex-4",
      tipo: "boleto",
      veredito: "sem_sinais",
      resumo: "Conta da internet (exemplo)",
      criadoEm: h(5, 6),
      denuncia: "nenhuma",
    },
    {
      ...base,
      id: "ex-5",
      tipo: "ligacao",
      veredito: "confira",
      resumo: 'Ligação do "banco" (exemplo)',
      criadoEm: h(8, 1),
      denuncia: "nenhuma",
    },
  ];
}
