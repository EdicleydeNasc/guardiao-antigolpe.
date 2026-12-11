"use client";
import { useState } from "react";
import type { ItemHistorico } from "@/lib/historico";
import { NOME_APP } from "@/lib/marca";
import { Dica } from "./ui";
import { DENUNCIAS_ATIVAS } from "@/lib/recursos";
import { calcularRoi, PREMISSAS_PADRAO, type Premissas } from "@/lib/roi";

const brl = (v: number) =>
  v.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
const num = (v: number) =>
  v.toLocaleString("pt-BR", { maximumFractionDigits: 0 });

export function AbaPainel({ itens }: { itens: ItemHistorico[] }) {
  const [p, setP] = useState<Premissas>(
    DENUNCIAS_ATIVAS
      ? PREMISSAS_PADRAO
      : { ...PREMISSAS_PADRAO, recompensa: 0 },
  );
  const r = calcularRoi(p);
  const campo = (
    k: keyof Premissas,
    rotulo: string,
    passo = 1,
    sufixo = "",
  ) => (
    <label className="block rounded-2xl bg-white border border-zinc-200 p-3">
      <span className="text-base font-semibold text-zinc-800">{rotulo}</span>
      <div className="mt-1 flex items-center gap-2">
        <input
          type="number"
          step={passo}
          min={0}
          value={p[k]}
          onChange={(e) => setP({ ...p, [k]: Number(e.target.value) })}
          className="w-full min-h-12 rounded-xl border border-zinc-300 px-3 text-lg text-zinc-900"
        />
        {sufixo && <span className="text-zinc-700">{sufixo}</span>}
      </div>
    </label>
  );
  return (
    <div>
      <div className="anima-entrar flex flex-wrap items-center gap-3">
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900">
          Painel da instituição
        </h2>
        <span className="rounded-md bg-amber-100 px-3 py-1 text-sm font-bold text-[var(--cor-confira)]">
          ⚠ DADOS SIMULADOS
        </span>
      </div>
      <p className="mt-2 text-lg text-zinc-700">
        Visão de uma cooperativa ou fintech que oferece o {NOME_APP} aos
        clientes. <b>Todos os números são simulação</b>, com premissas que você
        pode mudar.
      </p>
      <div className="mt-6 rounded-2xl bg-white p-4">
        <p className="text-lg font-bold text-zinc-900">
          Por que isto não é um chatbot (o que o ChatGPT não faz)
        </p>
        <ul className="mt-2 grid gap-2 sm:grid-cols-3 text-base text-zinc-800">
          <li className="relative group rounded-xl border border-zinc-200 p-3 pr-12">
            <Dica texto="O código do boleto tem dígitos de conferência (regra da Febraban). Se alguém mexe num número, a conta não fecha. É matemática, não palpite." />
            <b>🧮 Cálculo, não opinião.</b> Confere o boleto pelas regras da
            Febraban e compara com o boleto de confiança que o cliente já pagou.
            Mesmo boleto, mesmo resultado, sempre.
          </li>
          <li className="relative group rounded-xl border border-zinc-200 p-3 pr-12">
            <Dica texto="Pela plataforma de cobrança (CIP), o banco vê quem é o beneficiário real do boleto. Pelo DICT do Pix, vê o dono da chave. O ChatGPT não tem acesso a nada disso." />
            <b>🏦 Dados que só a instituição tem.</b> Quem é o beneficiário real
            do boleto e o dono da chave Pix. Com a cooperativa, o app mostra
            isso antes do pagamento.
          </li>
          <li className="relative group rounded-xl border border-zinc-200 p-3 pr-12">
            <Dica texto="Caso real: em outubro de 2026, um empresário de 72 anos perdeu R$ 324 mil numa audiência falsa com juiz e advogados feitos por IA. O rosto enganou; o pedido de Pix era o sinal." />
            <b>🙋 Confere o pedido, não o rosto.</b> Vídeo e voz podem ser
            feitos por IA. O pedido do golpe (Pix com pressa, taxa para liberar,
            segredo) muda pouco, e é isso que o app confere.
          </li>
        </ul>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <Kpi
          t="Golpes barrados por ano (simulado)"
          v={num(r.golpesBarrados)}
          dica="Quantas tentativas de golpe o app ajuda a parar num ano: clientes × % que recebem tentativa × % que o app ajuda a parar."
        />
        <Kpi
          t="Dinheiro que deixou de sair (simulado)"
          v={brl(r.valorProtegido)}
          destaque
          dica="Dinheiro que os clientes deixariam de perder: golpes barrados × perda média por golpe."
        />
        <Kpi
          t="Custo evitado pela instituição (simulado)"
          v={brl(r.custoEvitado)}
          dica="O que a instituição deixa de gastar: a parte das perdas que ela acaba reembolsando, mais o custo de atendimento de cada golpe."
        />
        <Kpi
          t="Retorno sobre o que paga (simulado)"
          v={`${r.roi.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}x`}
          dica="Para cada R$ 1 que a instituição paga pelo app, quantos reais ela economiza. Acima de 1x, o app se paga."
        />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Barra
          t={`Custo do ${NOME_APP} por ano`}
          v={r.custoAnual}
          max={Math.max(r.custoAnual, r.custoEvitado)}
          cor="bg-zinc-500"
          dica="Quanto a instituição paga por ano: preço por cliente por mês × 12 × número de clientes."
        />
        <Barra
          t="Custo evitado (reembolso + atendimento)"
          v={r.custoEvitado}
          max={Math.max(r.custoAnual, r.custoEvitado)}
          cor="bg-violet-700"
          dica="Quanto a instituição economiza por ano com menos reembolsos e menos atendimentos de golpe. Se esta barra é maior que a de cima, o app se paga."
        />
      </div>
      <h3 className="mt-6 text-xl font-bold text-zinc-900">
        Premissas (mude para testar)
      </h3>
      <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {campo("clientes", "Clientes protegidos", 1000)}
        {campo(
          "taxaTentativa",
          "Clientes que recebem tentativa de golpe por ano",
          1,
          "%",
        )}
        {campo(
          "taxaBloqueio",
          `Tentativas que o ${NOME_APP} ajuda a parar`,
          1,
          "%",
        )}
        {campo("perdaMedia", "Perda média por golpe (R$)", 50)}
        {campo(
          "parcelaInstituicao",
          "Parte da perda que a instituição acaba cobrindo",
          1,
          "%",
        )}
        {campo("custoAtendimento", "Custo de atendimento por golpe (R$)", 10)}
        {campo(
          "precoCliente",
          `Preço do ${NOME_APP} por cliente por mês (R$)`,
          0.1,
        )}
        {DENUNCIAS_ATIVAS &&
          campo("recompensa", "Recompensa por denúncia confirmada (R$)", 0.5)}
      </div>
      <p className="mt-3 text-sm text-zinc-600">
        Fonte da perda média padrão: fraude média no Pix de R$ 1.735 (O POVO+,
        24/07/2026, com dados do Banco Central). As demais premissas são
        hipóteses para a demonstração.
      </p>
      <div className="mt-6 rounded-2xl bg-white border border-zinc-200 p-4">
        <h3 className="text-xl font-bold text-zinc-900">
          Uso real nesta demonstração (deste aparelho)
        </h3>
        <p className="mt-1 text-lg text-zinc-800">
          {itens.length} verificações,{" "}
          {itens.filter((i) => i.veredito === "pare").length} golpes parados
          {DENUNCIAS_ATIVAS
            ? `, ${itens.filter((i) => i.denuncia === "suspeita").length} denúncias suspeitas e ${itens.filter((i) => i.denuncia === "confirmada").length} confirmadas`
            : ""}
          .
        </p>
      </div>
      <div className="mt-4 rounded-2xl bg-violet-50 border border-violet-200 p-4 text-lg text-zinc-800">
        <b>Receita do {NOME_APP} com essa instituição:</b>{" "}
        {brl(r.receitaGuardiao)} por ano
        {DENUNCIAS_ATIVAS
          ? `, das quais ${brl(r.custoRecompensas)} voltam para os clientes como recompensas por denúncias confirmadas`
          : ""}
        .
      </div>
    </div>
  );
}

function Kpi({
  t,
  v,
  destaque,
  dica,
}: {
  t: string;
  v: string;
  destaque?: boolean;
  dica: string;
}) {
  return (
    <div
      className={`relative group rounded-2xl p-4 pr-12 border ${destaque ? "bg-violet-700 border-violet-700 text-white" : "bg-white border-zinc-200 text-zinc-900"}`}
    >
      <p className="text-base font-semibold opacity-90">{t}</p>
      <p className="text-2xl sm:text-3xl font-bold whitespace-nowrap">{v}</p>
      <Dica texto={dica} claro={destaque} />
    </div>
  );
}
function Barra({
  t,
  v,
  max,
  cor,
  dica,
}: {
  t: string;
  v: number;
  max: number;
  cor: string;
  dica: string;
}) {
  return (
    <div className="relative group rounded-2xl bg-white border border-zinc-200 p-4 pr-12">
      <Dica texto={dica} />
      <div className="flex justify-between gap-2 text-lg text-zinc-900">
        <span>{t}</span>
        <b className="whitespace-nowrap">{brl(v)}</b>
      </div>
      <div className="mt-2 h-4 rounded-full bg-zinc-100">
        <div
          className={`h-4 rounded-full ${cor}`}
          style={{ width: `${max ? (v / max) * 100 : 0}%` }}
        />
      </div>
    </div>
  );
}
