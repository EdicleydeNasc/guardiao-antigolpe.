// Endereços que imitam um site conhecido: letras trocadas e letras de outro alfabeto (UTS #39).

/** Decodifica um rótulo punycode (RFC 3492), ex.: "xn--ital-0qa" -> "itaú". */
export function punycodeDecode(rotulo: string): string {
  if (!rotulo.startsWith("xn--")) return rotulo;
  const entrada = rotulo.slice(4);
  const base = 36,
    tMin = 1,
    tMax = 26,
    skew = 38,
    damp = 700;
  const saida: number[] = [];
  let i = 0,
    n = 128,
    bias = 72;
  const ult = entrada.lastIndexOf("-");
  if (ult > 0) for (let j = 0; j < ult; j++) saida.push(entrada.charCodeAt(j));
  const adapt = (delta: number, num: number, first: boolean) => {
    delta = first ? Math.floor(delta / damp) : delta >> 1;
    delta += Math.floor(delta / num);
    let k = 0;
    while (delta > ((base - tMin) * tMax) >> 1) {
      delta = Math.floor(delta / (base - tMin));
      k += base;
    }
    return k + Math.floor(((base - tMin + 1) * delta) / (delta + skew));
  };
  for (let p = ult > 0 ? ult + 1 : 0; p < entrada.length;) {
    const oldi = i;
    for (let w = 1, k = base; ; k += base) {
      if (p >= entrada.length) return rotulo;
      const c = entrada.charCodeAt(p++);
      const d =
        c - 48 < 10
          ? c - 22
          : c - 65 < 26
            ? c - 65
            : c - 97 < 26
              ? c - 97
              : base;
      if (d >= base) return rotulo;
      i += d * w;
      const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
      if (d < t) break;
      w *= base - t;
    }
    bias = adapt(i - oldi, saida.length + 1, oldi === 0);
    n += Math.floor(i / (saida.length + 1));
    i %= saida.length + 1;
    saida.splice(i++, 0, n);
  }
  return String.fromCodePoint(...saida);
}

// Letras de outros alfabetos que parecem latinas (lista parcial, para a demonstração).
const CONFUSIVEIS: Record<string, string> = {
  а: "a",
  е: "e",
  о: "o",
  р: "p",
  с: "c",
  у: "y",
  х: "x",
  і: "i",
  ј: "j",
  ѕ: "s",
  ԁ: "d",
  һ: "h",
  ӏ: "l",
  к: "k",
  м: "m",
  т: "t",
  в: "b",
  н: "h",
  п: "n",
  α: "a",
  ο: "o",
  ρ: "p",
  ν: "v",
  ι: "i",
  κ: "k",
  τ: "t",
  υ: "u",
  ɡ: "g",
  ո: "n",
  ս: "u",
  օ: "o",
};
const TEM_OUTRO_ALFABETO = /[Ͱ-ϿЀ-ӿ԰-֏ɐ-ʯ]/;

/** "Esqueleto": a forma que o olho vê. Tira acentos, troca letras parecidas e pares enganosos. */
export function esqueleto(texto: string): string {
  let s = [...texto.toLowerCase()].map((c) => CONFUSIVEIS[c] ?? c).join("");
  s = s.normalize("NFD").replace(/[̀-ͯ]/g, "");
  return s
    .replace(/rn/g, "m")
    .replace(/vv/g, "w")
    .replace(/cl/g, "d")
    .replace(/0/g, "o")
    .replace(/1/g, "l")
    .replace(/[|!]/g, "l")
    .replace(/i/g, "l")
    .replace(/[-_]/g, "");
}

/** Distância de edição (Levenshtein), com troca de letras vizinhas contando 1. */
export function distancia(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [
    i,
    ...Array(b.length).fill(0),
  ]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

const SUFIXOS = [
  "com.br",
  "gov.br",
  "org.br",
  "net.br",
  "jus.br",
  "coop.br",
  "app.br",
];
/** Separa "internet.nubank.com.br" em nome "nubank" e terminação "com.br". */
export function nomeDoSite(host: string): { nome: string; terminacao: string } {
  const partes = host.split(".");
  const dois = partes.slice(-2).join(".");
  const terminacao = SUFIXOS.includes(dois) ? dois : partes.slice(-1)[0];
  const resto = host.slice(0, -(terminacao.length + 1)).split(".");
  return { nome: resto[resto.length - 1] ?? "", terminacao };
}

export interface Imitacao {
  parecidoCom: string;
  tipo:
    "outro_alfabeto" | "letra_trocada" | "terminacao_trocada" | "nome_embutido";
  explicacao: string;
  hostLegivel: string;
}

/** Compara o endereço com a lista de sites conhecidos (oficiais + os que a pessoa salvou). */
export function procurarImitacao(
  host: string,
  conhecidos: string[],
): Imitacao | null {
  const hostLegivel = host.split(".").map(punycodeDecode).join(".");
  if (conhecidos.some((c) => host === c || host.endsWith("." + c))) return null;
  const { nome, terminacao } = nomeDoSite(hostLegivel);
  const outroAlfabeto = TEM_OUTRO_ALFABETO.test(hostLegivel);
  for (const c of conhecidos) {
    const ref = nomeDoSite(c);
    if (ref.nome.length < 3) continue;
    if (outroAlfabeto && esqueleto(nome) === esqueleto(ref.nome))
      return {
        parecidoCom: c,
        tipo: "outro_alfabeto",
        hostLegivel,
        explicacao: `O endereço parece "${c}", mas usa letras de outro alfabeto que são iguais na tela (ataque homógrafo). Para o computador, é outro site: ${host}.`,
      };
    if (nome === ref.nome && terminacao !== ref.terminacao)
      return {
        parecidoCom: c,
        tipo: "terminacao_trocada",
        hostLegivel,
        explicacao: `O nome é igual ao de "${c}", mas a terminação mudou (".${terminacao}" em vez de ".${ref.terminacao}"). É outro site, de outro dono.`,
      };
    if (nome !== ref.nome) {
      // Distância só para nomes com 6+ letras: nomes curtos ("inter", "caixa") dariam alarmes falsos.
      const limite = ref.nome.length >= 9 ? 2 : ref.nome.length >= 6 ? 1 : 0;
      if (
        esqueleto(nome) === esqueleto(ref.nome) ||
        (limite > 0 && distancia(nome, ref.nome) <= limite)
      )
        return {
          parecidoCom: c,
          tipo: "letra_trocada",
          hostLegivel,
          explicacao: `O endereço "${hostLegivel}" é quase igual a "${c}", com letra trocada, a mais ou a menos (por exemplo "rn" no lugar de "m"). É o truque chamado typosquatting.`,
        };
      if (ref.nome.length >= 6 && esqueleto(nome).includes(esqueleto(ref.nome)))
        return {
          parecidoCom: c,
          tipo: "nome_embutido",
          hostLegivel,
          explicacao: `O endereço "${hostLegivel}" usa o nome de "${c}" com palavras a mais, mas não é esse site. Golpistas fazem isso para parecer oficial.`,
        };
    }
  }
  return null;
}
