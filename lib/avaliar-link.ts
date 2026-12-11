import type { Avaliacao, Checagem } from "./tipos";
import { procurarImitacao } from "./dominio-parecido.ts";

export const DOMINIOS_OFICIAIS = [
  "bb.com.br",
  "itau.com.br",
  "caixa.gov.br",
  "nubank.com.br",
  "bradesco.com.br",
  "santander.com.br",
  "gov.br",
  "serasa.com.br",
  "correios.com.br",
  "inter.co",
  "sicoob.com.br",
  "sicredi.com.br",
];
const MARCAS = [
  "itau",
  "caixa",
  "bradesco",
  "santander",
  "nubank",
  "bancodobrasil",
  "bb",
  "serasa",
  "correios",
  "gov",
  "inss",
  "receita",
  "sicoob",
  "sicredi",
  "inter",
  "pix",
];
const ENCURTADORES = [
  "bit.ly",
  "tinyurl.com",
  "cutt.ly",
  "encurtador.com.br",
  "is.gd",
  "t.ly",
  "rebrand.ly",
  "shorturl.at",
];
const TLD_SUSPEITO = [
  "xyz",
  "top",
  "online",
  "site",
  "click",
  "info",
  "live",
  "shop",
  "buzz",
  "icu",
  "zip",
];

export function dominioDe(entrada: string): { host: string; url?: URL } {
  let t = entrada.trim();
  if (!/^[a-z]+:\/\//i.test(t)) t = "http://" + t;
  try {
    const url = new URL(t);
    return { host: url.hostname.toLowerCase().replace(/^www\./, ""), url };
  } catch {
    return { host: "" };
  }
}

export const AVISO_CADEADO =
  "O cadeado (https) só mostra que a conexão é cifrada. Golpistas também têm cadeado: ele NÃO prova que o site é verdadeiro.";

/** sitesSalvos: sites que a pessoa marcou como de confiança (ex.: o site da escola salvo junto com o boleto). */
export function avaliarLink(
  entrada: string,
  denunciado: number,
  sitesSalvos: string[] = [],
): Avaliacao {
  const { host, url } = dominioDe(entrada);
  if (!host || !url)
    return {
      veredito: "confira",
      titulo: "Não consegui ler esse link.",
      motivos: ["Confira se copiou o endereço inteiro."],
      passos: ["Na dúvida, não clique."],
      checagens: [],
    };
  const pare: string[] = [];
  const confira: string[] = [];
  const conhecidos = [...DOMINIOS_OFICIAIS, ...sitesSalvos];
  const oficial = conhecidos.some((d) => host === d || host.endsWith("." + d));
  const salvo = sitesSalvos.some((d) => host === d || host.endsWith("." + d));
  const imitacao = procurarImitacao(host, conhecidos);
  if (imitacao) pare.push(imitacao.explicacao);
  if (denunciado > 0)
    pare.push(
      `Esse site já aparece ${denunciado} vezes na lista de golpes conhecidos (lista fictícia da demonstração).`,
    );
  if (
    !oficial &&
    MARCAS.some((m) => host.replace(/[-.]/g, "").includes(m) && m.length > 2)
  )
    pare.push(
      `O endereço usa o nome de um banco ou órgão, mas não é o site oficial (${host}).`,
    );
  if (host.includes("xn--") && !imitacao)
    pare.push(
      "O endereço tem letras disfarçadas (caracteres de outro alfabeto).",
    );
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host))
    pare.push(
      "O link é só um número (IP), sem nome de site. Sites sérios não fazem isso.",
    );
  if (url.href.includes("@"))
    pare.push("O link tem um @ escondido, truque para enganar o endereço.");
  if (ENCURTADORES.includes(host))
    confira.push("É um link encurtado: não dá para ver para onde ele leva.");
  if (url.protocol === "http:" && /^http:\/\//i.test(entrada.trim()))
    confira.push(
      "O link não tem cadeado (https). Mas atenção: ter cadeado também não prova nada.",
    );
  const tld = host.split(".").pop() || "";
  if (TLD_SUSPEITO.includes(tld))
    confira.push(`A terminação ".${tld}" é muito usada em sites de golpe.`);
  if ((host.replace(/xn--/g, "").match(/-/g) || []).length >= 2)
    confira.push("O endereço tem muitos hifens, comum em sites falsos.");
  const passos = [
    "Não digite senha nem dados do cartão nesse site.",
    "Abra o aplicativo oficial do banco ou digite você mesmo o endereço oficial.",
  ];
  const checagens: Checagem[] = [
    {
      texto:
        denunciado > 0
          ? "Lista de golpes conhecidos: site encontrado"
          : "Lista de golpes conhecidos: site não encontrado",
      ok: denunciado === 0,
    },
    {
      texto: salvo
        ? "Endereço: é um site que você salvou como de confiança"
        : oficial
          ? "Endereço: está na lista de sites oficiais"
          : "Endereço: não está na lista de sites oficiais nem nos seus sites salvos",
      ok: oficial ? true : null,
    },
    {
      texto: imitacao
        ? `Letras parecidas: imita ${imitacao.parecidoCom}`
        : "Letras parecidas: não imita nenhum site conhecido",
      ok: imitacao ? false : true,
    },
    {
      texto:
        "Cadeado (https): não serve de prova. Golpistas também têm cadeado",
      ok: null,
    },
    {
      texto:
        "Conteúdo da página: não abrimos o link, por segurança. Só olhamos o endereço",
      ok: null,
    },
  ];
  if (imitacao)
    passos.unshift(
      `Para entrar em ${imitacao.parecidoCom}, digite você mesmo o endereço ou use o app oficial. Não clique no link.`,
    );
  if (pare.length)
    return {
      veredito: "pare",
      titulo: "Pare. Não abra esse link.",
      motivos: [...pare, ...confira, AVISO_CADEADO],
      passos,
      checagens,
      origem:
        "📋 Lista de golpes conhecidos das instituições parceiras (fictícia nesta demonstração), mais as regras de conferência.",
    };
  if (confira.length)
    return {
      veredito: "confira",
      titulo: "Confira antes de abrir.",
      motivos: confira,
      passos,
      checagens,
      origem:
        "📋 Lista de golpes conhecidos das instituições parceiras (fictícia nesta demonstração), mais as regras de conferência.",
    };
  return {
    veredito: "sem_sinais",
    titulo: "Não achamos sinais de golpe nesse endereço.",
    motivos: [
      salvo
        ? `${host} é um site que você salvou como de confiança.`
        : oficial
          ? `${host} está na lista de sites oficiais.`
          : "O endereço não tem os sinais comuns de golpe e não está na lista de golpes conhecidos.",
      AVISO_CADEADO,
    ],
    passos: [
      "Mesmo assim, não passe senha nem código por link recebido em mensagem. Prefira abrir o app oficial.",
    ],
    checagens,
    origem:
      "📋 Lista de golpes conhecidos das instituições parceiras (fictícia nesta demonstração), mais as regras de conferência.",
  };
}
