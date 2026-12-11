import type { Avaliacao, Checagem } from "./tipos";
import type { Perfil } from "./perfis";
import type { Pergunta } from "./avaliar-ligacao";

// Golpe do luto, pirâmide, falso advogado/INSS e audiência falsa por vídeo.
export const PERGUNTAS_PEDIDO: Pergunta[] = [
  {
    id: "documentos",
    texto: "Pediram seus documentos, cartão, senha ou uma assinatura?",
    peso: "pare",
    motivo:
      "Ninguém do INSS, do banco, do cartório ou de seguradora vai à sua casa ou liga pedindo documentos e assinatura.",
  },
  {
    id: "taxa",
    texto:
      "Pediram uma taxa ou pagamento para você RECEBER um dinheiro (herança, seguro, processo, benefício)?",
    peso: "pare",
    motivo:
      "Quem tem dinheiro para receber não paga taxa antes. Esse é o golpe do falso advogado, do falso INSS e do falso seguro.",
  },
  {
    id: "retorno",
    texto: "Prometeram rendimento alto ou garantido (por exemplo, 5% ao mês)?",
    peso: "pare",
    motivo:
      "Rendimento alto e garantido é o sinal clássico de pirâmide financeira. Investimento de verdade tem risco e não promete lucro certo.",
  },
  {
    id: "segredo",
    texto: 'Pediram pressa ou segredo ("é hoje", "não conte para ninguém")?',
    peso: "pare",
    motivo:
      "Pressa e segredo são as armas do golpista: ele quer que você decida antes de falar com alguém.",
  },
  {
    id: "videochamada",
    texto:
      'Foi por videochamada, áudio ou "audiência on-line" com alguém dizendo ser advogado, juiz, fórum, banco ou parente?',
    peso: "confira",
    motivo:
      "Rosto e voz hoje podem ser falsificados por inteligência artificial. Não dá para confiar no que se vê na tela: confira o pedido.",
  },
  {
    id: "transferencia",
    texto: "Pediram Pix ou transferência durante a conversa?",
    peso: "confira",
    motivo:
      "Pix pedido por quem procurou você precisa ser confirmado por outro caminho antes.",
  },
  {
    id: "luto",
    texto: "Aconteceu logo depois da morte de alguém da família?",
    peso: "confira",
    motivo:
      "Golpistas leem avisos de falecimento e procuram a família no luto, quando todos estão abalados.",
  },
  {
    id: "visita",
    texto: "Vieram até a sua casa ou ligaram sem você ter chamado?",
    peso: "confira",
    motivo:
      'Contato que você não pediu, oferecendo dinheiro ou "regularização", merece desconfiança.',
  },
];

// Lista fictícia, inspirada nos alertas da CVM.
export const EMPRESAS_COM_ALERTA = [
  "rende facil investimentos",
  "peculio familia seguros",
  "heranca rapida advogados",
  "lucro certo capital",
];
export const EMPRESAS_EXEMPLO = [
  "Rende Fácil Investimentos",
  "Pecúlio Família Seguros",
  "Banco do Brasil",
];

export function normalizarEmpresa(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Acima deste valor, o app sugere esperar 24 horas. Referência: fraude média no Pix de R$ 1.735 (BC, via O POVO+, 24/07/2026). */
export const VALOR_ALTO = 1000;

export function avaliarPedido(
  respostas: Record<string, boolean>,
  empresa: string,
  perfil: Perfil,
  valor?: number,
): Avaliacao {
  const pare: string[] = [];
  const confira: string[] = [];
  for (const p of PERGUNTAS_PEDIDO)
    if (respostas[p.id]) (p.peso === "pare" ? pare : confira).push(p.motivo);
  const nome = normalizarEmpresa(empresa);
  const comAlerta =
    nome.length > 0 && EMPRESAS_COM_ALERTA.some((e) => nome.includes(e));
  if (comAlerta)
    pare.unshift(
      "Essa empresa está na lista de alertas (lista fictícia da demonstração, inspirada na lista da CVM).",
    );
  // Luto + qualquer pedido de documento ou dinheiro é o desenho exato do golpe do falso pecúlio.
  if (respostas.luto && (respostas.documentos || respostas.taxa))
    pare.unshift(
      "Isso tem o desenho do golpe do luto (falso pecúlio ou falso seguro): aparecem logo depois de uma morte, pedem documentos ou uma taxa e depois fazem saques no nome da pessoa.",
    );

  // Videochamada/áudio + pedido de dinheiro = desenho da audiência falsa com IA (caso de R$ 324 mil, out/2026).
  const videoComDinheiro =
    respostas.videochamada && (respostas.transferencia || respostas.taxa);
  if (videoComDinheiro)
    pare.unshift(
      "Justiça, advogado e banco não pedem Pix ou transferência por videochamada para liberar dinheiro. A imagem e a voz podem ser feitas por inteligência artificial, então eu não confiro o rosto: confiro o pedido.",
    );
  const valorAlto = typeof valor === "number" && valor >= VALOR_ALTO;
  if (valorAlto && !pare.length)
    confira.unshift(
      `Valor alto pedido por quem procurou você (${valor!.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}).`,
    );

  const checagens: Checagem[] = [
    {
      texto: !nome
        ? "Lista de alertas: nenhum nome de empresa informado"
        : comAlerta
          ? "Lista de alertas (fictícia): empresa encontrada"
          : "Lista de alertas (fictícia): empresa não encontrada",
      ok: !nome ? null : !comAlerta,
    },
    {
      texto:
        "Se a empresa tem autorização da CVM, do Banco Central ou da SUSEP: na versão real, consultamos os cadastros oficiais",
      ok: null,
    },
    {
      texto:
        "Quem é a pessoa que procurou você: não consigo ver. Vale o que você respondeu",
      ok: null,
    },
    ...(respostas.videochamada
      ? [
          {
            texto:
              "Se o rosto ou a voz da chamada são verdadeiros: não confiro, porque podem ser feitos por IA. Confiro o pedido",
            ok: null,
          },
        ]
      : []),
  ];
  const passos = [
    ...(valorAlto
      ? [
          `Valor alto: espere 24 horas antes de qualquer Pix ou transferência e fale com ${perfil.pessoaConfianca}. Golpe tem pressa; dinheiro de verdade espera.`,
        ]
      : []),
    ...(respostas.videochamada
      ? [
          "Desligue a chamada. Ligue você para o seu advogado pelo número antigo, que já estava salvo, e consulte o processo no site oficial do tribunal. Combine com a família uma palavra-senha para pedidos de dinheiro.",
        ]
      : []),
    "Não entregue documentos, não assine nada e não pague nenhuma taxa agora.",
    `Peça para a pessoa voltar outro dia e fale com ${perfil.pessoaConfianca} antes. Golpista não gosta de esperar.`,
    "O INSS não cobra taxa para pagar benefício e não pede foto de documento por WhatsApp. Ligue 135 ou use o app Meu INSS. Processo: confirme no site do tribunal ou com o seu advogado de sempre. Investimento: confira se a empresa tem autorização da CVM ou do Banco Central.",
    "Se já entregou documentos ou fez pagamento: avise seu banco hoje e registre um boletim de ocorrência. Violência contra a pessoa idosa: Disque 100.",
  ];
  if (pare.length)
    return {
      veredito: "pare",
      titulo: "Pare. Não entregue nada e não pague nada.",
      motivos: [...pare, ...confira],
      passos,
      checagens,
      origem:
        "📋 Lista de golpes conhecidos das instituições parceiras (fictícia nesta demonstração), mais as regras de conferência.",
    };
  if (confira.length)
    return {
      veredito: "confira",
      titulo: "Confira com alguém de confiança antes.",
      motivos: confira,
      passos,
      checagens,
      origem:
        "📋 Lista de golpes conhecidos das instituições parceiras (fictícia nesta demonstração), mais as regras de conferência.",
    };
  return {
    veredito: "sem_sinais",
    titulo: "Não achamos sinais de golpe nas suas respostas.",
    motivos: [
      "Ninguém pediu documentos, taxa, segredo ou prometeu lucro garantido.",
    ],
    passos: [
      "Mesmo assim, antes de assinar ou pagar qualquer coisa, confira pelo telefone oficial da empresa (de uma conta antiga ou do site oficial), nunca pelo número que mandaram.",
    ],
    checagens,
    origem:
      "📋 Lista de golpes conhecidos das instituições parceiras (fictícia nesta demonstração), mais as regras de conferência.",
  };
}
