// Decodificador de linha digitável (regras Febraban).

export type TipoBoleto = "bancario" | "arrecadacao";

export interface ResultadoBoleto {
  valido: boolean;
  tipo?: TipoBoleto;
  erros: string[];
  bancoCodigo?: string;
  bancoNome?: string;
  valorCentavos?: number;
  vencimento?: Date | null;
  segmento?: string;
  codigoBarras?: string;
}

// Lista offline e parcial de bancos (código Febraban/Compe).
export const BANCOS: Record<string, string> = {
  "001": "Banco do Brasil",
  "004": "Banco do Nordeste",
  "033": "Santander",
  "041": "Banrisul",
  "070": "BRB",
  "077": "Banco Inter",
  "104": "Caixa Econômica Federal",
  "136": "Unicred",
  "197": "Stone",
  "208": "BTG Pactual",
  "212": "Banco Original",
  "237": "Bradesco",
  "260": "Nu Pagamentos (Nubank)",
  "290": "PagSeguro",
  "323": "Mercado Pago",
  "336": "C6 Bank",
  "341": "Itaú Unibanco",
  "380": "PicPay",
  "403": "Cora",
  "422": "Safra",
  "655": "Votorantim",
  "748": "Sicredi",
  "756": "Sicoob",
};

export const SEGMENTOS: Record<string, string> = {
  "1": "Prefeitura",
  "2": "Saneamento (água e esgoto)",
  "3": "Energia elétrica e gás",
  "4": "Telecomunicações",
  "5": "Órgão do governo",
  "6": "Carnês e assemelhados",
  "7": "Multa de trânsito",
  "9": "Uso exclusivo do banco",
};

export function soDigitos(s: string): string {
  return (s || "").replace(/\D/g, "");
}

// Módulo 10: pesos 2,1,2,1... da direita para a esquerda; soma os algarismos dos produtos.
export function modulo10(num: string): number {
  let soma = 0;
  let peso = 2;
  for (let i = num.length - 1; i >= 0; i--) {
    let p = Number(num[i]) * peso;
    if (p > 9) p = Math.floor(p / 10) + (p % 10);
    soma += p;
    peso = peso === 2 ? 1 : 2;
  }
  return (10 - (soma % 10)) % 10;
}

// Módulo 11 do boleto bancário: pesos 2 a 9; resultado 0, 10 ou 11 vira 1.
export function modulo11Bancario(num: string): number {
  let soma = 0;
  let peso = 2;
  for (let i = num.length - 1; i >= 0; i--) {
    soma += Number(num[i]) * peso;
    peso = peso === 9 ? 2 : peso + 1;
  }
  const dv = 11 - (soma % 11);
  return dv === 0 || dv === 10 || dv === 11 ? 1 : dv;
}

// Módulo 11 da arrecadação: resto 0 ou 1 vira 0; resto 10 vira 1.
export function modulo11Arrecadacao(num: string): number {
  let soma = 0;
  let peso = 2;
  for (let i = num.length - 1; i >= 0; i--) {
    soma += Number(num[i]) * peso;
    peso = peso === 9 ? 2 : peso + 1;
  }
  const resto = soma % 11;
  if (resto === 0 || resto === 1) return 0;
  if (resto === 10) return 1;
  return 11 - resto;
}

const DIA = 86400000;
const utc = (a: number, m: number, d: number) => Date.UTC(a, m - 1, d);
// Base antiga: 07/10/1997. Desde 22/02/2025 o fator recomeçou em 1000 (base nova 29/05/2022).
const BASE_ANTIGA = utc(1997, 10, 7);
const BASE_NOVA = utc(2022, 5, 29);

export function vencimentoPorFator(
  fator: number,
  hoje: Date = new Date(),
): Date | null {
  if (!fator) return null; // fator 0000 = sem vencimento
  const antiga = BASE_ANTIGA + fator * DIA;
  const nova = BASE_NOVA + fator * DIA;
  const ref = utc(hoje.getFullYear(), hoje.getMonth() + 1, hoje.getDate());
  const escolhida =
    Math.abs(nova - ref) < Math.abs(antiga - ref) ? nova : antiga;
  return new Date(escolhida);
}

export function fatorPorData(data: Date): number {
  const ms = utc(
    data.getUTCFullYear(),
    data.getUTCMonth() + 1,
    data.getUTCDate(),
  );
  const desdeNova = Math.round((ms - BASE_NOVA) / DIA);
  if (desdeNova >= 1000 && ms >= utc(2025, 2, 22)) return desdeNova;
  return Math.round((ms - BASE_ANTIGA) / DIA);
}

function decodificarBancario(d: string, hoje: Date): ResultadoBoleto {
  const erros: string[] = [];
  const c1 = d.slice(0, 9),
    dv1 = Number(d[9]);
  const c2 = d.slice(10, 20),
    dv2 = Number(d[20]);
  const c3 = d.slice(21, 31),
    dv3 = Number(d[31]);
  if (modulo10(c1) !== dv1)
    erros.push(
      "O 1º bloco de números não confere (dígito verificador errado).",
    );
  if (modulo10(c2) !== dv2)
    erros.push(
      "O 2º bloco de números não confere (dígito verificador errado).",
    );
  if (modulo10(c3) !== dv3)
    erros.push(
      "O 3º bloco de números não confere (dígito verificador errado).",
    );

  const banco = d.slice(0, 3);
  const moeda = d[3];
  const dvGeral = d[32];
  const fator = d.slice(33, 37);
  const valor = d.slice(37, 47);
  const campoLivre = d.slice(4, 9) + c2 + c3;
  const barras = banco + moeda + dvGeral + fator + valor + campoLivre;
  const semDv = barras.slice(0, 4) + barras.slice(5);
  if (modulo11Bancario(semDv) !== Number(dvGeral))
    erros.push(
      "O dígito geral do boleto não confere. Pode ter sido digitado errado ou adulterado.",
    );
  if (moeda !== "9") erros.push("O código de moeda não é Real (9).");

  return {
    valido: erros.length === 0,
    tipo: "bancario",
    erros,
    bancoCodigo: banco,
    bancoNome: BANCOS[banco] || "Banco não identificado na lista offline",
    valorCentavos: Number(valor),
    vencimento: vencimentoPorFator(Number(fator), hoje),
    codigoBarras: barras,
  };
}

function decodificarArrecadacao(d: string): ResultadoBoleto {
  const erros: string[] = [];
  const blocos = [0, 1, 2, 3].map((i) => d.slice(i * 12, i * 12 + 12));
  const idValor = d[2];
  const usaMod10 = idValor === "6" || idValor === "7";
  const calc = usaMod10 ? modulo10 : modulo11Arrecadacao;
  blocos.forEach((b, i) => {
    if (calc(b.slice(0, 11)) !== Number(b[11]))
      erros.push(`O bloco ${i + 1} não confere (dígito verificador errado).`);
  });
  const barras = blocos.map((b) => b.slice(0, 11)).join("");
  const dvGeral = Number(barras[3]);
  if (calc(barras.slice(0, 3) + barras.slice(4)) !== dvGeral)
    erros.push(
      "O dígito geral não confere. Pode ter sido digitado errado ou adulterado.",
    );
  if (!["6", "7", "8", "9"].includes(idValor))
    erros.push("Identificador de valor inválido.");
  const valorReal = idValor === "6" || idValor === "8";
  return {
    valido: erros.length === 0,
    tipo: "arrecadacao",
    erros,
    segmento: SEGMENTOS[barras[1]] || "Segmento desconhecido",
    valorCentavos: valorReal ? Number(barras.slice(4, 15)) : undefined,
    vencimento: null,
    codigoBarras: barras,
  };
}

export function decodificarLinha(
  entrada: string,
  hoje: Date = new Date(),
): ResultadoBoleto {
  const d = soDigitos(entrada);
  if (d.length === 47) return decodificarBancario(d, hoje);
  if (d.length === 48 && d[0] === "8") return decodificarArrecadacao(d);
  return {
    valido: false,
    erros: [
      d.length === 0
        ? "Cole os números do boleto."
        : `O boleto tem ${d.length} números. Boleto de banco tem 47 e conta de consumo tem 48. Confira se copiou tudo.`,
    ],
  };
}

// Gera uma linha digitável válida (usado só para criar exemplos fictícios).
export function gerarLinhaBancaria(
  banco: string,
  fator: number,
  valorCentavos: number,
  campoLivre: string,
): string {
  const fatorS = String(fator).padStart(4, "0");
  const valorS = String(valorCentavos).padStart(10, "0");
  const semDv = banco + "9" + fatorS + valorS + campoLivre;
  const dv = modulo11Bancario(semDv);
  const c1 = banco + "9" + campoLivre.slice(0, 5);
  const c2 = campoLivre.slice(5, 15);
  const c3 = campoLivre.slice(15, 25);
  return `${c1}${modulo10(c1)}${c2}${modulo10(c2)}${c3}${modulo10(c3)}${dv}${fatorS}${valorS}`;
}

export function formatarLinha(d: string): string {
  if (d.length !== 47) return d;
  return `${d.slice(0, 5)}.${d.slice(5, 10)} ${d.slice(10, 15)}.${d.slice(15, 21)} ${d.slice(21, 26)}.${d.slice(26, 32)} ${d[32]} ${d.slice(33)}`;
}
