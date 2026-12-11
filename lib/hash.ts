// HMAC-SHA256 de demonstração: em produção a chave fica no servidor (KMS/HSM).
export const CHAVE_DEMO = "CHAVE-DEMO-NAO-USAR-EM-PRODUCAO";
export const VERSAO_CHAVE = "demo-1";

export async function impressaoDigital(
  valor: string,
  chave = CHAVE_DEMO,
): Promise<string> {
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey(
    "raw",
    enc.encode(chave),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", k, enc.encode(valor));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Telefone em E.164 (+55 DDD número). */
export function telefoneE164(t: string): string {
  let d = t.replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("55") && (d.length === 12 || d.length === 13))
    return "+" + d;
  d = d.replace(/^0+/, "");
  return "+55" + d;
}

/** Site: só o domínio, em minúsculas e sem "www.". */
export const dominioNormalizado = (host: string) =>
  host
    .trim()
    .toLowerCase()
    .replace(/^www\./, "")
    .replace(/\.$/, "");
