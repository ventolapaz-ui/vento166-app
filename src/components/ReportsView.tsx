import React, { useRef, useState } from 'react';
import { Advisor, Transaction, AgencyConfig } from '../types';
import { SalesCalendar } from './SalesCalendar';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ReportsViewProps {
  agencyConfig: AgencyConfig;
  advisors: Advisor[];
  transactions: Transaction[];
  onOpenModal?: () => void;
  onDeleteTransaction?: (txId: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  agencyConfig,
  advisors,
  transactions,
  onOpenModal,
  onDeleteTransaction,
}) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const totalSales = transactions.reduce((acc, t) => acc + t.amount, 0);
  const totalUnits = transactions.length;
  const goal = agencyConfig.monthlySalesGoal;
  const progressPercent = goal > 0 ? (totalSales / goal) * 100 : 0;

  // Model aggregation
  const modelStats = transactions.reduce((acc, t) => {
    if (!acc[t.model]) {
      acc[t.model] = { count: 0, revenue: 0 };
    }
    acc[t.model].count += 1;
    acc[t.model].revenue += t.amount;
    return acc;
  }, {} as Record<string, { count: number; revenue: number }>);

  const sortedModels = (Object.entries(modelStats) as Array<[string, { count: number; revenue: number }]>)
    .sort((a, b) => b[1].revenue - a[1].revenue);

  // Method aggregation
  const methodStats = transactions.reduce((acc, t) => {
    acc[t.method] = (acc[t.method] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const handleExportPDF = async () => {
    const container = reportRef.current;
    if (!container) return;

    setIsExporting(true);
    try {
      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#f9f9fb',
        windowWidth: 1280,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      // First page
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      // Additional pages if needed
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      const todayStr = new Date().toISOString().split('T')[0];
      const branchClean = agencyConfig.branchName.replace(/\s+/g, '_');
      pdf.save(`Reporte_Ventas_${branchClean}_${todayStr}.pdf`);
    } catch (err) {
      console.error('Error al exportar PDF:', err);
      alert('Hubo un inconveniente al generar el reporte PDF. Por favor, intenta de nuevo.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div ref={reportRef} className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-[#f9f9fb]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-[#1a1c1d] tracking-tight">
            Reportes y Analítica
          </h2>
          <p className="text-[#717786] text-xs md:text-sm font-normal">
            Desglose de rendimiento gerencial para {agencyConfig.branchName}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start" data-html2canvas-ignore="true">
          <button
            onClick={handleExportPDF}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#0058bc] text-white rounded-xl text-xs font-bold hover:bg-[#0048a0] active:scale-95 transition-all cursor-pointer shadow-md shadow-[#0058bc]/20 border border-transparent disabled:opacity-60"
          >
            {isExporting ? (
              <>
                <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                <span>Generando PDF...</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm">picture_as_pdf</span>
                <span>Exportar a PDF</span>
              </>
            )}
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-[#c1c6d7] text-[#1a1c1d] rounded-xl text-xs font-bold hover:bg-[#e8e8ea] transition-all cursor-pointer shadow-2xs"
          >
            <span className="material-symbols-outlined text-sm">print</span>
            <span>Imprimir Informe</span>
          </button>
        </div>
      </div>

      {/* Goal Progress Banner */}
      <div className="glass rounded-2xl p-6 border border-white/60 shadow-xs relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-xs font-bold text-[#0058bc] uppercase tracking-wider bg-[#0058bc]/10 px-3 py-1 rounded-full">
              Meta Mensual
            </span>
            <h3 className="text-3xl font-black text-[#1a1c1d]">
              ${totalSales.toLocaleString('en-US')} / ${goal.toLocaleString('en-US')}
            </h3>
            <p className="text-xs text-[#717786]">
              Has alcanzado el <strong className="text-[#0058bc] font-bold">{progressPercent.toFixed(1)}%</strong> de la meta establecida para Los Reyes La Paz.
            </p>
          </div>

          <div className="w-full md:w-64 space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-[#717786]">Avance Global</span>
              <span className="text-[#0058bc]">{progressPercent.toFixed(1)}%</span>
            </div>
            <div className="w-full h-4 bg-[#eeeef0] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0058bc] rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, progressPercent)}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[10px] text-[#717786]">
              <span>Restante: ${(Math.max(0, goal - totalSales)).toLocaleString('en-US')}</span>
              <span>{totalUnits} Unidades vendidas</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Monthly Sales Calendar */}
      <SalesCalendar
        transactions={transactions}
        onOpenModal={onOpenModal}
        onDeleteTransaction={onDeleteTransaction}
      />

      {/* Advisor Comparison Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {advisors.map((adv) => {
          const advTx = transactions.filter((t) => t.advisorId === adv.id || t.advisorName.includes(adv.shortName));
          const advTotal = advTx.reduce((sum, t) => sum + t.amount, 0);
          const advUnits = advTx.length;
          const advGoalPercent = adv.assignedAllocation > 0 ? (advTotal / adv.assignedAllocation) * 100 : 0;
          const avgTicketAdv = advUnits > 0 ? advTotal / advUnits : 0;

          return (
            <div key={adv.id} className="glass rounded-2xl p-6 border border-white/60 shadow-xs space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md"
                    style={{ backgroundColor: adv.color }}
                  >
                    {adv.initials}
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-[#1a1c1d]">{adv.name}</h4>
                    <p className="text-xs text-[#717786]">Asignación: ${adv.assignedAllocation.toLocaleString('en-US')}</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-white border border-[#c1c6d7] rounded-full text-[#1a1c1d]">
                  {adv.splitPercentage}% Split
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-white/60 rounded-xl p-3 border border-black/5 text-center">
                <div>
                  <p className="text-[10px] font-bold text-[#717786] uppercase">Monto Total</p>
                  <p className="text-base font-black" style={{ color: adv.color }}>
                    ${advTotal.toLocaleString('en-US')}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#717786] uppercase">Unidades</p>
                  <p className="text-base font-black text-[#1a1c1d]">{advUnits}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#717786] uppercase">Ticket Prom.</p>
                  <p className="text-base font-black text-[#1a1c1d]">
                    ${avgTicketAdv.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-[#717786]">
                  <span>Cumplimiento Asesor</span>
                  <span className="font-bold text-[#1a1c1d]">{advGoalPercent.toFixed(1)}%</span>
                </div>
                <div className="w-full h-2.5 bg-[#eeeef0] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, advGoalPercent)}%`, backgroundColor: adv.color }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Model Popularity & Payment Methods Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Motorcycles Chart / List */}
        <div className="glass rounded-2xl p-6 border border-white/60 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-[#1a1c1d]">Modelos Más Vendidos</h3>

          <div className="space-y-3">
            {sortedModels.map(([modelName, data], idx) => {
              const maxRevenue = sortedModels[0]?.[1].revenue || 1;
              const barPercent = (data.revenue / maxRevenue) * 100;

              return (
                <div key={modelName} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-[#1a1c1d]">
                      {idx + 1}. {modelName} ({data.count} {data.count === 1 ? 'unidad' : 'unidades'})
                    </span>
                    <span className="font-bold text-[#0058bc]">
                      ${data.revenue.toLocaleString('en-US')}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#eeeef0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0058bc] rounded-full"
                      style={{ width: `${barPercent}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Payment Method Distribution */}
        <div className="glass rounded-2xl p-6 border border-white/60 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-[#1a1c1d]">Distribución de Métodos de Pago</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(Object.entries(methodStats) as Array<[string, number]>).map(([method, count]) => {
              const numCount = Number(count);
              const percent = totalUnits > 0 ? (numCount / totalUnits) * 100 : 0;
              return (
                <div
                  key={method}
                  className="p-3 bg-white/70 rounded-xl border border-black/5 flex flex-col justify-between"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-[#1a1c1d]">{method}</span>
                    <span className="text-xs font-black px-2 py-0.5 bg-[#0058bc]/10 text-[#0058bc] rounded-md">
                      {count}
                    </span>
                  </div>
                  <div className="mt-2 space-y-1">
                    <div className="w-full h-1.5 bg-[#eeeef0] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0058bc] rounded-full"
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                    <p className="text-[10px] text-[#717786] text-right font-medium">
                      {percent.toFixed(1)}% del total
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
