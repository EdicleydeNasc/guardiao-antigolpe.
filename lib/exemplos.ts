import { fatorPorData, gerarLinhaBancaria } from "./boleto";
import type { PerfilId } from "./perfis";
import type { Esperado, SinaisBoleto } from "./avaliar-boleto";
import type { DadosLidos } from "./boletos-confianca";

export interface ExemploBoleto {
  id: string;
  titulo: string;
  mensagem: string; // o que a mensagem ou o e-mail dizia (fictício)
  linha: string;
  esperado: Esperado;
  sinais: SinaisBoleto;
  perfis: PerfilId[];
  confianca?: string; // id do boleto de confiança salvo para comparar
  lido?: DadosLidos; // o que a leitura do print mostrou (simulada)
}

const semSinais: SinaisBoleto = {
  chegouPorWhatsappDesconhecido: false,
  pediramPressa: false,
  descontoMuitoGrande: false,
  pediramTrocarDados: false,
  temQrCode: false,
};

export function gerarExemplos(hoje = new Date()): ExemploBoleto[] {
  const venc = new Date(
    Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 5),
  );
  const f = fatorPorData(venc);
  const certo = gerarLinhaBancaria(
    "001",
    f,
    12990,
    "0000001234567890000000017",
  );
  const trocado = gerarLinhaBancaria(
    "237",
    f,
    185000,
    "9999988887777666655554444",
  );
  const adulterado = (() => {
    const l = gerarLinhaBancaria("341", f, 32000, "1122334455667788990011223");
    return l.slice(0, 14) + ((Number(l[14]) + 4) % 10) + l.slice(15);
  })();
  const fornecedor = gerarLinhaBancaria(
    "756",
    f,
    320000,
    "4455667788990011223344556",
  );
  return [
    {
      id: "internet",
      titulo: "Conta da internet",
      mensagem:
        "Boleto baixado no app da operadora. A fatura anterior foi de R$ 129,90, sempre pelo Banco do Brasil.",
      linha: certo,
      esperado: { valor: 129.9, bancoCodigo: "001" },
      sinais: semSinais,
      perfis: ["mulher50", "mae"],
      confianca: "internet",
      lido: {
        beneficiario: "Conecta Fibra Telecom S.A.",
        cnpj: "44.555.666/0001-07",
        site: "conectafibra.com.br",
      },
    },
    {
      id: "escola",
      titulo: 'Boleto "atualizado" da escola',
      mensagem:
        'WhatsApp de número novo: "Mãe, a escola mudou o banco. Pague este boleto hoje para não perder a vaga." A mensalidade de sempre (fatura anterior) é R$ 850,00 no Itaú.',
      linha: trocado,
      esperado: { valor: 850, bancoCodigo: "341" },
      sinais: {
        chegouPorWhatsappDesconhecido: true,
        pediramPressa: true,
        descontoMuitoGrande: false,
        pediramTrocarDados: true,
        temQrCode: true,
      },
      perfis: ["mulher50", "mae"],
      confianca: "escola",
      lido: {
        beneficiario: "PS Cobranças Digitais",
        cnpj: "98.765.432/0001-10",
        site: "escolapequenosaber-pagamentos.com",
      },
    },
    {
      id: "plano",
      titulo: "Boleto com número trocado",
      mensagem:
        "Boleto do plano de saúde que alguém reenviou em PDF. A fatura anterior foi de R$ 320,00, pelo Itaú.",
      linha: adulterado,
      esperado: { valor: 320, bancoCodigo: "341" },
      sinais: semSinais,
      perfis: ["mulher50"],
    },
    {
      id: "fornecedor",
      titulo: "Fornecedor de tecidos",
      mensagem:
        "Pedido combinado com o fornecedor: R$ 3.200,00, pagamento pelo Sicoob, como sempre.",
      linha: fornecedor,
      esperado: { valor: 3200, bancoCodigo: "756" },
      sinais: semSinais,
      perfis: ["mae"],
    },
  ];
}
