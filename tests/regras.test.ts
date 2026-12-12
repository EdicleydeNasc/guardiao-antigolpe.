import {
  decodificarLinha,
  gerarLinhaBancaria,
  fatorPorData,
} from "../lib/boleto.ts";
import { avaliarBoleto } from "../lib/avaliar-boleto.ts";
import { avaliarLigacao } from "../lib/avaliar-ligacao.ts";
import { avaliarLink } from "../lib/avaliar-link.ts";
import { avaliarPedido } from "../lib/avaliar-pedido.ts";
import {
  procurarImitacao,
  punycodeDecode,
  esqueleto,
} from "../lib/dominio-parecido.ts";
import { BOLETOS_CONFIANCA_DEMO } from "../lib/boletos-confianca.ts";
import { telefoneE164, impressaoDigital } from "../lib/hash.ts";
import { entenderFala } from "../lib/entender-fala.ts";
import {
  TELEFONES_DENUNCIADOS,
  DOMINIOS_DENUNCIADOS,
} from "../lib/base-ficticia.ts";
let ok = 0,
  fail = 0;
const t = (nome: string, cond: boolean) => {
  cond ? ok++ : (fail++, console.log("FALHOU:", nome));
};
const perfil = {
  id: "mulher50",
  nome: "Mulher 50+",
  descricao: "",
  limiteConfirmacao: 500,
  pessoaConfianca: "filha",
  saudacao: "",
} as const;
const semSinais = {
  chegouPorWhatsappDesconhecido: false,
  pediramPressa: false,
  descontoMuitoGrande: false,
  pediramTrocarDados: false,
  temQrCode: false,
};
const hoje = new Date(Date.UTC(2026, 11, 10));
const f = fatorPorData(new Date(Date.UTC(2026, 11, 15)));
const linha = gerarLinhaBancaria("001", f, 12990, "0000001234567890000000017");

// Veredito verde nunca é ordem de pagar
const verde = avaliarBoleto(
  decodificarLinha(linha, hoje),
  { valor: 129.9, bancoCodigo: "001" },
  semSinais,
  perfil,
  hoje,
);
t("boleto certo = sem_sinais", verde.veredito === "sem_sinais");
t(
  "título manda conferir o beneficiário",
  verde.titulo.includes("beneficiário"),
);
t(
  "nenhum texto diz 'pode pagar'",
  !JSON.stringify(verde).toLowerCase().includes("pode pagar"),
);
t(
  "checagem do beneficiário é 'não verificado'",
  verde.checagens.some(
    (c) => c.texto.includes("beneficiário") && c.ok === null,
  ),
);
// Valor diferente da fatura anterior = pare
t(
  "valor diferente = pare",
  avaliarBoleto(
    decodificarLinha(linha, hoje),
    { valor: 99 },
    semSinais,
    perfil,
    hoje,
  ).veredito === "pare",
);
// QR Code = confira
t(
  "QR Code = confira",
  avaliarBoleto(
    decodificarLinha(linha, hoje),
    { valor: 129.9 },
    { ...semSinais, temQrCode: true },
    perfil,
    hoje,
  ).veredito === "confira",
);
// Vencimento distante = confira
const longe = gerarLinhaBancaria(
  "001",
  fatorPorData(new Date(Date.UTC(2027, 8, 1))),
  12990,
  "0000001234567890000000017",
);
t(
  "vencimento distante = confira",
  avaliarBoleto(
    decodificarLinha(longe, hoje),
    { valor: 129.9 },
    semSinais,
    perfil,
    hoje,
  ).veredito === "confira",
);
// Banco diferente = confira
t(
  "banco diferente = confira",
  avaliarBoleto(
    decodificarLinha(linha, hoje),
    { valor: 129.9, bancoCodigo: "341" },
    semSinais,
    perfil,
    hoje,
  ).veredito === "confira",
);

// Ligação: sem 0303; selo ausente = confira; senha = pare
t(
  "ligação sem sinais",
  avaliarLigacao({}, true, 0, perfil).veredito === "sem_sinais",
);
t(
  "sem selo = confira",
  avaliarLigacao({}, false, 0, perfil).veredito === "confira",
);
t(
  "pediu senha = pare mesmo com selo",
  avaliarLigacao({ senha: true }, true, 0, perfil).veredito === "pare",
);
t(
  "número denunciado = pare",
  avaliarLigacao({}, undefined, 5, perfil).veredito === "pare",
);

// Link
t(
  "link oficial = sem_sinais",
  avaliarLink("https://www.bb.com.br", 0).veredito === "sem_sinais",
);
t(
  "link imitando banco = pare",
  avaliarLink("caixa-desbloqueio.net/pix", 0).veredito === "pare",
);

// E.164 e base fictícia
t(
  "E.164 formatos iguais",
  telefoneE164("(11) 90000-0001") === "+5511900000001" &&
    telefoneE164("+55 11 90000-0001") === "+5511900000001" &&
    telefoneE164("011 90000 0001") === "+5511900000001",
);
t("0800 normalizado", telefoneE164("0800 000 1234") === "+558000001234");
const h1 = await impressaoDigital(telefoneE164("(11) 90000-0001"));
t("telefone de exemplo está na base", TELEFONES_DENUNCIADOS.has(h1));
t(
  "0800 de exemplo está na base",
  TELEFONES_DENUNCIADOS.has(
    await impressaoDigital(telefoneE164("0800 000 1234")),
  ),
);
t(
  "domínio de exemplo está na base",
  DOMINIOS_DENUNCIADOS.has(await impressaoDigital("caixa-desbloqueio.net")),
);
t(
  "HMAC difere de SHA-256 puro",
  h1 !== "7fbf22f3630a58902042eca1141ecf843338c9336d8953eb6210b462b158e1e7",
);
// Pedido de dinheiro ou documentos
const luto = avaliarPedido(
  { documentos: true, luto: true, visita: true },
  "",
  perfil,
);
t("luto + documentos = pare", luto.veredito === "pare");
t(
  "luto + documentos cita golpe do luto",
  luto.motivos[0].includes("golpe do luto"),
);
t(
  "rendimento garantido = pare (pirâmide)",
  avaliarPedido({ retorno: true }, "", perfil).motivos.some((m) =>
    m.includes("pirâmide"),
  ),
);
t(
  "taxa para receber = pare",
  avaliarPedido({ taxa: true }, "", perfil).veredito === "pare",
);
t(
  "empresa da lista de alertas = pare",
  avaliarPedido({}, "Rende Fácil Investimentos LTDA", perfil).veredito ===
    "pare",
);
t(
  "só visita sem pedido = confira",
  avaliarPedido({ visita: true }, "", perfil).veredito === "confira",
);
const pedVerde = avaliarPedido({}, "Banco do Brasil", perfil);
t(
  "nada suspeito = sem_sinais e manda conferir pelo telefone oficial",
  pedVerde.veredito === "sem_sinais" &&
    pedVerde.passos[0].includes("telefone oficial"),
);
t(
  "pedido verde nunca diz 'pode'",
  !JSON.stringify(pedVerde).toLowerCase().includes("pode assinar"),
);
// v4: origem do resultado e falso INSS
t(
  "boleto mostra que é cálculo, não IA",
  (verde.origem ?? "").includes("não é opinião de IA"),
);
const inss = avaliarPedido(
  { taxa: true, documentos: true, segredo: true },
  "",
  perfil,
);
t("falso INSS = pare", inss.veredito === "pare");
t(
  "falso INSS: passo diz que INSS não cobra taxa",
  inss.passos.some((p) => p.includes("não cobra taxa")),
);

// Audiência falsa com IA (videochamada + Pix) = PARE, e valor alto sugere esperar 24h.
const aud = avaliarPedido(
  { videochamada: true, transferencia: true },
  "",
  perfil,
  108000,
);
t("videochamada + Pix = pare", aud.veredito === "pare");
t(
  "videochamada explica que confere o pedido, não o rosto",
  aud.motivos.join(" ").includes("confiro o pedido"),
);
t(
  "valor alto sugere esperar 24 horas",
  aud.passos.join(" ").includes("24 horas"),
);
t(
  "só valor alto já pede conferência",
  avaliarPedido({}, "", perfil, 5000).veredito === "confira",
);
t(
  "valor baixo sem sinais segue sem sinais",
  avaliarPedido({}, "", perfil, 50).veredito === "sem_sinais",
);

// R17: links parecidos (typosquatting e homógrafo)
const OF = [
  "nubank.com.br",
  "itau.com.br",
  "bb.com.br",
  "inter.co",
  "caixa.gov.br",
  "escolapequenosaber.com.br",
];
t("punycode decodifica", punycodeDecode("xn--mnchen-3ya") === "münchen");
t("esqueleto: rn vira m", esqueleto("nubarnk") === esqueleto("nubamk"));
t(
  "nubamk imita nubank",
  procurarImitacao("nubamk.com.br", OF)?.parecidoCom === "nubank.com.br",
);
t(
  "rn no lugar de m",
  procurarImitacao("rnercadopago.com", ["mercadopago.com"])?.tipo ===
    "letra_trocada",
);
const cir = new URL("https://www.\u0456tau.com.br").hostname.replace(
  /^www\./,
  "",
);
t("URL converte cirílico em punycode", cir.startsWith("xn--"));
t(
  "itau com i cirílico = outro alfabeto",
  procurarImitacao(cir, OF)?.tipo === "outro_alfabeto",
);
t(
  "nubank.com (terminação trocada)",
  procurarImitacao("nubank.com", OF)?.tipo === "terminacao_trocada",
);
t(
  "site oficial não é imitação",
  procurarImitacao("nubank.com.br", OF) === null &&
    procurarImitacao("app.nubank.com.br", OF) === null,
);
t(
  "nome curto não gera alarme falso (intel x inter)",
  procurarImitacao("intel.com", OF) === null,
);
t(
  "nome embutido em site salvo",
  procurarImitacao("escolapequenosaber-pagamentos.com", OF)?.tipo ===
    "nome_embutido",
);
t(
  "site sem relação não é imitação",
  procurarImitacao("wikipedia.org", OF) === null,
);
t(
  "link nubamk = pare",
  avaliarLink("https://www.nubamk.com.br/premio", 0).veredito === "pare",
);
t(
  "link cirílico = pare",
  avaliarLink("https://www.\u0456tau.com.br/atualizar", 0).veredito === "pare",
);
t(
  "todo resultado de link avisa do cadeado",
  avaliarLink("https://www.bb.com.br", 0).motivos.join(" ").includes("cadeado"),
);
t(
  "site salvo pela pessoa = sem sinais",
  avaliarLink("https://escolapequenosaber.com.br", 0, [
    "escolapequenosaber.com.br",
  ]).veredito === "sem_sinais",
);

// R16: boletos de confiança
const escola = BOLETOS_CONFIANCA_DEMO.find((b) => b.id === "escola")!;
const linhaEscolaOk = gerarLinhaBancaria(
  "341",
  f,
  85000,
  "1111111111111111111111111",
);
const confOk = avaliarBoleto(
  decodificarLinha(linhaEscolaOk, hoje),
  {},
  semSinais,
  perfil,
  hoje,
  {
    ref: escola,
    lido: {
      beneficiario: "Escola Pequeno Saber LTDA",
      cnpj: "11.222.333/0001-81",
      site: "escolapequenosaber.com.br",
    },
  },
);
t("boleto igual ao de confiança = sem pare", confOk.veredito !== "pare");
t(
  "mostra que nada mudou",
  confOk.checagens.some((c) => c.texto.includes("nada mudou")),
);
const confCnpj = avaliarBoleto(
  decodificarLinha(linhaEscolaOk, hoje),
  {},
  semSinais,
  perfil,
  hoje,
  { ref: escola, lido: { cnpj: "98.765.432/0001-10" } },
);
t(
  "CNPJ diferente do salvo = pare",
  confCnpj.veredito === "pare" && confCnpj.motivos.join(" ").includes("CNPJ"),
);
const linhaBradesco = gerarLinhaBancaria(
  "237",
  f,
  85000,
  "1111111111111111111111111",
);
const confBanco = avaliarBoleto(
  decodificarLinha(linhaBradesco, hoje),
  {},
  semSinais,
  perfil,
  hoje,
  { ref: escola, lido: {} },
);
t(
  "banco diferente do salvo = confira",
  confBanco.veredito === "confira" &&
    confBanco.motivos.join(" ").includes("Bradesco"),
);
const linhaReajuste = gerarLinhaBancaria(
  "341",
  f,
  92000,
  "1111111111111111111111111",
);
t(
  "reajuste pequeno de valor não alarma",
  avaliarBoleto(
    decodificarLinha(linhaReajuste, hoje),
    {},
    semSinais,
    perfil,
    hoje,
    { ref: escola, lido: {} },
  ).checagens.some((c) => c.texto.includes("perto do último")),
);
t(
  "fala videochamada = pedido",
  entenderFala("Fiz uma videochamada com o juiz e pediram um Pix")?.assunto ===
    "pedido",
);
t(
  "fala boleto da escola",
  entenderFala("Recebi um boleto da escola")?.boleto === "escola",
);
t(
  "fala ligação",
  entenderFala("Me ligaram dizendo que são do banco")?.assunto === "ligacao",
);
t("fala link", entenderFala("mandaram um link por SMS")?.assunto === "link");
t("fala sem assunto = null", entenderFala("bom dia") === null);
t(
  "fala pedindo dinheiro em casa = pedido",
  entenderFala("uma pessoa aqui em casa me pedindo dinheiro")?.assunto ===
    "pedido",
);
t(
  "fala emprestado = pedido",
  entenderFala("querem que eu deixe emprestado")?.assunto === "pedido",
);
const escolaConf = avaliarBoleto(
  decodificarLinha(linhaEscolaOk, hoje),
  {},
  semSinais,
  perfil,
  hoje,
  { ref: escola, lido: { beneficiario: "Outra Empresa LTDA" } },
);
t(
  "boleto com quem recebe diferente = frase única",
  escolaConf.veredito === "pare" &&
    escolaConf.titulo.includes("mudou quem recebe"),
);
console.log(`${ok} ok, ${fail} falhas`);
if (fail) process.exit(1);
