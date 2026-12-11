export type PerfilId = "mulher50" | "mae";

/** Pessoa de confiança da demonstração (contato fictício). Na versão real, a própria pessoa cadastra e a outra aceita. */
export const CONTATO_CONFIANCA = { nome: "Ana", relacao: "sua filha" };

export interface Perfil {
  id: PerfilId;
  nome: string;
  descricao: string;
  limiteConfirmacao: number; // em reais: acima disso, pede uma segunda pessoa
  pessoaConfianca: string;
  saudacao: string;
}

export const PERFIS: Record<PerfilId, Perfil> = {
  mulher50: {
    id: "mulher50",
    nome: "Para mim",
    descricao:
      "Letras grandes, frases curtas e uma pessoa de confiança para confirmar valores altos.",
    limiteConfirmacao: 500,
    pessoaConfianca: "sua pessoa de confiança",
    saudacao:
      "Oi! Antes de pagar ou responder, me pergunte. Eu confiro com você.",
  },
  mae: {
    id: "mae",
    nome: "Meu negócio",
    descricao:
      "Confere boletos de fornecedor e pede segunda aprovação da sócia ou contadora.",
    limiteConfirmacao: 2000,
    pessoaConfianca: "sua sócia ou sua contadora",
    saudacao:
      "Na correria? Cole o boleto do fornecedor que eu confiro em segundos.",
  },
};
