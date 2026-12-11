// Só fala (speechSynthesis); não grava nem envia áudio.
export function vozDisponivel(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function lerEmVozAlta(texto: string): boolean {
  if (!vozDisponivel()) return false;
  const s = window.speechSynthesis;
  s.cancel();
  const u = new SpeechSynthesisUtterance(texto.replace(/[🟢🟡🔴✔✘]/gu, ""));
  u.lang = "pt-BR";
  u.rate = 0.9;
  const voz = s.getVoices().find((v) => v.lang.toLowerCase().startsWith("pt"));
  if (voz) u.voice = voz;
  s.speak(u);
  return true;
}

export function pararVoz() {
  if (vozDisponivel()) window.speechSynthesis.cancel();
}

/** Abre o pedido de ajuda (botão "Me ajude") de qualquer lugar do app. */
export function pedirAjuda() {
  window.dispatchEvent(new Event("guardiao:ajuda"));
}
