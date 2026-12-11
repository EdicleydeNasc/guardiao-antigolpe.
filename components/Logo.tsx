import { NOME_APP } from "@/lib/marca";

export function Simbolo({ tamanho = 32 }: { tamanho?: number }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 64 64"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="var(--color-violet-700)" />
      <path
        d="M32 10 L50 17 V31 C50 43 42 51 32 55 C22 51 14 43 14 31 V17 Z"
        fill="var(--color-violet-100)"
      />
      <circle
        cx="30"
        cy="30"
        r="8"
        fill="none"
        stroke="var(--color-violet-700)"
        strokeWidth="4"
      />
      <path
        d="M36 36 L42 42"
        stroke="var(--color-violet-700)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ tamanho = 32 }: { tamanho?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-bold text-violet-800">
      <Simbolo tamanho={tamanho} />
      <span className="text-xl tracking-tight">{NOME_APP}</span>
    </span>
  );
}
