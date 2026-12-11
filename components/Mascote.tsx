export function Mascote({
  humor = "calma",
  tamanho = 88,
}: {
  humor?: "calma" | "alerta" | "feliz";
  tamanho?: number;
}) {
  const olho = humor === "alerta" ? 7 : 6;
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      <ellipse cx="50" cy="92" rx="26" ry="5" fill="#000" opacity=".12" />
      <path
        d="M22 40 Q22 14 50 14 Q78 14 78 40 L78 70 Q78 88 50 88 Q22 88 22 70 Z"
        fill="var(--color-violet-700)"
      />
      <path
        d="M30 60 Q50 92 70 60 Q70 84 50 86 Q30 84 30 60Z"
        fill="var(--color-violet-200)"
      />
      <path
        d="M22 26 L30 34 L24 38Z M78 26 L70 34 L76 38Z"
        fill="var(--color-violet-900)"
      />
      <circle cx="38" cy="42" r="13" fill="#fff" />
      <circle cx="62" cy="42" r="13" fill="#fff" />
      <circle cx="38" cy="43" r={olho} fill="#1d1336" />
      <circle cx="62" cy="43" r={olho} fill="#1d1336" />
      <circle cx="40" cy="40" r="2" fill="#fff" />
      <circle cx="64" cy="40" r="2" fill="#fff" />
      <path d="M46 52 L54 52 L50 59Z" fill="#f4a72c" />
      {humor === "feliz" && (
        <path
          d="M33 30 Q38 26 43 30 M57 30 Q62 26 67 30"
          stroke="#1d1336"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
      )}
      {humor === "alerta" && (
        <path
          d="M31 27 L45 32 M69 27 L55 32"
          stroke="#1d1336"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
