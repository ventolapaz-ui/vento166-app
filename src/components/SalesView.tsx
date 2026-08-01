import React, { useState } from 'react';
import { Transaction, Advisor } from '../types';
import { paymentMethods } from '../data/ventoCatalog';
import { SalesCalendar } from './SalesCalendar';

interface SalesViewProps {
  transactions: Transaction[];
  advisors: Advisor[];
  onOpenModal: () => void;
  onToggleStatus: (txId: string, field: 'membretada' | 'invoice') => void;
  onDeleteTransaction: (txId: string) => void;
}

export const SalesView: React.FC<SalesViewProps> = ({
  transactions,
  advisors,
  onOpenModal,
  onToggleStatus,
  onDeleteTransaction,
}) => {
  const [selectedAdvisor, setSelectedAdvisor] = useState<string>('all');
  const [selectedMethod, setSelectedMethod] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Filter transactions
  const filtered = transactions.filter((tx) => {
    const matchesAdvisor =
      selectedAdvisor === 'all' || tx.advisorId === selectedAdvisor || tx.advisorName.includes(selectedAdvisor);
    const matchesMethod = selectedMethod === 'all' || tx.method.toLowerCase().includes(selectedMethod.toLowerCase());
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'membretada'
        ? tx.status.membretada
        : statusFilter === 'invoice'
        ? tx.status.invoice
        : true;
    const matchesSearch =
      !searchTerm.trim() ||
      tx.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.advisorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.method.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.customerName && tx.customerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (tx.membretadaNumber && tx.membretadaNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (tx.invoiceNumber && tx.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    return matchesAdvisor && matchesMethod && matchesStatus && matchesSearch;
  });

  const totalSum = filtered.reduce((acc, t) => acc + t.amount, 0);
  const avgVal = filtered.length > 0 ? totalSum / filtered.length : 0;
  const membretadaCount = filtered.filter((t) => t.status.membretada).length;
  const invoiceCount = filtered.filter((t) => t.status.invoice).length;

  const handleExportCSV = () => {
    const headers = ['ID,Date,Advisor,Customer,Model,Amount,Method,No_Membretada,No_Factura,Membretada,Invoice'];
    const rows = filtered.map(
      (t) =>
        `${t.id},"${t.date}","${t.advisorName}","${t.customerName || ''}","${t.model}",${t.amount},"${t.method}","${t.membretadaNumber || ''}","${t.invoiceNumber || ''}",${t.status.membretada},${t.status.invoice}`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Vento166_Ventas_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 bg-[#f9f9fb]">
      {/* Header & Main Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-[#1a1c1d] tracking-tight">
            Gestión de Ventas
          </h2>
          <p className="text-[#717786] text-xs md:text-sm font-normal">
            Historial de transacciones y emisión de documentación para Vento 166 Los Reyes La Paz
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-white border border-[#c1c6d7] text-[#1a1c1d] rounded-xl text-xs font-bold hover:bg-[#e8e8ea] transition-all cursor-pointer shadow-2xs"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            <span>Exportar CSV</span>
          </button>
          <button
            onClick={onOpenModal}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#0058bc] text-white rounded-xl text-xs font-bold shadow-md shadow-[#0058bc]/20 hover:bg-[#0048a0] transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">add_circle</span>
            <span>Registrar Venta</span>
          </button>
        </div>
      </div>

      {/* Interactive Sales Calendar Component */}
      <SalesCalendar
        transactions={transactions}
        onOpenModal={onOpenModal}
        onDeleteTransaction={onDeleteTransaction}
      />

      {/* Sales Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass rounded-xl p-4 border border-white/60">
          <p className="text-[10px] font-bold text-[#717786] uppercase">Volumen Filtrado</p>
          <p className="text-xl font-black text-[#0058bc]">${totalSum.toLocaleString('en-US')}</p>
          <p className="text-[11px] text-[#717786]">{filtered.length} Unidades registradas</p>
        </div>
        <div className="glass rounded-xl p-4 border border-white/60">
          <p className="text-[10px] font-bold text-[#717786] uppercase">Ticket Promedio</p>
          <p className="text-xl font-black text-[#1a1c1d]">
            ${avgVal.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </p>
          <p className="text-[11px] text-[#717786]">Promedio por motocicleta</p>
        </div>
        <div className="glass rounded-xl p-4 border border-white/60">
          <p className="text-[10px] font-bold text-[#717786] uppercase">Membretada Lista</p>
          <p className="text-xl font-black text-emerald-600">
            {membretadaCount} / {filtered.length}
          </p>
          <p className="text-[11px] text-[#717786]">
            {filtered.length > 0 ? ((membretadaCount / filtered.length) * 100).toFixed(0) : 0}% cumplimiento
          </p>
        </div>
        <div className="glass rounded-xl p-4 border border-white/60">
          <p className="text-[10px] font-bold text-[#717786] uppercase">Facturas Emitidas</p>
          <p className="text-xl font-black text-[#0058bc]">
            {invoiceCount} / {filtered.length}
          </p>
          <p className="text-[11px] text-[#717786]">
            {filtered.length > 0 ? ((invoiceCount / filtered.length) * 100).toFixed(0) : 0}% timbradas
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="glass rounded-2xl p-4 border border-white/60 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Search box */}
          <div className="relative flex-1 min-w-[200px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#717786] material-symbols-outlined text-sm">
              search
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por cliente, modelo o folio..."
              className="w-full bg-white border border-[#c1c6d7] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#1a1c1d] focus:ring-2 focus:ring-[#0058bc]/20 outline-none"
            />
          </div>

          {/* Advisor selector */}
          <select
            value={selectedAdvisor}
            onChange={(e) => setSelectedAdvisor(e.target.value)}
            className="bg-white border border-[#c1c6d7] rounded-lg px-3 py-1.5 text-xs font-medium text-[#1a1c1d] outline-none"
          >
            <option value="all">Todos los Asesores</option>
            {advisors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.shortName}
              </option>
            ))}
          </select>

          {/* Method selector */}
          <select
            value={selectedMethod}
            onChange={(e) => setSelectedMethod(e.target.value)}
            className="bg-white border border-[#c1c6d7] rounded-lg px-3 py-1.5 text-xs font-medium text-[#1a1c1d] outline-none"
          >
            <option value="all">Todos los Métodos</option>
            {paymentMethods.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </select>

          {/* Status selector */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-[#c1c6d7] rounded-lg px-3 py-1.5 text-xs font-medium text-[#1a1c1d] outline-none"
          >
            <option value="all">Todos los Estatus</option>
            <option value="membretada">Con Membretada</option>
            <option value="invoice">Con Factura Emitida</option>
          </select>
        </div>

        {(selectedAdvisor !== 'all' || selectedMethod !== 'all' || statusFilter !== 'all' || searchTerm) && (
          <button
            onClick={() => {
              setSelectedAdvisor('all');
              setSelectedMethod('all');
              setStatusFilter('all');
              setSearchTerm('');
            }}
            className="text-xs text-[#0058bc] font-bold hover:underline"
          >
            Limpiar Filtros
          </button>
        )}
      </div>

      {/* Sales Transactions Log Table */}
      <div className="glass rounded-2xl overflow-hidden shadow-xs border border-white/60">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead className="bg-[#e8e8ea]/50">
              <tr>
                <th className="px-6 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider">Fecha</th>
                <th className="px-6 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider">Asesor</th>
                <th className="px-6 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider">Cliente</th>
                <th className="px-6 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider">Modelo</th>
                <th className="px-6 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider text-right">Monto</th>
                <th className="px-6 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider">Método de Pago</th>
                <th className="px-6 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider text-center">No. Membretada</th>
                <th className="px-6 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider text-center">No. Factura</th>
                <th className="px-6 py-4 text-[11px] font-black text-[#717786] uppercase tracking-wider text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {filtered.map((tx) => (
                <tr key={tx.id} className="hover:bg-black/[0.02] transition-colors">
                  <td className="px-6 py-4 text-xs font-medium text-[#1a1c1d] whitespace-nowrap">{tx.date}</td>
                  <td className="px-6 py-4 text-xs font-semibold text-[#1a1c1d] whitespace-nowrap">{tx.advisorName}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className="text-xs font-bold text-[#1a1c1d]">{tx.customerName || 'Cliente'}</p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          tx.advisorName.includes('Jorge') ? 'bg-[#0058bc]' : 'bg-[#9e3d00]'
                        }`}
                      ></span>
                      <span className="text-xs font-bold text-[#1a1c1d]">{tx.model}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs font-black text-[#1a1c1d] text-right whitespace-nowrap">
                    ${tx.amount.toLocaleString('en-US')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-block px-2.5 py-1 bg-white rounded-md border border-[#c1c6d7] text-[11px] font-semibold text-[#414755]">
                      {tx.method}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center whitespace-nowrap">
                    <div className="flex flex-col items-center gap-1">
                      <button
                        onClick={() => onToggleStatus(tx.id, 'membretada')}
                        title="Haz clic para cambiar estatus de Membretada"
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                          tx.status.membretada
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                      >
                        <span className="material-symbols-outlined text-xs">description</span>
                        <span>{tx.status.membretada ? 'Lista' : 'Pendiente'}</span>
                      </button>
                      <span className="text-[11px] font-mono font-bold text-[#1a1c1d]">
                        {tx.membretadaNumber ? `#${tx.membretadaNumber}` : '-'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center whitespace-nowrap">
                    <div className="flex flex-col items-center gap-1">
                      <button
                        onClick={() => onToggleStatus(tx.id, 'invoice')}
                        title="Haz clic para cambiar estatus de Factura"
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                          tx.status.invoice
                            ? 'bg-[#0058bc]/10 text-[#0058bc] hover:bg-[#0058bc]/20'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                      >
                        <span className="material-symbols-outlined text-xs">receipt_long</span>
                        <span>{tx.status.invoice ? 'Emitida' : 'Pendiente'}</span>
                      </button>
                      <span className="text-[11px] font-mono font-bold text-[#1a1c1d]">
                        {tx.invoiceNumber ? `#${tx.invoiceNumber}` : '-'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('¿Estás seguro de que deseas eliminar este registro de venta?')) {
                          onDeleteTransaction(tx.id);
                        }
                      }}
                      title="Eliminar venta"
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer border border-transparent hover:border-rose-200"
                    >
                      <span className="material-symbols-outlined text-base">delete</span>
                    </button>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-xs text-[#717786]">
                    No se encontraron transacciones con los criterios seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
