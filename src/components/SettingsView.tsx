import React, { useState } from 'react';
import { AgencyConfig, Advisor } from '../types';

interface SettingsViewProps {
  agencyConfig: AgencyConfig;
  advisors: Advisor[];
  onUpdateConfig: (newConfig: AgencyConfig) => void;
  onUpdateAdvisors: (newAdvisors: Advisor[]) => void;
  onOpenResetModal?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  agencyConfig,
  advisors,
  onUpdateConfig,
  onUpdateAdvisors,
  onOpenResetModal,
}) => {
  const [config, setConfig] = useState<AgencyConfig>(agencyConfig);
  const [localAdvisors, setLocalAdvisors] = useState<Advisor[]>(advisors);
  const [savedMessage, setSavedMessage] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig(config);
    onUpdateAdvisors(localAdvisors);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  const handleAdvisorChange = (id: string, field: keyof Advisor, value: any) => {
    setLocalAdvisors((prev) =>
      prev.map((adv) => (adv.id === id ? { ...adv, [field]: value } : adv))
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-[#f9f9fb]">
      <div>
        <h2 className="text-2xl md:text-3xl font-black text-[#1a1c1d] tracking-tight">
          Configuración Gerencial
        </h2>
        <p className="text-[#717786] text-xs md:text-sm font-normal">
          Ajustes de agencia, asignación de metas y parámetros de asesores
        </p>
      </div>

      {savedMessage && (
        <div className="bg-emerald-100 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-xs font-bold animate-in fade-in flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">check_circle</span>
          <span>¡Configuración guardada correctamente! Todos los dashboards han sido actualizados.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
        {/* Agency Info */}
        <div className="glass rounded-2xl p-6 border border-white/60 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-[#1a1c1d] border-b border-black/5 pb-2">
            Información de la Agencia
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#717786] uppercase">Nombre de Sucursal</label>
              <input
                type="text"
                value={config.branchName}
                onChange={(e) => setConfig({ ...config, branchName: e.target.value })}
                className="w-full bg-white border border-[#c1c6d7] rounded-lg px-3 py-2 text-xs font-medium text-[#1a1c1d] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#717786] uppercase">Gerente General</label>
              <input
                type="text"
                value={config.managerName}
                onChange={(e) => setConfig({ ...config, managerName: e.target.value })}
                className="w-full bg-white border border-[#c1c6d7] rounded-lg px-3 py-2 text-xs font-medium text-[#1a1c1d] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#717786] uppercase">Puesto Gerencial</label>
              <input
                type="text"
                value={config.managerTitle}
                onChange={(e) => setConfig({ ...config, managerTitle: e.target.value })}
                className="w-full bg-white border border-[#c1c6d7] rounded-lg px-3 py-2 text-xs font-medium text-[#1a1c1d] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#717786] uppercase">Meta Mensual Global ($)</label>
              <input
                type="number"
                value={config.monthlySalesGoal}
                onChange={(e) => setConfig({ ...config, monthlySalesGoal: parseFloat(e.target.value) || 0 })}
                className="w-full bg-white border border-[#c1c6d7] rounded-lg px-3 py-2 text-xs font-bold text-[#0058bc] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#717786] uppercase">Meta de Unidades</label>
              <input
                type="number"
                value={config.unitsTarget}
                onChange={(e) => setConfig({ ...config, unitsTarget: parseInt(e.target.value, 10) || 0 })}
                className="w-full bg-white border border-[#c1c6d7] rounded-lg px-3 py-2 text-xs font-bold text-[#1a1c1d] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Advisors Allocation */}
        <div className="glass rounded-2xl p-6 border border-white/60 shadow-xs space-y-6">
          <h3 className="text-base font-bold text-[#1a1c1d] border-b border-black/5 pb-2">
            Asignación por Asesor de Ventas
          </h3>

          <div className="space-y-6">
            {localAdvisors.map((adv) => (
              <div key={adv.id} className="p-4 bg-white/70 rounded-xl border border-black/5 space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs"
                    style={{ backgroundColor: adv.color }}
                  >
                    {adv.initials}
                  </div>
                  <h4 className="text-sm font-bold text-[#1a1c1d]">{adv.name}</h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#717786] uppercase">
                      Nombre Corto / Alias
                    </label>
                    <input
                      type="text"
                      value={adv.shortName}
                      onChange={(e) => handleAdvisorChange(adv.id, 'shortName', e.target.value)}
                      className="w-full bg-white border border-[#c1c6d7] rounded-lg px-2.5 py-1.5 text-xs text-[#1a1c1d] outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#717786] uppercase">
                      Monto Asignado ($)
                    </label>
                    <input
                      type="number"
                      value={adv.assignedAllocation}
                      onChange={(e) =>
                        handleAdvisorChange(adv.id, 'assignedAllocation', parseFloat(e.target.value) || 0)
                      }
                      className="w-full bg-white border border-[#c1c6d7] rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#1a1c1d] outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#717786] uppercase">
                      Porcentaje Split (%)
                    </label>
                    <input
                      type="number"
                      value={adv.splitPercentage}
                      onChange={(e) =>
                        handleAdvisorChange(adv.id, 'splitPercentage', parseFloat(e.target.value) || 0)
                      }
                      className="w-full bg-white border border-[#c1c6d7] rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#1a1c1d] outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Reset Section */}
        {onOpenResetModal && (
          <div className="bg-rose-50/60 rounded-2xl p-6 border border-rose-200/80 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                <span className="material-symbols-outlined text-xl">lock_reset</span>
              </div>
              <div>
                <h3 className="text-sm font-black text-rose-950 uppercase tracking-wide">
                  Mantenimiento y Reinicio de Mes
                </h3>
                <p className="text-xs text-rose-800 font-medium">
                  Reinicia el historial de ventas del sistema para dar inicio a un nuevo periodo contable.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-rose-200/60">
              <p className="text-xs text-rose-900 font-medium max-w-lg">
                Se solicitará la clave PIN secreta (4 dígitos) para confirmar la operación y limpiar acumulados, tablas y calendario.
              </p>

              <button
                type="button"
                onClick={onOpenResetModal}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md shadow-rose-600/20 shrink-0 flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-base">lock</span>
                <span>Ingresar PIN de Reinicio</span>
              </button>
            </div>
          </div>
        )}

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-8 py-3 bg-[#0058bc] text-white rounded-xl font-bold text-xs shadow-lg shadow-[#0058bc]/20 hover:bg-[#0048a0] transition-all cursor-pointer"
          >
            Guardar Cambios
          </button>
        </div>
      </form>
    </div>
  );
};
