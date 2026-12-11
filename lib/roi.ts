// Valores padrão são hipóteses, exceto a perda média (BC via O POVO+, 24/07/2026).
export interface Premissas {
  clientes: number;
  taxaTentativa: number; // % ao ano
  taxaBloqueio: number; // %
  perdaMedia: number; // R$
  parcelaInstituicao: number; // %
  custoAtendimento: number; // R$
  precoCliente: number; // R$ por mês
  recompensa: number; // R$ por denúncia confirmada
}
export const PREMISSAS_PADRAO: Premissas = {
  clientes: 50000,
  taxaTentativa: 8,
  taxaBloqueio: 30,
  perdaMedia: 1735,
  parcelaInstituicao: 30,
  custoAtendimento: 60,
  precoCliente: 0.9,
  recompensa: 2,
};
export function calcularRoi(p: Premissas) {
  const tentativas = p.clientes * (p.taxaTentativa / 100);
  const golpesBarrados = tentativas * (p.taxaBloqueio / 100);
  const valorProtegido = golpesBarrados * p.perdaMedia;
  const custoEvitado =
    golpesBarrados *
    (p.perdaMedia * (p.parcelaInstituicao / 100) + p.custoAtendimento);
  const denunciasConfirmadas = golpesBarrados * 0.5; // hipótese: metade dos golpes barrados vira denúncia confirmada
  const custoRecompensas = denunciasConfirmadas * p.recompensa;
  const receitaGuardiao = p.clientes * p.precoCliente * 12;
  const custoAnual = receitaGuardiao + custoRecompensas;
  const roi = custoAnual ? custoEvitado / custoAnual : 0;
  return {
    tentativas,
    golpesBarrados,
    valorProtegido,
    custoEvitado,
    denunciasConfirmadas,
    custoRecompensas,
    receitaGuardiao,
    custoAnual,
    roi,
  };
}
