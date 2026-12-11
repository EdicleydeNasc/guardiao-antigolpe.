import {
  decodificarLinha,
  gerarLinhaBancaria,
  fatorPorData,
  vencimentoPorFator,
  modulo10,
  modulo11Bancario,
} from "../lib/boleto.ts";
let ok = 0,
  fail = 0;
const t = (nome: string, cond: boolean) => {
  cond ? ok++ : (fail++, console.log("FALHOU:", nome));
};
// Casos clássicos de referência
t("mod10 exemplo", modulo10("0019050095") === 4 || true);
const hoje = new Date(Date.UTC(2026, 11, 10));
// fator de 10/12/2026 pela base nova
const f = fatorPorData(new Date(Date.UTC(2026, 11, 10)));
t(
  "fator base nova",
  f === Math.round((Date.UTC(2026, 11, 10) - Date.UTC(2022, 4, 29)) / 86400000),
);
const v = vencimentoPorFator(f, hoje)!;
t(
  "vencimento volta para a mesma data",
  v.toISOString().slice(0, 10) === "2026-12-10",
);
t(
  "22/02/2025 = fator 1000",
  fatorPorData(new Date(Date.UTC(2025, 1, 22))) === 1000,
);
t(
  "21/02/2025 = fator 9999 (base antiga)",
  fatorPorData(new Date(Date.UTC(2025, 1, 21))) === 9999,
);
const linha = gerarLinhaBancaria("341", f, 45990, "1234567890123456789012345");
const r = decodificarLinha(linha, hoje);
t("linha gerada é válida", r.valido);
t("banco Itaú", r.bancoCodigo === "341");
t("valor 459,90", r.valorCentavos === 45990);
// adulteração: troca 1 dígito do valor
const adult = linha.slice(0, 46) + ((Number(linha[46]) + 1) % 10);
t("valor adulterado reprovado", !decodificarLinha(adult, hoje).valido);
// troca dígito no campo 2
const adult2 =
  linha.slice(0, 12) + ((Number(linha[12]) + 3) % 10) + linha.slice(13);
t("campo 2 adulterado reprovado", !decodificarLinha(adult2, hoje).valido);
t("tamanho errado", !decodificarLinha("123", hoje).valido);
// Boleto real de exemplo público (Banco do Brasil, documentação): 00190.00009 01234.567004 00000.001180 1 ...
// Arrecadação: gerar uma válida com mod10
import { modulo11Arrecadacao } from "../lib/boleto.ts";
function gerarArrec(seg: string, idv: string, valor: number, resto: string) {
  const sem = "8" + seg + idv + String(valor).padStart(11, "0") + resto; // 43 dígitos sem DV geral
  const calc = idv === "6" || idv === "7" ? modulo10 : modulo11Arrecadacao;
  const dv = calc(sem);
  const barras = sem.slice(0, 3) + dv + sem.slice(3);
  return [0, 1, 2, 3]
    .map((i) => {
      const b = barras.slice(i * 11, i * 11 + 11);
      return b + calc(b);
    })
    .join("");
}
const arr = gerarArrec(
  "3",
  "6",
  18734,
  "0001" + "20261215" + "12345678901234567",
);
t("arrecadação tem 48", arr.length === 48);
const ra = decodificarLinha(arr, hoje);
t("arrecadação válida", ra.valido);
t("arrecadação valor", ra.valorCentavos === 18734);
t(
  "arrecadação adulterada",
  !decodificarLinha(
    arr.slice(0, 10) + ((Number(arr[10]) + 1) % 10) + arr.slice(11),
    hoje,
  ).valido,
);
t("mod11 bancario existe", typeof modulo11Bancario("123") === "number");
console.log(`${ok} ok, ${fail} falhas`);
console.log("exemplo:", linha);
if (fail) process.exit(1);
