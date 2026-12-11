import type { Avaliacao, Checagem } from "./tipos";
import type { Perfil } from "./perfis";

export interface Pergunta {
  id: string;
  texto: string;
  peso: "pare" | "confira";
  motivo: string;
}

// Roteiro de dez/2026. O prefixo 0303 deixou de ser obrigatório (Anatel, 07/08/2025) e NÃO é usado como sinal.
export const PERGUNTAS_LIGACAO: Pergunta[] = [
  {
    id: "senha",
    texto: "Pediram sua senha, código do SMS ou token?",
    peso: "pare",
    motivo: "Banco nunca pede senha nem código por telefone.",
  },
  {
    id: "contaSegura",
    texto: 'Pediram para transferir para uma "conta segura"?',
    peso: "pare",
    motivo: "Não existe conta segura. Isso é golpe da falsa central.",
  },
  {
    id: "urgencia",
    texto: "Houve urgência ou ameaça (conta bloqueada, processo, prisão)?",
    peso: "confira",
    motivo: "Urgência e ameaça são as principais armas do golpista.",
  },
  {
    id: "app",
    texto: "Pediram para instalar um aplicativo ou abrir um link?",
    peso: "pare",
    motivo: "Aplicativo pedido por telefone pode dar acesso ao seu celular.",
  },
  {
    id: "parente",
    texto: "Disseram ser parente com número novo pedindo dinheiro?",
    peso: "pare",
    motivo: "Golpe do falso parente: ligue para o número antigo da pessoa.",
  },
];
export const PERGUNTA_SELO =
  "A tela mostrou o nome e o logo da empresa com o selo de número verificado (Origem Verificada)?";

export function avaliarLigacao(
  respostas: Record<string, boolean>,
  selo: boolean | undefined,
  denunciado: number,
  perfil: Perfil,
): Avaliacao {
  const pare: string[] = [];
  const confira: string[] = [];
  for (const p of PERGUNTAS_LIGACAO)
    if (respostas[p.id]) (p.peso === "pare" ? pare : confira).push(p.motivo);
  if (denunciado > 0)
    pare.unshift(
      `Esse número já aparece ${denunciado} vezes na lista de golpes conhecidos (lista fictícia da demonstração).`,
    );
  if (selo === false)
    confira.push(
      "Sem o selo de verificado, não dá para saber se o número é mesmo da empresa: golpistas imitam números de bancos. O selo ainda não aparece em todos os celulares e operadoras, então a falta dele não prova golpe.",
    );
  const checagens: Checagem[] = [
    {
      texto:
        denunciado > 0
          ? "Lista de golpes conhecidos: número encontrado"
          : "Lista de golpes conhecidos: número não encontrado",
      ok: denunciado === 0,
    },
    {
      texto:
        selo === true
          ? "Selo Origem Verificada: apareceu"
          : selo === false
            ? "Selo Origem Verificada: não apareceu"
            : "Selo Origem Verificada: não informado",
      ok: selo === undefined ? null : selo,
    },
    {
      texto:
        "O que foi dito na ligação: não ouvimos (sem áudio, por privacidade). Vale o que você respondeu",
      ok: null,
    },
  ];
  const passos = [
    "Em qualquer dúvida, desligue. Ligue você para o número que está no verso do seu cartão.",
    `Se ficou em dúvida, fale com ${perfil.pessoaConfianca} antes de fazer qualquer coisa.`,
  ];
  if (pare.length)
    return {
      veredito: "pare",
      titulo: "Pare. Desligue agora.",
      motivos: [...pare, ...confira],
      passos,
      checagens,
      origem:
        "📋 Lista de golpes conhecidos das instituições parceiras (fictícia nesta demonstração), mais as regras de conferência.",
    };
  if (confira.length)
    return {
      veredito: "confira",
      titulo: "Confira antes de continuar.",
      motivos: confira,
      passos,
      checagens,
      origem:
        "📋 Lista de golpes conhecidos das instituições parceiras (fictícia nesta demonstração), mais as regras de conferência.",
    };
  const motivos = [
    "Nenhum sinal de alerta nas suas respostas e o número não está na lista de golpes conhecidos.",
  ];
  if (selo === true)
    motivos.push(
      "O selo mostra que o número é mesmo da empresa, mas não garante o que a pessoa diz. Banco nunca pede senha.",
    );
  return {
    veredito: "sem_sinais",
    titulo: "Não achamos sinais de golpe nas suas respostas.",
    motivos,
    passos: [
      "Mesmo assim, nunca passe senha ou código por telefone. Se o assunto for dinheiro, desligue e ligue você para o número do verso do cartão.",
    ],
    checagens,
    origem:
      "📋 Lista de golpes conhecidos das instituições parceiras (fictícia nesta demonstração), mais as regras de conferência.",
  };
}
