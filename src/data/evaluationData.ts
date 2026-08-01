import { AdvisorEvaluation } from '../types';

export const initialEvaluations: AdvisorEvaluation[] = [
  {
    advisorId: 'adv-1',
    advisorName: 'Jorge Bryan Salas Guerrero',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
    branch: 'Los Reyes La Paz',
    monthlyGoal: 625000,
    salesDoneAmount: 580000,
    unitsGoal: 18,
    unitsDone: 15,
    funnel: {
      prospectos: 120,
      cotizaciones: 78,
      apartados: 24,
      ventas: 15,
    },
    financing: {
      contado: 4,
      ventoCredit: 6,
      galgo: 3,
      coppelPay: 1,
      otros: 1,
    },
    followup: {
      prospectosAtendidos: 120,
      seguimientosRealizados: 114,
      prospectosSinSeguimiento: 6,
      tiempoRespuestaMin: 12,
    },
    discipline: {
      puntualidad: true,
      asistencia: true,
      usoCrm: true,
      capturaClientes: true,
      ordenArea: true,
      uniforme: true,
    },
    operationalMetrics: {
      procesosCrm: 95,
      seguimientoLeads: 92,
      puntualidadPiso: 98,
      expedientesFacturas: 90,
      trabajoEquipoActitud: 95,
    },
    customerService: {
      encuestas: 14,
      calificacionPromedio: 4.9,
      quejas: 0,
      porcentajeSatisfechos: 98,
    },
    competencies: {
      cierreVentas: 92,
      negociacion: 88,
      atencionCliente: 95,
      seguimiento: 90,
      financiamiento: 86,
      conocimientoProducto: 94,
      trabajoEquipo: 90,
    },
    monthlyTrends: [
      { month: 'Feb', score: 85 },
      { month: 'Mar', score: 88 },
      { month: 'Abr', score: 90 },
      { month: 'May', score: 89 },
      { month: 'Jun', score: 93 },
      { month: 'Jul', score: 94 },
    ],
    daysSinceLastSale: 1,
    managerEvaluations: [
      {
        id: 'meval-1',
        rating: 10,
        comments: 'Excelente desempeño en el cierre de créditos VentoCredit y gran liderazgo en el piso de venta.',
        evaluatedBy: 'Leonardo Castrejón (Gerente General)',
        createdAt: '2026-07-28 10:30',
      },
    ],
  },
  {
    advisorId: 'adv-2',
    advisorName: 'Jesús Eduardo Guía Blanco',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250',
    branch: 'Los Reyes La Paz',
    monthlyGoal: 625000,
    salesDoneAmount: 490000,
    unitsGoal: 18,
    unitsDone: 12,
    funnel: {
      prospectos: 110,
      cotizaciones: 62,
      apartados: 18,
      ventas: 12,
    },
    financing: {
      contado: 5,
      ventoCredit: 4,
      galgo: 2,
      coppelPay: 1,
      otros: 0,
    },
    followup: {
      prospectosAtendidos: 110,
      seguimientosRealizados: 95,
      prospectosSinSeguimiento: 15,
      tiempoRespuestaMin: 28,
    },
    discipline: {
      puntualidad: true,
      asistencia: true,
      usoCrm: true,
      capturaClientes: false,
      ordenArea: true,
      uniforme: true,
    },
    operationalMetrics: {
      procesosCrm: 85,
      seguimientoLeads: 78,
      puntualidadPiso: 88,
      expedientesFacturas: 82,
      trabajoEquipoActitud: 85,
    },
    customerService: {
      encuestas: 11,
      calificacionPromedio: 4.5,
      quejas: 1,
      porcentajeSatisfechos: 90,
    },
    competencies: {
      cierreVentas: 80,
      negociacion: 82,
      atencionCliente: 85,
      seguimiento: 72,
      financiamiento: 78,
      conocimientoProducto: 88,
      trabajoEquipo: 85,
    },
    monthlyTrends: [
      { month: 'Feb', score: 78 },
      { month: 'Mar', score: 80 },
      { month: 'Abr', score: 82 },
      { month: 'May', score: 81 },
      { month: 'Jun', score: 84 },
      { month: 'Jul', score: 82 },
    ],
    daysSinceLastSale: 2,
    managerEvaluations: [
      {
        id: 'meval-2',
        rating: 8,
        comments: 'Buen ritmo de ventas. Se recomienda poner especial atención en el seguimiento constante de prospectos y captura en CRM.',
        evaluatedBy: 'Leonardo Castrejón (Gerente General)',
        createdAt: '2026-07-27 16:45',
      },
    ],
  },
];

// Helper to compute calculated scores and breakdown points for an advisor
export function calculateAdvisorScore(evalData: AdvisorEvaluation) {
  // 1. Goal compliance (35%)
  const goalPct = Math.min(100, (evalData.salesDoneAmount / Math.max(1, evalData.monthlyGoal)) * 100);
  const scoreGoal = (goalPct / 100) * 35;

  // 2. Conversion rate (15%)
  const conversionPct = (evalData.funnel.ventas / Math.max(1, evalData.funnel.prospectos)) * 100; // e.g. 12.5%
  // benchmark conversion ~15% = max points
  const scoreConversion = Math.min(15, (conversionPct / 15) * 15);

  // 3. Financing mix (10%) - higher credit mix is better for margin
  const totalFinanced = evalData.financing.ventoCredit + evalData.financing.galgo + evalData.financing.coppelPay;
  const totalSales = Math.max(1, evalData.funnel.ventas);
  const financingPct = (totalFinanced / totalSales) * 100;
  const scoreFinancing = Math.min(10, (financingPct / 60) * 10);

  // 4. Ticket Promedio (5%)
  const ticketPromedio = evalData.salesDoneAmount / Math.max(1, evalData.funnel.ventas);
  const targetTicket = 38000;
  const scoreTicket = Math.min(5, (ticketPromedio / targetTicket) * 5);

  // 5. Seguimiento Comercial (10%)
  const followupPct = (evalData.followup.seguimientosRealizados / Math.max(1, evalData.followup.prospectosAtendidos)) * 100;
  const scoreFollowup = (followupPct / 100) * 10;

  // 6. Disciplina / Evaluación Operativa (10%)
  let disciplinePct = 100;
  if (evalData.operationalMetrics) {
    const op = evalData.operationalMetrics;
    disciplinePct = Math.round((op.procesosCrm + op.seguimientoLeads + op.puntualidadPiso + op.expedientesFacturas + op.trabajoEquipoActitud) / 5);
  } else {
    const checklistValues = Object.values(evalData.discipline);
    const checkedCount = checklistValues.filter(Boolean).length;
    disciplinePct = (checkedCount / checklistValues.length) * 100;
  }
  const scoreDiscipline = (disciplinePct / 100) * 10;

  // 7. Atención al Cliente (10%)
  const customerServicePct = (evalData.customerService.calificacionPromedio / 5.0) * 100;
  const scoreCustomerService = (customerServicePct / 100) * 10;

  const totalScore = Math.round(
    scoreGoal +
    scoreConversion +
    scoreFinancing +
    scoreTicket +
    scoreFollowup +
    scoreDiscipline +
    scoreCustomerService
  );

  let category: 'Excelente' | 'Bueno' | 'Regular' | 'Requiere seguimiento' = 'Requiere seguimiento';
  let badgeBg = 'bg-rose-500/10 text-rose-700 border-rose-300';
  let badgeColor = '#EF4444';

  if (totalScore >= 90) {
    category = 'Excelente';
    badgeBg = 'bg-emerald-500/10 text-emerald-700 border-emerald-300';
    badgeColor = '#22C55E';
  } else if (totalScore >= 80) {
    category = 'Bueno';
    badgeBg = 'bg-amber-500/10 text-amber-700 border-amber-300';
    badgeColor = '#F59E0B';
  } else if (totalScore >= 70) {
    category = 'Regular';
    badgeBg = 'bg-orange-500/10 text-orange-700 border-orange-300';
    badgeColor = '#F97316';
  } else {
    category = 'Requiere seguimiento';
    badgeBg = 'bg-rose-500/10 text-rose-700 border-rose-300';
    badgeColor = '#EF4444';
  }

  // Alerts logic
  const alerts: string[] = [];
  if (goalPct < 70) {
    alerts.push(`Cumplimiento de meta crítico (${goalPct.toFixed(1)}% < 70%)`);
  }
  if (evalData.daysSinceLastSale > 3) {
    alerts.push(`Lleva ${evalData.daysSinceLastSale} días sin registrar ventas`);
  }
  if (evalData.followup.prospectosSinSeguimiento > 0) {
    alerts.push(`Tiene ${evalData.followup.prospectosSinSeguimiento} prospectos sin seguimiento`);
  }
  if (totalScore < 70) {
    alerts.push(`Calificación general en riesgo (${totalScore} pts < 70 pts)`);
  }

  return {
    totalScore,
    category,
    badgeBg,
    badgeColor,
    goalPct,
    conversionPct,
    ticketPromedio,
    disciplinePct,
    followupPct,
    customerServicePct,
    alerts,
    breakdown: {
      scoreGoal: Math.round(scoreGoal * 10) / 10,
      scoreConversion: Math.round(scoreConversion * 10) / 10,
      scoreFinancing: Math.round(scoreFinancing * 10) / 10,
      scoreTicket: Math.round(scoreTicket * 10) / 10,
      scoreFollowup: Math.round(scoreFollowup * 10) / 10,
      scoreDiscipline: Math.round(scoreDiscipline * 10) / 10,
      scoreCustomerService: Math.round(scoreCustomerService * 10) / 10,
    }
  };
}
