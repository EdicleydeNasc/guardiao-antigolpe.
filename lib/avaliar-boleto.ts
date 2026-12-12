import type { ResultadoBoleto } from "./boleto";
import type { Perfil } from "./perfis";
import type { Avaliacao, Checagem } from "./tipos";
import {
  compararComConfianca,
  type BoletoConfianca,
  type DadosLidos,
} from "./boletos-confianca.ts";

export interface Esperado {
  valor?: number; // em reais: valor da fatura anterior ou do valor combinado
  bancoCodigo?: string; // banco que a empresa costuma usar
}
export interface SinaisBoleto {
  chegouPorWhatsappDesconhecido: boolean;
  pediramPressa: boolean;
  descontoMuitoGrande: boolean;
  pediramTrocarDados: boolean;
  temQrCode: boolean;
}

const brl = (c: number) =>
  (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const DIAS_VENCIMENTO_ESTRANHO = 120;

const ORIGEM_BOLETO =
  "🧮 Conta feita pelas regras da Febraban (dígitos verificadores, banco, valor e vencimento). O mesmo boleto sempre dá o mesmo resultado: é cálculo, não é opinião de IA.";

export interface ComparacaoConfianca {
  ref: BoletoConfianca;
  lido: DadosLidos;
}

export function avaliarBoleto(
  r: ResultadoBoleto,
  esp: Esperado,
  s: SinaisBoleto,
  perfil: Perfil,
  hoje = new Date(),
  conf?: ComparacaoConfianca,
): Avaliacao {
  const pare: string[] = [];
  const confira: string[] = [];
  const passos: string[] = [];
  const checagens: Checagem[] = [];

  // 1. Dígitos verificadores (regras Febraban)
  checagens.push({
    texto: r.valido
      ? "Números do boleto: todos os dígitos conferem"
      : "Números do boleto: a conta não fecha",
    ok: r.valido,
  });
  if (!r.valido) pare.push(...r.erros);

  // 2a. Boleto de confiança
  let mudouQuemRecebe = false;
  if (conf && r.valido) {
    const c = compararComConfianca(
      conf.ref,
      {
        bancoCodigo: r.bancoCodigo,
        bancoNome: r.bancoNome,
        valor: r.valorCentavos ? r.valorCentavos / 100 : undefined,
      },
      conf.lido,
    );
    const quando = `o boleto de ${conf.ref.empresa} que você salvou em ${conf.ref.salvoEm}`;
    for (const m of c.mudou)
      checagens.push({
        texto: `Comparado com o boleto salvo. ${m.texto}`,
        ok: false,
      });
    if (c.mudou.some((m) => m.grave)) mudouQuemRecebe = true;
    if (c.mudou.length) {
      const lista = c.mudou.map((m) => m.texto).join(". ");
      (c.mudou.some((m) => m.grave) ? pare : confira).push(
        `Comparei com ${quando}, e mudou: ${lista}.`,
      );
    }
    for (const i of c.igual)
      checagens.push({ texto: `Comparado com o boleto salvo. ${i}`, ok: true });
    if (!c.mudou.length)
      checagens.push({
        texto: `Boleto de confiança: nada mudou em relação a ${quando}`,
        ok: true,
      });
  }

  // 2. Banco emissor x banco que a empresa costuma usar
  if (!conf && r.valido && r.tipo === "bancario") {
    if (esp.bancoCodigo) {
      const bate = r.bancoCodigo === esp.bancoCodigo;
      checagens.push({
        texto: `Banco emissor: ${r.bancoNome}${bate ? ", o mesmo de sempre" : ", diferente do de sempre"}`,
        ok: bate,
      });
      if (!bate)
        confira.push(
          `O boleto é do banco ${r.bancoNome}, diferente do banco que essa empresa costuma usar. Golpistas trocam o boleto por um de outro banco.`,
        );
    } else
      checagens.push({
        texto: `Banco emissor: ${r.bancoNome} (você não informou o banco de sempre)`,
        ok: null,
      });
  }

  // 3. Valor x fatura anterior ou valor combinado
  if (!conf && r.valido && r.valorCentavos !== undefined) {
    if (r.valorCentavos === 0) {
      checagens.push({
        texto: "Valor: o boleto não traz valor gravado",
        ok: null,
      });
      confira.push(
        "O boleto não tem valor gravado. Você vai digitar o valor no banco: confira com atenção.",
      );
    } else if (esp.valor) {
      const esperadoC = Math.round(esp.valor * 100);
      const bate = Math.abs(r.valorCentavos - esperadoC) <= 1;
      checagens.push({
        texto: `Valor: ${brl(r.valorCentavos)}${bate ? ", igual ao da fatura anterior" : `, mas a fatura anterior era ${brl(esperadoC)}`}`,
        ok: bate,
      });
      if (!bate)
        pare.push(
          `O boleto cobra ${brl(r.valorCentavos)}, mas a fatura anterior ou o valor combinado era ${brl(esperadoC)}.`,
        );
    } else
      checagens.push({
        texto: `Valor: ${brl(r.valorCentavos)} (você não informou a fatura anterior)`,
        ok: null,
      });
  }

  // 4. Vencimento faz sentido?
  if (r.valido && r.vencimento) {
    const dias = Math.floor(
      (r.vencimento.getTime() -
        Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())) /
        86400000,
    );
    const data = r.vencimento.toLocaleDateString("pt-BR", { timeZone: "UTC" });
    if (dias < 0) {
      checagens.push({ texto: `Vencimento: ${data}, já venceu`, ok: false });
      confira.push(
        `Esse boleto venceu há ${-dias} dia(s). Pode ter juros, ou ser um boleto antigo reaproveitado.`,
      );
    } else if (dias > DIAS_VENCIMENTO_ESTRANHO) {
      checagens.push({
        texto: `Vencimento: ${data}, muito distante`,
        ok: false,
      });
      confira.push(
        `O vencimento é daqui a ${dias} dias. Isso é incomum para uma conta mensal.`,
      );
    } else
      checagens.push({ texto: `Vencimento: ${data}, faz sentido`, ok: true });
  }

  // 5. Sinais da conversa
  if (s.pediramTrocarDados)
    pare.push(
      "Disseram que o banco ou o boleto mudou. Esse é o golpe mais comum do boleto falso.",
    );
  if (s.chegouPorWhatsappDesconhecido)
    confira.push("O boleto chegou por um número que você não conhece.");
  if (s.pediramPressa)
    confira.push(
      "Pediram pressa. Golpista usa urgência para você não conferir.",
    );
  if (s.descontoMuitoGrande)
    confira.push("O desconto é bom demais para ser verdade.");
  if (s.temQrCode) {
    confira.push(
      "O boleto tem QR Code. Pagar pelo QR Code funciona como um Pix: o dinheiro cai na hora, sem o prazo de compensação do boleto comum, e é mais difícil de recuperar.",
    );
    passos.push(
      "Se for pagar pelo QR Code, leia o nome de quem recebe na tela do Pix antes de confirmar.",
    );
  }

  // 6. O que NÃO conseguimos ver
  if (!conf?.lido.beneficiario)
    checagens.push({
      texto: "Nome de quem recebe (beneficiário): só o app do seu banco mostra",
      ok: null,
    });

  const valorReais = (r.valorCentavos ?? 0) / 100;
  if (r.valido && valorReais > perfil.limiteConfirmacao) {
    passos.push(
      `O valor passa do seu limite de ${brl(perfil.limiteConfirmacao * 100)}. Peça para ${perfil.pessoaConfianca} confirmar antes.`,
    );
  }
  passos.push(
    "No app do seu banco, antes de confirmar, leia o NOME de quem vai receber. Se não for a empresa que você conhece, não pague.",
  );

  if (pare.length) {
    passos.unshift(
      "Não pague. Fale com a empresa por um telefone que você já tinha, nunca pelo número da mensagem.",
    );
    return {
      veredito: "pare",
      titulo: mudouQuemRecebe
        ? "Este boleto não é igual ao que você pagou antes: mudou quem recebe."
        : "Pare. Não pague este boleto.",
      motivos: [...pare, ...confira],
      passos,
      checagens,
      origem: ORIGEM_BOLETO,
    };
  }
  if (confira.length || valorReais > perfil.limiteConfirmacao) {
    return {
      veredito: "confira",
      titulo: "Confira antes de pagar.",
      motivos: confira.length
        ? confira
        : [
            "Os números do boleto estão certos, mas o valor é alto para o seu perfil.",
          ],
      passos,
      checagens,
      origem: ORIGEM_BOLETO,
    };
  }
  return {
    veredito: "sem_sinais",
    titulo:
      "Não achamos sinais de golpe. Confira o nome do beneficiário no app do banco antes de pagar.",
    motivos: [
      "Os números conferem e batem com o que você esperava.",
      "Atenção: um boleto de golpe também pode ter todos os números certos. Este resultado não é uma ordem de pagar.",
    ],
    passos,
    checagens,
    origem: ORIGEM_BOLETO,
  };
}
