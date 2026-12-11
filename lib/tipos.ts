// "sem_sinais" NUNCA significa "pode pagar": um boleto de golpe pode ter todos os números certos.
export type Veredito = "sem_sinais" | "confira" | "pare";

/** Uma checagem mostrada para a pessoa: ok = true (conferido e certo), false (problema), null (não dá para verificar). */
export interface Checagem {
  texto: string;
  ok: boolean | null;
}

export interface Avaliacao {
  veredito: Veredito;
  titulo: string;
  motivos: string[];
  passos: string[];
  checagens: Checagem[];
  /** De onde vem o resultado (mostrado no topo do cartão). Ex.: cálculo Febraban, base de denúncias confirmadas. */
  origem?: string;
}

/** Versão das regras usada em cada veredito: fica no histórico para explicar a decisão depois. */
export const VERSAO_REGRAS = "regras-2026.12-v4";
