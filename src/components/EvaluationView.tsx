import React, { useState, useMemo } from 'react';
import { Advisor, Transaction, AdvisorEvaluation, OperationalChecklist, OperationalAspects } from '../types';
import { initialEvaluations, calculateAdvisorScore } from '../data/evaluationData';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
} from 'recharts';

interface EvaluationViewProps {
  advisors: Advisor[];
  transactions?: Transaction[];
}

export const EvaluationView: React.FC<EvaluationViewProps> = ({ advisors, transactions }) => {
  const [evaluations, setEvaluations] = useState<AdvisorEvaluation[]>(initialEvaluations);

  // Manager Evaluation form state (Leonardo Castrejón - Gerente General)
  const [managerRating, setManagerRating] = useState<number>(10);
  const [managerComments, setManagerComments] = useState<string>('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Filter States
  const [selectedBranch, setSelectedBranch] = useState<string>('Los Reyes La Paz');
  const [selectedAdvisorId, setSelectedAdvisorId] = useState<string>('Todos');
  const [selectedMonth, setSelectedMonth] = useState<string>('Julio');
  const [selectedYear, setSelectedYear] = useState<string>('2026');
  const [selectedFinancingType, setSelectedFinancingType] = useState<string>('Todos');

  // Operational Aspects view mode state: 'both' (side-by-side) or 'single'
  const [operationalViewMode, setOperationalViewMode] = useState<'both' | 'single'>('both');

  // Toggle checklist item live for an advisor
  const handleToggleChecklist = (advisorId: string, itemKey: keyof OperationalChecklist) => {
    setEvaluations((prev) =>
      prev.map((ev) => {
        if (ev.advisorId === advisorId) {
          return {
            ...ev,
            discipline: {
              ...ev.discipline,
              [itemKey]: !ev.discipline[itemKey],
            },
          };
        }
        return ev;
      })
    );
  };

  // Update specific operational metric for an advisor
  const handleUpdateOperationalMetric = (
    advisorId: string,
    aspectKey: keyof OperationalAspects,
    val: number
  ) => {
    const clamped = Math.max(0, Math.min(100, isNaN(val) ? 0 : Math.round(val)));
    setEvaluations((prev) =>
      prev.map((ev) => {
        if (ev.advisorId === advisorId) {
          const currentOp = ev.operationalMetrics || {
            procesosCrm: 90,
            seguimientoLeads: 90,
            puntualidadPiso: 90,
            expedientesFacturas: 90,
            trabajoEquipoActitud: 90,
          };
          return {
            ...ev,
            operationalMetrics: {
              ...currentOp,
              [aspectKey]: clamped,
            },
          };
        }
        return ev;
      })
    );
  };

  // Save General Manager Evaluation
  const handleSaveManagerEvaluation = (advisorId: string) => {
    if (!managerComments.trim()) return;

    const nowStr = new Date().toLocaleString('es-MX', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newRecord = {
      id: `meval-${Date.now()}`,
      rating: managerRating,
      comments: managerComments.trim(),
      evaluatedBy: 'Leonardo Castrejón (Gerente General)',
      createdAt: nowStr,
    };

    setEvaluations((prev) =>
      prev.map((ev) => {
        if (ev.advisorId === advisorId) {
          return {
            ...ev,
            managerEvaluations: [newRecord, ...(ev.managerEvaluations || [])],
          };
        }
        return ev;
      })
    );

    setManagerComments('');
    const targetName = evaluations.find((e) => e.advisorId === advisorId)?.advisorName || 'el asesor';
    setSaveSuccessMsg(`Evaluación registrada con éxito para ${targetName}`);
    setTimeout(() => {
      setSaveSuccessMsg(null);
    }, 4500);
  };

  // Filtered Evaluations
  const filteredEvaluations = useMemo(() => {
    return evaluations.filter((ev) => {
      const matchBranch = selectedBranch === 'Todas' || ev.branch === selectedBranch;
      const matchAdvisor = selectedAdvisorId === 'Todos' || ev.advisorId === selectedAdvisorId;
      return matchBranch && matchAdvisor;
    });
  }, [evaluations, selectedBranch, selectedAdvisorId]);

  // Evaluated & Ranked list
  const rankedEvaluations = useMemo(() => {
    return filteredEvaluations
      .map((ev) => {
        let updatedEv = { ...ev };

        if (transactions) {
          const advTx = transactions.filter(
            (t) =>
              t.advisorId === ev.advisorId ||
              t.advisorName.toLowerCase().includes(ev.advisorName.toLowerCase().split(' ')[0])
          );
          const actualSales = advTx.reduce((sum, t) => sum + t.amount, 0);
          const actualUnits = advTx.length;

          updatedEv = {
            ...updatedEv,
            salesDoneAmount: actualSales,
            unitsDone: actualUnits,
            funnel: {
              ...updatedEv.funnel,
              ventas: actualUnits,
            },
          };
        }

        const stats = calculateAdvisorScore(updatedEv);
        return {
          ...updatedEv,
          stats,
        };
      })
      .sort((a, b) => b.stats.totalScore - a.stats.totalScore);
  }, [filteredEvaluations, transactions]);

  // Currently focused advisor (if single advisor selected or top ranked)
  const currentAdvisorEval = useMemo(() => {
    if (selectedAdvisorId !== 'Todos') {
      const found = rankedEvaluations.find((e) => e.advisorId === selectedAdvisorId);
      if (found) return found;
    }
    return rankedEvaluations[0] || null;
  }, [rankedEvaluations, selectedAdvisorId]);

  // Combined Team Aggregates if "Todos" selected
  const teamStats = useMemo(() => {
    if (rankedEvaluations.length === 0) return null;

    const totalGoal = rankedEvaluations.reduce((acc, e) => acc + e.monthlyGoal, 0);
    const totalSales = rankedEvaluations.reduce((acc, e) => acc + e.salesDoneAmount, 0);
    const avgScore = Math.round(
      rankedEvaluations.reduce((acc, e) => acc + e.stats.totalScore, 0) / rankedEvaluations.length
    );

    const totalProspectos = rankedEvaluations.reduce((acc, e) => acc + e.funnel.prospectos, 0);
    const totalCotizaciones = rankedEvaluations.reduce((acc, e) => acc + e.funnel.cotizaciones, 0);
    const totalApartados = rankedEvaluations.reduce((acc, e) => acc + e.funnel.apartados, 0);
    const totalVentas = rankedEvaluations.reduce((acc, e) => acc + e.funnel.ventas, 0);

    const totalContado = rankedEvaluations.reduce((acc, e) => acc + e.financing.contado, 0);
    const totalVentoCredit = rankedEvaluations.reduce((acc, e) => acc + e.financing.ventoCredit, 0);
    const totalGalgo = rankedEvaluations.reduce((acc, e) => acc + e.financing.galgo, 0);
    const totalCoppel = rankedEvaluations.reduce((acc, e) => acc + e.financing.coppelPay, 0);
    const totalOtros = rankedEvaluations.reduce((acc, e) => acc + e.financing.otros, 0);

    const avgTicket = totalVentas > 0 ? totalSales / totalVentas : 0;
    const teamConversionRate = totalProspectos > 0 ? (totalVentas / totalProspectos) * 100 : 0;

    const totalSinSeguimiento = rankedEvaluations.reduce((acc, e) => acc + e.followup.prospectosSinSeguimiento, 0);
    const totalAlerts = rankedEvaluations.reduce((acc, e) => acc + e.stats.alerts.length, 0);

    return {
      totalGoal,
      totalSales,
      avgScore,
      totalProspectos,
      totalCotizaciones,
      totalApartados,
      totalVentas,
      avgTicket,
      teamConversionRate,
      totalSinSeguimiento,
      totalAlerts,
      financing: {
        contado: totalContado,
        ventoCredit: totalVentoCredit,
        galgo: totalGalgo,
        coppelPay: totalCoppel,
        otros: totalOtros,
      },
    };
  }, [rankedEvaluations]);

  // Competencies Radar Data
  const radarData = useMemo(() => {
    const comp = currentAdvisorEval ? currentAdvisorEval.competencies : {
      cierreVentas: 80,
      negociacion: 80,
      atencionCliente: 85,
      seguimiento: 75,
      financiamiento: 80,
      conocimientoProducto: 85,
      trabajoEquipo: 82,
    };

    return [
      { subject: 'Cierre Ventas', score: comp.cierreVentas, fullMark: 100 },
      { subject: 'Negociación', score: comp.negociacion, fullMark: 100 },
      { subject: 'Atención Cliente', score: comp.atencionCliente, fullMark: 100 },
      { subject: 'Seguimiento', score: comp.seguimiento, fullMark: 100 },
      { subject: 'Financiamiento', score: comp.financiamiento, fullMark: 100 },
      { subject: 'Conocimiento Producto', score: comp.conocimientoProducto, fullMark: 100 },
      { subject: 'Trabajo en Equipo', score: comp.trabajoEquipo, fullMark: 100 },
    ];
  }, [currentAdvisorEval]);

  // Monthly Trend Data
  const lineChartData = useMemo(() => {
    if (selectedAdvisorId !== 'Todos' && currentAdvisorEval) {
      return currentAdvisorEval.monthlyTrends;
    }
    // Aggregate monthly trends across all ranked advisors
    const months = ['Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul'];
    return months.map((m) => {
      const avgM = Math.round(
        rankedEvaluations.reduce((acc, ev) => {
          const pt = ev.monthlyTrends.find((t) => t.month === m);
          return acc + (pt ? pt.score : 75);
        }, 0) / Math.max(1, rankedEvaluations.length)
      );
      return { month: m, score: avgM };
    });
  }, [selectedAdvisorId, currentAdvisorEval, rankedEvaluations]);

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-[#f9f9fb] font-sans">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#e1e3ea] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">badge</span>
            </div>
            <div>
              <h2 className="text-2xl font-black text-[#1a1c1d] tracking-tight flex items-center gap-2">
                Evaluación de Vendedores
              </h2>
              <p className="text-xs text-[#717786]">
                Dashboard Ejecutivo de Desempeño, KPIs, Competencias y Matriz de Control
              </p>
            </div>
          </div>
        </div>

        {/* Global Executive Filters Bar */}
        <div className="flex flex-wrap items-center gap-2.5 bg-white p-2 rounded-2xl border border-[#e1e3ea] shadow-xs">
          {/* Sucursal Filter */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#f3f4f6] rounded-xl text-xs font-medium text-[#414755]">
            <span className="material-symbols-outlined text-base text-[#717786]">store</span>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="bg-transparent font-bold text-[#1a1c1d] outline-none cursor-pointer"
            >
              <option value="Los Reyes La Paz">Los Reyes La Paz</option>
            </select>
          </div>

          {/* Vendedor Filter */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#f3f4f6] rounded-xl text-xs font-medium text-[#414755]">
            <span className="material-symbols-outlined text-base text-[#717786]">person</span>
            <select
              value={selectedAdvisorId}
              onChange={(e) => setSelectedAdvisorId(e.target.value)}
              className="bg-transparent font-bold text-[#1a1c1d] outline-none cursor-pointer"
            >
              <option value="Todos">Todos los Vendedores ({rankedEvaluations.length})</option>
              {evaluations.map((ev) => (
                <option key={ev.advisorId} value={ev.advisorId}>
                  {ev.advisorName}
                </option>
              ))}
            </select>
          </div>

          {/* Financiamiento Filter */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#f3f4f6] rounded-xl text-xs font-medium text-[#414755]">
            <span className="material-symbols-outlined text-base text-[#717786]">credit_card</span>
            <select
              value={selectedFinancingType}
              onChange={(e) => setSelectedFinancingType(e.target.value)}
              className="bg-transparent font-bold text-[#1a1c1d] outline-none cursor-pointer"
            >
              <option value="Todos">Financiamiento: Todos</option>
              <option value="VentoCredit">VentoCredit</option>
              <option value="Contado">Contado</option>
              <option value="Galgo">Galgo</option>
              <option value="Coppel Pay">Coppel Pay</option>
            </select>
          </div>

          {/* Mes / Año */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#f3f4f6] rounded-xl text-xs font-medium text-[#414755]">
            <span className="material-symbols-outlined text-base text-[#717786]">calendar_today</span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent font-bold text-[#1a1c1d] outline-none cursor-pointer"
            >
              <option value="Julio">Julio</option>
              <option value="Junio">Junio</option>
              <option value="Mayo">Mayo</option>
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent font-bold text-[#1a1c1d] outline-none cursor-pointer border-l border-[#c1c6d7] pl-1.5"
            >
              <option value="2026">2026</option>
              <option value="2025">2025</option>
            </select>
          </div>
        </div>
      </div>

      {/* Top Overview: 1. Score General & 2. Ranking de Vendedores */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Score General Card */}
        <div className="bg-white rounded-2xl p-6 border border-[#e1e3ea] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-bold text-[#717786] uppercase tracking-wider">
                1. Score General
              </span>
              <span className="material-symbols-outlined text-[#2563EB] text-xl">workspace_premium</span>
            </div>

            {currentAdvisorEval ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#2563EB]/20 bg-gray-100 shrink-0 shadow-xs">
                    <img
                      src={currentAdvisorEval.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250'}
                      alt={currentAdvisorEval.advisorName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#1a1c1d] leading-tight">
                      {currentAdvisorEval.advisorName}
                    </h3>
                    <p className="text-xs text-[#717786]">{currentAdvisorEval.branch}</p>
                  </div>
                </div>

                <div className="flex items-baseline gap-3 pt-2">
                  <span className="text-5xl font-black text-[#1a1c1d]">
                    {currentAdvisorEval.stats.totalScore}
                  </span>
                  <span className="text-xl font-bold text-[#717786]">/ 100 pts</span>
                </div>

                {/* Score Classification Badge */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${currentAdvisorEval.stats.badgeBg}`}>
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: currentAdvisorEval.stats.badgeColor }}></span>
                    <span>{currentAdvisorEval.stats.category}</span>
                  </div>

                  {currentAdvisorEval.managerEvaluations && currentAdvisorEval.managerEvaluations.length > 0 && (
                    <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-bold text-blue-900">
                      <span>⭐ Gerencia: {currentAdvisorEval.managerEvaluations[0].rating}/10</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-[#717786]">
                Selecciona un vendedor para ver su score
              </div>
            )}
          </div>

          {/* Color Scale Legend */}
          <div className="mt-6 pt-4 border-t border-[#f0f1f5] space-y-2">
            <p className="text-[10px] font-bold text-[#717786] uppercase tracking-wider">
              Escala de Clasificación:
            </p>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] font-medium">
              <span className="flex items-center gap-1 text-emerald-700">🟢 90-100: Excelente</span>
              <span className="flex items-center gap-1 text-amber-700">🟡 80-89: Bueno</span>
              <span className="flex items-center gap-1 text-orange-700">🟠 70-79: Regular</span>
              <span className="flex items-center gap-1 text-rose-700">🔴 &lt;70: Seguimiento</span>
            </div>
          </div>
        </div>

        {/* 2. Ranking de Vendedores (Ordered highest to lowest score) */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#e1e3ea] shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-bold text-[#717786] uppercase tracking-wider">
                2. Ranking de Vendedores
              </h3>
              <p className="text-xs text-[#1a1c1d] font-bold">Ordenado por Calificación General</p>
            </div>
            <span className="text-xs font-bold text-[#2563EB] bg-[#2563EB]/10 px-3 py-1 rounded-full">
              {rankedEvaluations.length} Evaluados
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[260px] pr-1">
            {rankedEvaluations.map((ev, index) => {
              const isSelected = selectedAdvisorId === ev.advisorId || (selectedAdvisorId === 'Todos' && index === 0);
              return (
                <div
                  key={ev.advisorId}
                  onClick={() => setSelectedAdvisorId(ev.advisorId)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'border-[#2563EB] bg-[#2563EB]/5 shadow-xs'
                      : 'border-[#f0f1f5] hover:bg-[#f9f9fb] hover:border-[#c1c6d7]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Position badge */}
                    <div className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center shrink-0 ${
                      index === 0
                        ? 'bg-amber-400 text-amber-950 shadow-xs'
                        : index === 1
                        ? 'bg-slate-300 text-slate-900'
                        : index === 2
                        ? 'bg-amber-700/20 text-amber-900'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      #{index + 1}
                    </div>

                    <img
                      src={ev.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250'}
                      alt={ev.advisorName}
                      className="w-10 h-10 rounded-xl object-cover border border-[#e1e3ea] shrink-0"
                    />

                    <div>
                      <h4 className="text-xs font-bold text-[#1a1c1d] leading-tight">
                        {ev.advisorName}
                      </h4>
                      <p className="text-[11px] text-[#717786]">{ev.branch}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <p className="text-base font-black text-[#1a1c1d]">
                        {ev.stats.totalScore} pts
                      </p>
                      <p className="text-[10px] text-[#717786]">
                        {ev.unitsDone} motos (${(ev.salesDoneAmount / 1000).toFixed(0)}k)
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <div className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold ${ev.stats.badgeBg}`}>
                        {ev.stats.category}
                      </div>
                      {ev.managerEvaluations && ev.managerEvaluations.length > 0 && (
                        <span className="text-[10px] font-bold text-[#2563EB] bg-[#2563EB]/10 px-2 py-0.5 rounded">
                          ⭐ {ev.managerEvaluations[0].rating}/10 Gerencia
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Evaluación del Gerente General (Leonardo Castrejón) */}
      <div id="evaluacion-gerencial" className="bg-white rounded-2xl p-6 border border-[#2563EB]/30 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#e1e3ea]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shadow-md shrink-0">
              <span className="material-symbols-outlined text-2xl">rate_review</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-[#1a1c1d] tracking-tight">
                  3. Evaluación Personalizada del Gerente General
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#2563EB]/10 text-[#2563EB] text-xs font-bold border border-[#2563EB]/20">
                  Leonardo Castrejón
                </span>
              </div>
              <p className="text-xs text-[#717786] mt-0.5">
                Asigna una calificación cuantitativa (1 a 10) y registra notas o comentarios de desempeño para tus vendedores.
              </p>
            </div>
          </div>

          {/* Quick Switcher between Advisors */}
          <div className="flex items-center gap-1.5 bg-[#f3f4f6] p-1.5 rounded-xl border border-[#e1e3ea]">
            {rankedEvaluations.map((ev) => {
              const isActive = (currentAdvisorEval?.advisorId === ev.advisorId);
              return (
                <button
                  key={ev.advisorId}
                  onClick={() => setSelectedAdvisorId(ev.advisorId)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#2563EB] shadow-xs border border-[#2563EB]/30'
                      : 'text-[#717786] hover:text-[#1a1c1d]'
                  }`}
                >
                  <img src={ev.avatarUrl} alt={ev.advisorName} className="w-5 h-5 rounded-full object-cover" />
                  <span>{ev.advisorName.split(' ')[0]} {ev.advisorName.split(' ')[1]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {currentAdvisorEval && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Form Column */}
            <div className="lg:col-span-7 space-y-5 bg-[#f9f9fb] p-5 rounded-2xl border border-[#e1e3ea]">
              <div className="flex items-center justify-between pb-3 border-b border-[#e1e3ea]">
                <div className="flex items-center gap-3">
                  <img
                    src={currentAdvisorEval.avatarUrl}
                    alt={currentAdvisorEval.advisorName}
                    className="w-10 h-10 rounded-xl object-cover border border-[#c1c6d7]"
                  />
                  <div>
                    <p className="text-[10px] text-[#717786] uppercase font-bold tracking-wider">Evaluando a:</p>
                    <h4 className="text-sm font-black text-[#1a1c1d]">{currentAdvisorEval.advisorName}</h4>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#717786] bg-white px-3 py-1 rounded-full border border-[#e1e3ea]">
                  {currentAdvisorEval.branch}
                </span>
              </div>

              {/* Selector de Puntaje (1 a 10) */}
              <div>
                <label className="block text-xs font-bold text-[#1a1c1d] uppercase tracking-wider mb-2">
                  Asignar Calificación o Desempeño (1 al 10)
                </label>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => {
                    const isSelected = managerRating === star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setManagerRating(star)}
                        className={`w-9 h-9 rounded-xl font-black text-xs transition-all flex items-center justify-center cursor-pointer ${
                          isSelected
                            ? 'bg-[#2563EB] text-white shadow-md shadow-[#2563EB]/20 scale-105'
                            : star <= managerRating
                            ? 'bg-blue-100 text-[#2563EB] hover:bg-blue-200'
                            : 'bg-white text-gray-500 border border-[#e1e3ea] hover:bg-gray-100'
                        }`}
                      >
                        {star}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 flex items-center justify-between text-xs font-medium text-[#717786]">
                  <span>1 = Deficiente</span>
                  <span className="font-bold text-[#2563EB]">
                    Seleccionado: {managerRating} / 10 pts ({
                      managerRating >= 9 ? 'Sobresaliente' : managerRating >= 8 ? 'Excelente' : managerRating >= 7 ? 'Bueno' : managerRating >= 6 ? 'Regular' : 'Atención requerida'
                    })
                  </span>
                  <span>10 = Sobresaliente</span>
                </div>
              </div>

              {/* Campo de Comentarios / Notas Gerenciales */}
              <div>
                <label className="block text-xs font-bold text-[#1a1c1d] uppercase tracking-wider mb-2">
                  Comentarios o Notas Gerenciales
                </label>
                <textarea
                  value={managerComments}
                  onChange={(e) => setManagerComments(e.target.value)}
                  rows={3}
                  placeholder="Escribe notas gerenciales, retroalimentación cualitativa, áreas de oportunidad o compromisos de desempeño..."
                  className="w-full p-3 bg-white border border-[#c1c6d7] rounded-xl text-xs font-medium text-[#1a1c1d] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition-all placeholder:text-[#a0a5b5]"
                />
              </div>

              {/* Success Notification */}
              {saveSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-emerald-600">check_circle</span>
                  <span>{saveSuccessMsg}</span>
                </div>
              )}

              {/* Botón de Guardar Evaluación */}
              <button
                type="button"
                onClick={() => handleSaveManagerEvaluation(currentAdvisorEval.advisorId)}
                disabled={!managerComments.trim()}
                className={`w-full py-2.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-xs ${
                  managerComments.trim()
                    ? 'bg-[#2563EB] hover:bg-[#1d4ed8] text-white cursor-pointer active:scale-[0.99]'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <span className="material-symbols-outlined text-base">save</span>
                <span>Guardar Evaluación Gerencial</span>
              </button>
            </div>

            {/* Registered History Column */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#717786] uppercase tracking-wider">
                  Historial de Notas Gerenciales
                </h4>
                <span className="text-[11px] font-bold text-[#2563EB] bg-[#2563EB]/10 px-2.5 py-0.5 rounded-full">
                  {(currentAdvisorEval.managerEvaluations?.length || 0)} Registradas
                </span>
              </div>

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {currentAdvisorEval.managerEvaluations && currentAdvisorEval.managerEvaluations.length > 0 ? (
                  currentAdvisorEval.managerEvaluations.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-3.5 bg-white rounded-xl border border-[#e1e3ea] shadow-2xs space-y-2 hover:border-[#2563EB]/40 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-[#2563EB] text-white rounded-lg text-xs font-black">
                            ⭐ {rec.rating} / 10
                          </span>
                          <span className="text-[11px] font-bold text-[#1a1c1d]">
                            {rec.evaluatedBy}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#717786] font-medium">{rec.createdAt}</span>
                      </div>
                      <p className="text-xs text-[#414755] font-medium leading-relaxed bg-[#f9f9fb] p-2.5 rounded-lg border border-[#f0f1f5]">
                        "{rec.comments}"
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center bg-[#f9f9fb] rounded-xl border border-dashed border-[#c1c6d7]">
                    <span className="material-symbols-outlined text-3xl text-gray-300">history_edu</span>
                    <p className="text-xs text-[#717786] font-medium mt-1">
                      No hay evaluaciones gerenciales registradas para este asesor.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. Evaluación Operativa Individual por Aspectos Clave */}
      <div id="evaluacion-operativa" className="bg-white rounded-2xl p-6 border border-[#2563EB]/30 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#e1e3ea]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shadow-md shrink-0">
              <span className="material-symbols-outlined text-2xl">fact_check</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-[#1a1c1d] tracking-tight">
                  4. Evaluación Operativa Individual (10%)
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#2563EB]/10 text-[#2563EB] text-xs font-bold border border-[#2563EB]/20">
                  Gerencia General
                </span>
              </div>
              <p className="text-xs text-[#717786] mt-0.5">
                Calificación cuantitativa independiente por deslizadores o porcentaje (%) en 5 aspectos operativos clave.
              </p>
            </div>
          </div>

          {/* Comparativa Button (macOS style) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOperationalViewMode('both')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-xs font-bold rounded-xl shadow-xs border border-[#2563EB] transition-all cursor-pointer active:scale-95"
            >
              <span className="material-symbols-outlined text-sm">compare_arrows</span>
              <span>Vista Comparativa (Lado a Lado)</span>
              <span className="px-2 py-0.5 rounded-md bg-white/20 text-white text-[10px] font-black">
                Jorge vs. Jesús
              </span>
            </button>
          </div>
        </div>

        {/* Operational Aspects List Helper */}
        {(() => {
          const aspectDefinitions: {
            key: keyof OperationalAspects;
            title: string;
            shortTitle: string;
            icon: string;
            description: string;
          }[] = [
            {
              key: 'procesosCrm',
              title: 'Cumplimiento de procesos de venta y CRM (Pilot)',
              shortTitle: 'Procesos Venta y CRM (Pilot)',
              icon: 'manage_accounts',
              description: 'Uso obligatorio y correcto del CRM Pilot, captura de datos y actualización de etapas.',
            },
            {
              key: 'seguimientoLeads',
              title: 'Seguimiento oportuno a leads y prospectos',
              shortTitle: 'Seguimiento a Leads',
              icon: 'support_agent',
              description: 'Velocidad de respuesta, efectividad de llamadas y prospección activa.',
            },
            {
              key: 'puntualidadPiso',
              title: 'Puntualidad, orden y presentación en piso de venta',
              shortTitle: 'Puntualidad y Presentación',
              icon: 'storefront',
              description: 'Cumplimiento de horario, uniforme impecable y orden del showroom.',
            },
            {
              key: 'expedientesFacturas',
              title: 'Manejo adecuado de expedientes, membretadas y facturas',
              shortTitle: 'Expedientes y Facturación',
              icon: 'folder_shared',
              description: 'Armado sin errores de expedientes de crédito, cotizaciones y facturas.',
            },
            {
              key: 'trabajoEquipoActitud',
              title: 'Trabajo en equipo y actitud para animar al equipo',
              shortTitle: 'Trabajo en Equipo y Actitud',
              icon: 'groups',
              description: 'Proactividad, compañerismo, actitud positiva y dinamismo en sucursal.',
            },
          ];

          const advisorsToRender = evaluations;

          return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {advisorsToRender.map((ev) => {
                const op = ev.operationalMetrics || {
                  procesosCrm: 90,
                  seguimientoLeads: 90,
                  puntualidadPiso: 90,
                  expedientesFacturas: 90,
                  trabajoEquipoActitud: 90,
                };

                const avgOp = Math.round(
                  (op.procesosCrm + op.seguimientoLeads + op.puntualidadPiso + op.expedientesFacturas + op.trabajoEquipoActitud) / 5
                );

                const ptsContribution = ((avgOp / 100) * 10).toFixed(1);

                return (
                  <div
                    key={ev.advisorId}
                    className="p-5 bg-[#f9f9fb] rounded-2xl border border-[#e1e3ea] space-y-5 hover:border-[#2563EB]/40 transition-all shadow-2xs"
                  >
                    {/* Advisor Header */}
                    <div className="flex items-center justify-between pb-3 border-b border-[#e1e3ea]">
                      <div className="flex items-center gap-3">
                        <img
                          src={ev.avatarUrl}
                          alt={ev.advisorName}
                          className="w-11 h-11 rounded-xl object-cover border border-[#c1c6d7]"
                        />
                        <div>
                          <h4 className="text-sm font-black text-[#1a1c1d]">{ev.advisorName}</h4>
                          <span className="text-[11px] font-medium text-[#717786]">{ev.branch}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="inline-flex items-center gap-1 px-3 py-1 bg-[#2563EB] text-white rounded-xl text-xs font-black shadow-xs">
                          ⭐ {avgOp}% Promedio Operativo
                        </div>
                        <p className="text-[10px] text-[#717786] font-bold mt-1">
                          Aporte KPI: {ptsContribution} / 10 pts
                        </p>
                      </div>
                    </div>

                    {/* Overall Progress Bar for Advisor */}
                    <div className="space-y-1.5 bg-white p-3.5 rounded-xl border border-[#e1e3ea]">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-[#1a1c1d] flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-sm text-[#2563EB]">analytics</span>
                          Barra de Desempeño Operativo Total
                        </span>
                        <span className="font-black text-[#2563EB]">{avgOp}%</span>
                      </div>
                      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            avgOp >= 90 ? 'bg-emerald-500' : avgOp >= 80 ? 'bg-blue-600' : avgOp >= 70 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${avgOp}%` }}
                        />
                      </div>
                    </div>

                    {/* 5 Operational Aspects */}
                    <div className="space-y-4">
                      {aspectDefinitions.map((aspect) => {
                        const val = op[aspect.key];

                        const badgeStyle = val >= 90
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : val >= 80
                          ? 'bg-blue-50 text-blue-800 border-blue-200'
                          : val >= 70
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200';

                        const barBg = val >= 90
                          ? 'bg-emerald-500'
                          : val >= 80
                          ? 'bg-blue-600'
                          : val >= 70
                          ? 'bg-amber-500'
                          : 'bg-rose-500';

                        return (
                          <div
                            key={aspect.key}
                            className="bg-white p-3.5 rounded-xl border border-[#e1e3ea] space-y-2.5 shadow-2xs hover:shadow-xs transition-all"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                                  <span className="material-symbols-outlined text-lg">{aspect.icon}</span>
                                </div>
                                <div>
                                  <h5 className="text-xs font-bold text-[#1a1c1d] leading-snug">
                                    {aspect.title}
                                  </h5>
                                  <p className="text-[10px] text-[#717786] line-clamp-1">{aspect.description}</p>
                                </div>
                              </div>

                              {/* Number input */}
                              <div className="flex items-center gap-1 shrink-0">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={val}
                                  onChange={(e) =>
                                    handleUpdateOperationalMetric(
                                      ev.advisorId,
                                      aspect.key,
                                      Number(e.target.value)
                                    )
                                  }
                                  className={`w-14 text-center font-black text-xs py-1 px-1.5 rounded-lg border ${badgeStyle} focus:outline-none focus:ring-2 focus:ring-[#2563EB]`}
                                />
                                <span className="text-xs font-black text-[#1a1c1d]">%</span>
                              </div>
                            </div>

                            {/* Individual Progress Bar Graphic */}
                            <div className="space-y-1">
                              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full transition-all duration-300 ${barBg}`}
                                  style={{ width: `${val}%` }}
                                />
                              </div>

                              {/* Slider */}
                              <div className="flex items-center gap-2 pt-0.5">
                                <span className="text-[9px] font-bold text-gray-400">0%</span>
                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  step="1"
                                  value={val}
                                  onChange={(e) =>
                                    handleUpdateOperationalMetric(
                                      ev.advisorId,
                                      aspect.key,
                                      Number(e.target.value)
                                    )
                                  }
                                  className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#2563EB]"
                                />
                                <span className="text-[9px] font-bold text-gray-400">100%</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>

      {/* Row: 5. Radar de Competencias & 6. Tendencia Mensual */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 5. Radar de Competencias */}
        <div className="bg-white rounded-2xl p-6 border border-[#e1e3ea] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-bold text-[#717786] uppercase tracking-wider">
                5. Radar de Competencias (7 Ejes)
              </h3>
              <p className="text-xs font-bold text-[#1a1c1d]">
                {currentAdvisorEval?.advisorName}
              </p>
            </div>
            <span className="material-symbols-outlined text-[#2563EB]">radar</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#e1e3ea" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#414755', fontSize: 11, fontWeight: 600 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#c1c6d7" />
                <Radar
                  name={currentAdvisorEval?.advisorName || 'Vendedor'}
                  dataKey="score"
                  stroke="#2563EB"
                  fill="#2563EB"
                  fillOpacity={0.35}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 6. Tendencia Mensual */}
        <div className="bg-white rounded-2xl p-6 border border-[#e1e3ea] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-bold text-[#717786] uppercase tracking-wider">
                6. Tendencia Mensual de Score (6 Meses)
              </h3>
              <p className="text-xs font-bold text-[#1a1c1d]">Evolución del Puntaje</p>
            </div>
            <span className="material-symbols-outlined text-emerald-600">show_chart</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <XAxis dataKey="month" stroke="#717786" fontSize={11} />
                <YAxis domain={[50, 100]} stroke="#717786" fontSize={11} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', borderColor: '#e1e3ea' }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="score"
                  name="Puntaje Obtenido"
                  stroke="#2563EB"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#2563EB' }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
