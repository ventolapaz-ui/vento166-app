import React, { useState } from 'react';
import { Advisor, Transaction, AgencyConfig } from '../types';
import ventoLogo from '../assets/images/vento_gear_logo_1785545014217.jpg';
import { SalesCalendar } from './SalesCalendar';

interface DashboardViewProps {
  agencyConfig: AgencyConfig;
  advisors: Advisor[];
  transactions: Transaction[];
  searchQuery: string;
  onViewAllSales: () => void;
  onUpdateGoal: (newGoal: number) => void;
  onDeleteTransaction?: (txId: string) => void;
  onOpenModal?: () => void;
  onOpenResetModal?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  agencyConfig,
  advisors,
  transactions,
  searchQuery,
  onViewAllSales,
  onUpdateGoal,
  onDeleteTransaction,
  onOpenModal,
  onOpenResetModal,
}) => {
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(agencyConfig.monthlySalesGoal.toString());
  const [displayedCount, setDisplayedCount] = useState(6);

  // Filter transactions based on top header search query if present
  const filteredTx = searchQuery.trim()
    ? transactions.filter(
        (tx) =>
          tx.advisorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tx.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tx.method.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (tx.customerName && tx.customerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (tx.membretadaNumber && tx.membretadaNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (tx.invoiceNumber && tx.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : transactions;

  // Global Calculated KPIs
  const totalAccumulated = transactions.reduce((acc, tx) => acc + tx.amount, 0);
  const totalUnitsSold = transactions.length;
  const progressPercent = agencyConfig.monthlySalesGoal > 0 
    ? (totalAccumulated / agencyConfig.monthlySalesGoal) * 100 
    : 0;
  const averageTicket = totalUnitsSold > 0 ? totalAccumulated / totalUnitsSold : 0;

  // Date calculations for current month remaining days counter
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth(); // 0-indexed
  const currentDay = today.getDate();
  const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysRemaining = Math.max(0, totalDaysInMonth - currentDay);
  const monthPercentElapsed = Math.min(100, Math.round((currentDay / totalDaysInMonth) * 100));

  const monthNamesEs = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  const currentMonthName = monthNamesEs[currentMonth];

  // Calculate payment method breakdown dynamically
  const methodCounts = transactions.reduce((acc, tx) => {
    const m = tx.method.toLowerCase();
    if (m.includes('tdc') || m.includes('tdd')) {
      acc.tddTdc = (acc.tddTdc || 0) + 1;
    } else if (m.includes('msi')) {
      acc.msi = (acc.msi || 0) + 1;
    } else if (m.includes('transfer')) {
      acc.transfer = (acc.transfer || 0) + 1;
    } else if (m.includes('cash')) {
      acc.cash = (acc.cash || 0) + 1;
    }

    if (m.includes('galgo')) acc.galgo = (acc.galgo || 0) + 1;
    if (m.includes('coppel')) acc.coppel = (acc.coppel || 0) + 1;
    if (m.includes('ventocredit')) acc.ventocredit = (acc.ventocredit || 0) + 1;

    return acc;
  }, { tddTdc: 0, msi: 0, transfer: 0, cash: 0, galgo: 0, coppel: 0, ventocredit: 0 });

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(goalInput.replace(/,/g, ''));
    if (!isNaN(val) && val > 0) {
      onUpdateGoal(val);
    }
    setIsEditingGoal(false);
  };

  const handleDelete = (txId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('¿Estás seguro de que deseas eliminar este registro de venta?')) {
      if (onDeleteTransaction) {
        onDeleteTransaction(txId);
      }
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-[#f9f9fb]">
      {/* Page Title & Agency Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white/80 backdrop-blur-md p-5 rounded-2xl border border-white/60 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-xl bg-white border border-[#e1e3ea] shadow-sm flex items-center justify-center p-1.5 shrink-0 transition-transform hover:scale-105">
            <img
              src={ventoLogo}
              alt="Motor Vento Cycles Logo"
              className="w-full h-full object-contain filter drop-shadow-xs"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase bg-[#0058bc]/10 text-[#0058bc] border border-[#0058bc]/20">
                AGENCIA 166
              </span>
              <span className="text-xs font-semibold text-[#414755]">
                Los Reyes La Paz
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1a1c1d] tracking-tight">
              Dashboard Gerencial
            </h2>
            <p className="text-[#717786] text-xs font-medium flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Seguimiento de ventas en tiempo real • {agencyConfig.branchName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onOpenResetModal && (
            <button
              onClick={onOpenResetModal}
              title="Reiniciar ventas del mes (Requiere PIN)"
              className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 border border-rose-200/80 text-rose-700 hover:bg-rose-100 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs group"
            >
              <span className="material-symbols-outlined text-base group-hover:rotate-12 transition-transform">lock_reset</span>
              <span className="hidden sm:inline">Reiniciar Mes</span>
            </button>
          )}

          {onOpenModal && (
            <button
              onClick={onOpenModal}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-[#0058bc] text-white rounded-xl text-xs font-bold hover:bg-[#0048a0] transition-all cursor-pointer shadow-2xs"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              <span>Registrar Venta</span>
            </button>
          )}
        </div>
      </div>

      {/* Top Metrics Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Monthly Sales Goal Widget (Spans 2 columns) */}
        <div className="md:col-span-2 glass rounded-2xl p-6 flex flex-col justify-between shadow-xs border border-white/60 relative">
          <div className="flex justify-between items-start">
            <div className="w-full">
              <p className="text-xs font-bold text-[#717786] uppercase tracking-wider mb-1">
                Meta Mensual de Ventas
              </p>
              {isEditingGoal ? (
                <form onSubmit={handleGoalSubmit} className="flex items-center gap-2">
                  <span className="text-3xl font-black text-[#0058bc]">$</span>
                  <input
                    type="number"
                    autoFocus
                    value={goalInput}
                    onChange={(e) => setGoalInput(e.target.value)}
                    onBlur={handleGoalSubmit}
                    className="text-3xl font-black bg-white border border-[#0058bc] rounded-lg px-2 py-0.5 w-full text-[#1a1c1d] focus:outline-none"
                  />
                </form>
              ) : (
                <div
                  onClick={() => setIsEditingGoal(true)}
                  title="Haz clic para editar la meta"
                  className="flex items-baseline gap-1 group cursor-pointer"
                >
                  <span className="text-3xl md:text-4xl font-black text-[#0058bc]">$</span>
                  <span className="text-3xl md:text-4xl font-black text-[#1a1c1d] group-hover:text-[#0058bc] transition-colors">
                    {agencyConfig.monthlySalesGoal.toLocaleString('en-US')}
                  </span>
                  <span className="material-symbols-outlined text-xs text-[#717786] opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                    edit
                  </span>
                </div>
              )}
            </div>
            <div className="p-3 bg-[#0058bc]/10 rounded-xl shrink-0">
              <span className="material-symbols-outlined text-[#0058bc]">target</span>
            </div>
          </div>

          <div className="mt-8">
            <div className="flex justify-between text-xs mb-2">
              <span className="font-bold text-[#717786]">Avance</span>
              <span className="font-bold text-[#0058bc]">
                {Math.round(progressPercent)}%
              </span>
            </div>
            <div className="w-full h-3 bg-[#eeeef0] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0058bc] rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Advisor 1 Widget */}
        {advisors[0] && (
          <div className="glass rounded-2xl p-6 flex flex-col justify-between shadow-xs border border-white/60 hover:translate-y-[-2px] transition-transform">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-[#6664e4]/20 flex items-center justify-center text-[#4c4aca] text-xs font-bold shrink-0">
                  {advisors[0].initials}
                </div>
                <p className="text-xs md:text-sm font-bold text-[#1a1c1d] leading-tight">
                  {advisors[0].name}
                </p>
              </div>
              <p className="text-xs text-[#717786] mb-1">Monto Asignado</p>
              <p className="text-2xl font-bold text-[#1a1c1d]">
                ${advisors[0].assignedAllocation.toLocaleString('en-US')}
              </p>
            </div>
            <div className="pt-4 border-t border-black/5 mt-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-[#717786]">Split</span>
                <span className="text-xs font-bold px-2.5 py-0.5 bg-[#4c4aca]/10 text-[#4c4aca] rounded-full">
                  {advisors[0].splitPercentage}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Advisor 2 Widget */}
        {advisors[1] && (
          <div className="glass rounded-2xl p-6 flex flex-col justify-between shadow-xs border border-white/60 hover:translate-y-[-2px] transition-transform">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-[#c64f00]/20 flex items-center justify-center text-[#9e3d00] text-xs font-bold shrink-0">
                  {advisors[1].initials}
                </div>
                <p className="text-xs md:text-sm font-bold text-[#1a1c1d] leading-tight">
                  {advisors[1].name}
                </p>
              </div>
              <p className="text-xs text-[#717786] mb-1">Monto Asignado</p>
              <p className="text-2xl font-bold text-[#1a1c1d]">
                ${advisors[1].assignedAllocation.toLocaleString('en-US')}
              </p>
            </div>
            <div className="pt-4 border-t border-black/5 mt-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-[#717786]">Split</span>
                <span className="text-xs font-bold px-2.5 py-0.5 bg-[#9e3d00]/10 text-[#9e3d00] rounded-full">
                  {advisors[1].splitPercentage}%
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* KPI Secondary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        <div className="glass rounded-2xl p-5 shadow-xs border border-white/60 flex flex-col justify-between hover:translate-y-[-2px] transition-transform">
          <div>
            <p className="text-xs font-bold text-[#717786] uppercase tracking-wider mb-2">
              Total Acumulado
            </p>
            <p className="text-2xl font-black text-[#1a1c1d]">
              ${totalAccumulated.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <p className="text-[10px] text-emerald-600 font-bold mt-2 flex items-center gap-1 pt-2 border-t border-black/5">
            <span className="material-symbols-outlined text-[12px]">trending_up</span> +12% respecto a la semana pasada
          </p>
        </div>

        <div className="glass rounded-2xl p-5 shadow-xs border border-white/60 flex flex-col justify-between hover:translate-y-[-2px] transition-transform">
          <div>
            <p className="text-xs font-bold text-[#717786] uppercase tracking-wider mb-2">
              % Avance Agencia
            </p>
            <p className="text-2xl font-black text-[#1a1c1d]">
              {progressPercent.toFixed(1)}%
            </p>
          </div>
          <div className="w-full h-1.5 bg-[#eeeef0] rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-[#0058bc] rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
            ></div>
          </div>
        </div>

        <div className="glass rounded-2xl p-5 shadow-xs border border-white/60 flex flex-col justify-between hover:translate-y-[-2px] transition-transform">
          <div>
            <p className="text-xs font-bold text-[#717786] uppercase tracking-wider mb-2">
              Unidades Vendidas
            </p>
            <p className="text-2xl font-black text-[#1a1c1d]">
              {totalUnitsSold} <span className="text-sm font-medium text-[#717786]">Unidades</span>
            </p>
          </div>
          <p className="text-[10px] text-[#717786] font-bold mt-2 pt-2 border-t border-black/5">
            Meta: {agencyConfig.unitsTarget} unidades
          </p>
        </div>

        {/* Days Remaining Counter Card */}
        <div className="glass rounded-2xl p-5 shadow-xs border border-white/60 flex flex-col justify-between hover:translate-y-[-2px] transition-transform">
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-[#717786] uppercase tracking-wider">
                Días Restantes
              </p>
              <div className="w-6 h-6 rounded-lg bg-[#0058bc]/10 text-[#0058bc] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-sm">hourglass_bottom</span>
              </div>
            </div>
            <div className="flex items-baseline gap-1.5">
              <p className="text-2xl font-black text-[#1a1c1d]">
                {daysRemaining}
              </p>
              <span className="text-xs font-bold text-[#717786]">
                {daysRemaining === 1 ? 'día' : 'días'} ({currentMonthName})
              </span>
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-black/5">
            <div className="flex justify-between text-[10px] font-bold mb-1">
              <span className="text-[#717786]">Día {currentDay} de {totalDaysInMonth}</span>
              <span className="text-[#0058bc]">{monthPercentElapsed}% mes</span>
            </div>
            <div className="w-full h-1.5 bg-[#eeeef0] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0058bc] to-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${monthPercentElapsed}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Average Ticket Card */}
        <div className="bg-[#0058bc] rounded-2xl p-5 shadow-lg shadow-[#0058bc]/20 border border-[#0070eb] flex flex-col justify-between hover:translate-y-[-2px] transition-transform">
          <div>
            <div className="flex justify-between items-start mb-2">
              <p className="text-xs font-bold text-white/70 uppercase tracking-wider">Ticket Promedio</p>
              <span className="material-symbols-outlined text-white/60 text-sm">calculate</span>
            </div>
            <p className="text-2xl font-black text-white">
              ${averageTicket.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <p className="text-[10px] text-white/70 font-medium mt-2 pt-2 border-t border-white/10">
            Cálculo: Total / Unidades Vendidas
          </p>
        </div>
      </div>

      {/* Interactive Sales Calendar for Current Month */}
      <SalesCalendar
        transactions={transactions}
        onOpenModal={onOpenModal}
        onDeleteTransaction={onDeleteTransaction}
      />

      {/* Main Grid: Advisor Performance + Payment breakdown (Left) & Recent Transactions (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Advisor Performance Column */}
        <div className="xl:col-span-1 space-y-6">
          <h3 className="text-xl font-bold text-[#1a1c1d] px-1">Rendimiento de Asesores</h3>

          <div className="space-y-4">
            {advisors.map((adv) => {
              // Calculate specific advisor stats from transactions
              const advTx = transactions.filter((t) => t.advisorId === adv.id || t.advisorName.includes(adv.shortName));
              const advAmount = advTx.reduce((sum, t) => sum + t.amount, 0);
              const advUnits = advTx.length;
              const advGoalPercent = adv.assignedAllocation > 0 ? (advAmount / adv.assignedAllocation) * 100 : 0;

              return (
                <div key={adv.id} className="glass rounded-2xl p-6 shadow-xs border border-white/60">
                  <div className="flex justify-between items-end mb-4">
                    <div>
                      <p className="text-sm font-bold text-[#1a1c1d]">{adv.shortName}</p>
                      <p className="text-xs text-[#717786]">{advUnits} Unidades Vendidas</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-black" style={{ color: adv.color }}>
                        ${advAmount.toLocaleString('en-US')}
                      </p>
                      <p
                        className={`text-[10px] font-bold ${
                          advGoalPercent >= 70 ? 'text-emerald-600' : 'text-orange-600'
                        }`}
                      >
                        {advGoalPercent.toFixed(1)}% de Meta
                      </p>
                    </div>
                  </div>

                  <div className="relative pt-1">
                    <div className="flex mb-2 items-center justify-between">
                      <div className="text-right">
                        <span
                          className="text-[10px] font-semibold inline-block uppercase"
                          style={{ color: adv.color }}
                        >
                          Avance Actual
                        </span>
                      </div>
                    </div>
                    <div className="overflow-hidden h-2 mb-4 text-xs flex rounded-full bg-black/5">
                      <div
                        className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-500 rounded-full"
                        style={{
                          width: `${Math.min(100, advGoalPercent)}%`,
                          backgroundColor: adv.color,
                        }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[10px] text-[#717786] font-medium">
                      <span>Proyección: ${(adv.projectionAmount / 1000).toFixed(0)}k</span>
                      <span>Meta: ${(adv.assignedAllocation / 1000).toFixed(0)}k</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Payment Methods Breakdown Mini-Grid */}
          <div className="glass rounded-2xl p-6 shadow-xs border border-white/60">
            <h4 className="text-xs font-bold text-[#717786] uppercase tracking-wider mb-4">
              Desglose por Métodos de Pago
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#f3f3f5] flex justify-between items-center">
                <span className="text-xs font-medium text-[#1a1c1d]">TDD / TDC</span>
                <span className="text-xs font-black px-2 py-0.5 bg-white rounded-md shadow-2xs text-[#1a1c1d]">
                  {methodCounts.tddTdc}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#f3f3f5] flex justify-between items-center">
                <span className="text-xs font-medium text-[#1a1c1d]">MSI (Todos)</span>
                <span className="text-xs font-black px-2 py-0.5 bg-white rounded-md shadow-2xs text-[#1a1c1d]">
                  {methodCounts.msi}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#f3f3f5] flex justify-between items-center">
                <span className="text-xs font-medium text-[#1a1c1d]">Transferencia</span>
                <span className="text-xs font-black px-2 py-0.5 bg-white rounded-md shadow-2xs text-[#1a1c1d]">
                  {methodCounts.transfer}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#f3f3f5] flex justify-between items-center">
                <span className="text-xs font-medium text-[#1a1c1d]">Efectivo</span>
                <span className="text-xs font-black px-2 py-0.5 bg-white rounded-md shadow-2xs text-[#1a1c1d]">
                  {methodCounts.cash}
                </span>
              </div>

              <div className="col-span-2 p-3 rounded-xl bg-[#0058bc]/5 border border-[#0058bc]/10 flex flex-wrap gap-2">
                <span className="text-[10px] font-bold text-[#0058bc] uppercase w-full mb-1">
                  Financieras
                </span>
                <span className="text-[10px] px-2 py-1 bg-white rounded-full border border-[#0058bc]/20 text-[#1a1c1d] font-medium">
                  Galgo ({methodCounts.galgo})
                </span>
                <span className="text-[10px] px-2 py-1 bg-white rounded-full border border-[#0058bc]/20 text-[#1a1c1d] font-medium">
                  Coppel Pay ({methodCounts.coppel})
                </span>
                <span className="text-[10px] px-2 py-1 bg-white rounded-full border border-[#0058bc]/20 text-[#1a1c1d] font-medium">
                  Ventocredit ({methodCounts.ventocredit})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Transactions Table */}
        <div className="xl:col-span-2 space-y-6">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-xl font-bold text-[#1a1c1d]">Transacciones Recientes</h3>
            <button
              onClick={onViewAllSales}
              className="text-[#0058bc] text-xs font-bold flex items-center gap-1 hover:underline cursor-pointer"
            >
              Ver Todas <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>

          <div className="glass rounded-2xl overflow-hidden shadow-xs border border-white/60">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[750px]">
                <thead className="bg-[#e8e8ea]/50">
                  <tr>
                    <th className="px-4 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider">
                      Fecha
                    </th>
                    <th className="px-4 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider">
                      Asesor
                    </th>
                    <th className="px-4 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-4 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider">
                      Modelo
                    </th>
                    <th className="px-4 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider text-right">
                      Monto
                    </th>
                    <th className="px-4 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider">
                      Método
                    </th>
                    <th className="px-4 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider text-center">
                      No. Membretada
                    </th>
                    <th className="px-4 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider text-center">
                      No. Factura
                    </th>
                    <th className="px-4 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider text-center">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {filteredTx.slice(0, displayedCount).map((tx) => {
                    const isJorge = tx.advisorName.includes('Jorge');
                    const dotColor = isJorge ? 'bg-[#0058bc]' : 'bg-[#9e3d00]';

                    return (
                      <tr
                        key={tx.id}
                        className="hover:bg-black/[0.02] transition-colors group"
                      >
                        <td className="px-4 py-4 text-xs font-medium text-[#1a1c1d] whitespace-nowrap">
                          {tx.date}
                        </td>
                        <td className="px-4 py-4 text-xs font-medium text-[#1a1c1d] whitespace-nowrap">
                          {tx.advisorName}
                        </td>
                        <td className="px-4 py-4 text-xs font-bold text-[#1a1c1d] whitespace-nowrap">
                          {tx.customerName || 'Cliente'}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${dotColor}`}></span>
                            <span className="text-xs font-medium text-[#1a1c1d]">{tx.model}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-xs font-bold text-[#1a1c1d] text-right whitespace-nowrap">
                          ${tx.amount.toLocaleString('en-US')}
                        </td>
                        <td className="px-4 py-4 text-xs text-[#717786] whitespace-nowrap">
                          {tx.method}
                        </td>
                        <td className="px-4 py-4 text-center whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold font-mono">
                            <span className="material-symbols-outlined text-sm text-emerald-600">description</span>
                            {tx.membretadaNumber || 'Sin Membretada'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 text-blue-800 border border-blue-200 text-xs font-bold font-mono">
                            <span className="material-symbols-outlined text-sm text-blue-600">receipt_long</span>
                            {tx.invoiceNumber || 'Sin Factura'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center whitespace-nowrap">
                          {onDeleteTransaction && (
                            <button
                              type="button"
                              onClick={(e) => handleDelete(tx.id, e)}
                              title="Eliminar registro de venta"
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer border border-transparent hover:border-rose-200"
                            >
                              <span className="material-symbols-outlined text-base">delete</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {filteredTx.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-6 py-12 text-center text-xs font-medium text-[#717786]">
                        {searchQuery
                          ? `No se encontraron transacciones que coincidan con "${searchQuery}".`
                          : 'No hay transacciones recientes registradas en este mes.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {displayedCount < filteredTx.length && (
              <div className="p-4 bg-[#f3f3f5] text-center border-t border-black/5">
                <button
                  onClick={() => setDisplayedCount((prev) => prev + 6)}
                  className="px-6 py-2 bg-white text-[#1a1c1d] border border-[#c1c6d7] rounded-full text-xs font-bold hover:bg-[#e8e8ea] transition-colors cursor-pointer shadow-2xs"
                >
                  Cargar más transacciones (Quedan {filteredTx.length - displayedCount})
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
