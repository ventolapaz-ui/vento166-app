import React, { useState } from 'react';
import { Transaction } from '../types';

interface SalesCalendarProps {
  transactions: Transaction[];
  onOpenModal?: () => void;
  onDeleteTransaction?: (txId: string) => void;
}

// Robust helper to extract year, month (0-indexed), and day from transaction dates
export function parseTxDate(dateStr: string): { year: number; month: number; day: number } | null {
  if (!dateStr) return null;

  // ISO format: YYYY-MM-DD
  const isoMatch = dateStr.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (isoMatch) {
    return {
      year: parseInt(isoMatch[1], 10),
      month: parseInt(isoMatch[2], 10) - 1,
      day: parseInt(isoMatch[3], 10),
    };
  }

  // Slash or dot format: DD/MM/YYYY
  const slashMatch = dateStr.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (slashMatch) {
    return {
      year: parseInt(slashMatch[3], 10),
      month: parseInt(slashMatch[2], 10) - 1,
      day: parseInt(slashMatch[1], 10),
    };
  }

  // Spanish / English Month string maps
  const monthMap: Record<string, number> = {
    jan: 0, ene: 0, enero: 0,
    feb: 1, febrero: 1,
    mar: 2, marzo: 2,
    apr: 3, abr: 3, abril: 3,
    may: 4, mayo: 4,
    jun: 5, junio: 5,
    jul: 6, julio: 6,
    aug: 7, ago: 7, agosto: 7,
    sep: 8, sept: 8, septiembre: 8,
    oct: 9, octubre: 9,
    nov: 10, noviembre: 10,
    dec: 11, dic: 11, diciembre: 11,
  };

  const clean = dateStr.toLowerCase().replace(/,/g, '').replace(/\./g, '');
  const tokens = clean.split(/\s+/).filter(Boolean);

  let day: number | null = null;
  let month: number | null = null;
  let year: number | null = null;

  for (const token of tokens) {
    if (monthMap[token] !== undefined) {
      month = monthMap[token];
    } else if (/^\d{4}$/.test(token)) {
      year = parseInt(token, 10);
    } else if (/^\d{1,2}$/.test(token)) {
      if (day === null) {
        day = parseInt(token, 10);
      }
    }
  }

  if (year === null || month === null || day === null) {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() };
    }
    return null;
  }

  return { year, month, day };
}

const MONTH_NAMES_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const WEEKDAYS_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export const SalesCalendar: React.FC<SalesCalendarProps> = ({
  transactions,
  onOpenModal,
  onDeleteTransaction,
}) => {
  const today = new Date(); // e.g. July 2026
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth()); // 0-indexed
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
    setSelectedDay(null);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
    setSelectedDay(null);
  };

  const handleResetToCurrentMonth = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
    setSelectedDay(today.getDate());
  };

  // Get total days in month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // First day of month (0 = Sun, 1 = Mon, ..., 6 = Sat)
  const firstDayRaw = new Date(currentYear, currentMonth, 1).getDay();
  // Adjust so Monday is 0 and Sunday is 6
  const startingOffset = (firstDayRaw + 6) % 7;

  // Group transactions by day of current month
  const salesByDayMap = new Map<number, Transaction[]>();

  transactions.forEach((tx) => {
    const parsed = parseTxDate(tx.date);
    if (parsed) {
      if (parsed.year === currentYear && parsed.month === currentMonth) {
        const list = salesByDayMap.get(parsed.day) || [];
        list.push(tx);
        salesByDayMap.set(parsed.day, list);
      }
    }
  });

  // Statistics calculation for the month
  let greenDaysCount = 0;
  let redDaysCount = 0;
  let totalMonthAmount = 0;
  let totalMonthUnits = 0;

  const isCurrentActualMonth =
    today.getFullYear() === currentYear && today.getMonth() === currentMonth;

  for (let day = 1; day <= daysInMonth; day++) {
    const txs = salesByDayMap.get(day) || [];
    if (txs.length > 0) {
      greenDaysCount++;
      txs.forEach((t) => {
        totalMonthAmount += t.amount;
        totalMonthUnits++;
      });
    } else {
      // If it's the current actual month, only count passed/current days as red
      if (isCurrentActualMonth) {
        if (day <= today.getDate()) {
          redDaysCount++;
        }
      } else if (new Date(currentYear, currentMonth, day) <= today) {
        redDaysCount++;
      }
    }
  }

  const selectedDayTxs = selectedDay ? salesByDayMap.get(selectedDay) || [] : [];
  const selectedDayTotal = selectedDayTxs.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#e1e3ea] space-y-6">
      {/* Calendar Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#e1e3ea]">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#0058bc] text-2xl">
              calendar_month
            </span>
            <h3 className="text-xl font-black text-[#1a1c1d] tracking-tight">
              Calendario de Ventas
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#0058bc]/10 text-[#0058bc] uppercase tracking-wider">
              En tiempo real
            </span>
          </div>
          <p className="text-xs text-[#717786] mt-0.5 font-medium">
            Verifica los días con ventas acumuladas (Verde) y días sin ventas (Rojo).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            title="Mes anterior"
            className="p-2 rounded-xl bg-[#f3f3f5] hover:bg-[#e8e8ea] text-[#1a1c1d] transition-colors cursor-pointer flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-sm">chevron_left</span>
          </button>

          <span className="text-sm font-black text-[#1a1c1d] px-3 min-w-[140px] text-center">
            {MONTH_NAMES_ES[currentMonth]} {currentYear}
          </span>

          <button
            onClick={handleNextMonth}
            title="Mes siguiente"
            className="p-2 rounded-xl bg-[#f3f3f5] hover:bg-[#e8e8ea] text-[#1a1c1d] transition-colors cursor-pointer flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-sm">chevron_right</span>
          </button>

          {!isCurrentActualMonth && (
            <button
              onClick={handleResetToCurrentMonth}
              className="px-3 py-1.5 text-xs font-bold text-[#0058bc] bg-[#0058bc]/10 hover:bg-[#0058bc]/20 rounded-xl transition-colors cursor-pointer ml-1"
            >
              Hoy
            </button>
          )}
        </div>
      </div>

      {/* KPI Summary Cards for Calendar Month */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
            <span className="material-symbols-outlined text-lg">check_circle</span>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Días con Venta
            </p>
            <p className="text-lg font-black text-emerald-950">{greenDaysCount} días</p>
          </div>
        </div>

        <div className="bg-rose-50/70 border border-rose-200/80 rounded-xl p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-rose-500 text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
            <span className="material-symbols-outlined text-lg">cancel</span>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-800">
              Días sin Venta
            </p>
            <p className="text-lg font-black text-rose-950">{redDaysCount} días</p>
          </div>
        </div>

        <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0058bc] text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
            <span className="material-symbols-outlined text-lg">payments</span>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-800">
              Total del Mes
            </p>
            <p className="text-lg font-black text-blue-950">
              ${totalMonthAmount.toLocaleString('en-US')}
            </p>
          </div>
        </div>

        <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
            <span className="material-symbols-outlined text-lg">two_wheeler</span>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
              Motos Vendidas
            </p>
            <p className="text-lg font-black text-amber-950">{totalMonthUnits} unidades</p>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="space-y-2">
        {/* Weekday Names Header */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS_ES.map((dayName, idx) => (
            <div
              key={dayName}
              className={`py-2 text-xs font-black uppercase tracking-wider ${
                idx >= 5 ? 'text-[#9e3d00]' : 'text-[#717786]'
              }`}
            >
              {dayName}
            </div>
          ))}
        </div>

        {/* Days Cells */}
        <div className="grid grid-cols-7 gap-1.5">
          {/* Empty cells for starting offset */}
          {Array.from({ length: startingOffset }).map((_, idx) => (
            <div
              key={`offset-${idx}`}
              className="h-20 sm:h-22 rounded-xl bg-[#f9f9fb] border border-dashed border-gray-200 opacity-40"
            />
          ))}

          {/* Month Days */}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const dayTxs = salesByDayMap.get(dayNum) || [];
            const hasSales = dayTxs.length > 0;
            const dayTotal = dayTxs.reduce((sum, t) => sum + t.amount, 0);

            const isTodayCell =
              isCurrentActualMonth && today.getDate() === dayNum;

            const isPastOrToday =
              isCurrentActualMonth
                ? dayNum <= today.getDate()
                : new Date(currentYear, currentMonth, dayNum) <= today;

            const isSelected = selectedDay === dayNum;

            // Determine status color scheme
            let cardBg = 'bg-white border-[#e1e3ea] text-[#1a1c1d] hover:bg-[#f3f3f5]';
            let statusBadge = null;

            if (hasSales) {
              cardBg = isSelected
                ? 'bg-emerald-600 border-emerald-700 text-white ring-2 ring-emerald-500 shadow-md'
                : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-950 hover:bg-emerald-500/20';
              statusBadge = (
                <div
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-black ${
                    isSelected
                      ? 'bg-white text-emerald-800'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse"></span>
                  <span>{dayTxs.length} vta{dayTxs.length > 1 ? 's' : ''}</span>
                </div>
              );
            } else if (isPastOrToday) {
              cardBg = isSelected
                ? 'bg-rose-600 border-rose-700 text-white ring-2 ring-rose-500 shadow-md'
                : 'bg-rose-500/10 border-rose-300/60 text-rose-950 hover:bg-rose-500/20';
              statusBadge = (
                <div
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                    isSelected
                      ? 'bg-white text-rose-800'
                      : 'bg-rose-600 text-white'
                  }`}
                >
                  <span>Sin venta</span>
                </div>
              );
            } else {
              // Future days
              cardBg = isSelected
                ? 'bg-[#0058bc] border-[#0058bc] text-white ring-2 ring-[#0058bc]'
                : 'bg-gray-50 border-gray-200 text-gray-400 hover:bg-gray-100';
            }

            return (
              <button
                key={dayNum}
                onClick={() => setSelectedDay(dayNum)}
                className={`relative h-20 sm:h-22 p-2 rounded-xl border flex flex-col justify-between text-left transition-all cursor-pointer ${cardBg}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-xs font-black rounded-full w-6 h-6 flex items-center justify-center ${
                      isTodayCell
                        ? isSelected
                          ? 'bg-white text-[#0058bc]'
                          : 'bg-[#0058bc] text-white shadow-xs'
                        : ''
                    }`}
                  >
                    {dayNum}
                  </span>
                  {statusBadge}
                </div>

                <div className="mt-auto">
                  {hasSales ? (
                    <p
                      className={`text-[11px] font-extrabold truncate ${
                        isSelected ? 'text-white' : 'text-emerald-800'
                      }`}
                    >
                      ${(dayTotal / 1000).toFixed(1)}k
                    </p>
                  ) : (
                    <p
                      className={`text-[9px] font-medium ${
                        isSelected ? 'text-white/80' : 'text-gray-400'
                      }`}
                    >
                      {isPastOrToday ? 'Sin registro' : 'Pendiente'}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend & Instructions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#e1e3ea] text-xs">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-emerald-500 border border-emerald-600 inline-block"></span>
            <span className="font-bold text-[#1a1c1d]">Día con ventas (Verde)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-rose-500 border border-rose-600 inline-block"></span>
            <span className="font-bold text-[#1a1c1d]">Día sin ventas (Rojo)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-gray-200 border border-gray-300 inline-block"></span>
            <span className="font-medium text-[#717786]">Futuro / Sin transacciones</span>
          </div>
        </div>

        <p className="text-[11px] text-[#717786] font-medium">
          Haz clic en cualquier día para ver el desglose o borrar registros.
        </p>
      </div>

      {/* Selected Day Detail Panel */}
      {selectedDay && (
        <div className="bg-[#f9f9fb] rounded-xl p-5 border border-[#e1e3ea] space-y-4 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#e1e3ea] pb-3">
            <div>
              <h4 className="text-base font-black text-[#1a1c1d] flex items-center gap-2">
                <span>
                  Ventas del {selectedDay} de {MONTH_NAMES_ES[currentMonth]} {currentYear}
                </span>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                    selectedDayTxs.length > 0
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-100 text-rose-800 border border-rose-200'
                  }`}
                >
                  {selectedDayTxs.length > 0
                    ? `${selectedDayTxs.length} Venta(s) Registrada(s)`
                    : 'Sin Ventas Registradas'}
                </span>
              </h4>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm font-black text-[#1a1c1d]">
                Total del día: ${selectedDayTotal.toLocaleString('en-US')}
              </span>
              {onOpenModal && (
                <button
                  onClick={onOpenModal}
                  className="flex items-center gap-1 px-3 py-1.5 bg-[#0058bc] text-white text-xs font-bold rounded-lg shadow-2xs hover:bg-[#0048a0] transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">add</span>
                  <span>Registrar Venta</span>
                </button>
              )}
            </div>
          </div>

          {selectedDayTxs.length > 0 ? (
            <div className="divide-y divide-[#e1e3ea] bg-white rounded-xl border border-[#e1e3ea] overflow-hidden">
              {selectedDayTxs.map((tx) => (
                <div
                  key={tx.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/80 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-[#1a1c1d] text-sm">
                        {tx.model}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded bg-[#f3f3f5] font-semibold text-[#414755]">
                        {tx.method}
                      </span>
                    </div>
                    <p className="text-xs text-[#717786]">
                      Cliente:{' '}
                      <strong className="text-[#1a1c1d]">
                        {tx.customerName || 'Cliente Particular'}
                      </strong>{' '}
                      • Asesor:{' '}
                      <strong className="text-[#0058bc]">{tx.advisorName}</strong>
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-[#717786] pt-0.5">
                      <span>Membretada: {tx.membretadaNumber || 'N/A'}</span>
                      <span>•</span>
                      <span>Factura: {tx.invoiceNumber || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <span className="text-base font-black text-[#1a1c1d]">
                      ${tx.amount.toLocaleString('en-US')}
                    </span>

                    {onDeleteTransaction && (
                      <button
                        onClick={() => {
                          if (
                            window.confirm(
                              `¿Estás seguro de que deseas borrar la venta de ${tx.model} (${tx.customerName})?`
                            )
                          ) {
                            onDeleteTransaction(tx.id);
                          }
                        }}
                        title="Eliminar venta de este día"
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 hover:border-rose-200 border border-transparent transition-all cursor-pointer flex items-center justify-center gap-1 text-xs font-bold"
                      >
                        <span className="material-symbols-outlined text-base">
                          delete
                        </span>
                        <span className="hidden sm:inline">Eliminar</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center bg-white rounded-xl border border-dashed border-rose-200 space-y-2">
              <span className="material-symbols-outlined text-rose-400 text-3xl">
                event_busy
              </span>
              <p className="text-sm font-bold text-rose-900">
                No hay ventas registradas el día {selectedDay} de{' '}
                {MONTH_NAMES_ES[currentMonth]}
              </p>
              <p className="text-xs text-[#717786] max-w-md mx-auto">
                Este día aparece en rojo en el calendario. Si se realizó una venta en esta fecha, puedes hacer clic en "Registrar Venta" para actualizar el indicador a verde automáticamente.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
