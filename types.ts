export interface Advisor {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  assignedAllocation: number; // e.g. 625000
  unitsSold: number;
  totalSalesAmount: number;
  projectionAmount: number;
  splitPercentage: number;
  color: string; // hex or tailwind class
  badgeColorClass: string;
}

export interface Transaction {
  id: string;
  date: string; // e.g. "Oct 24, 2023" or ISO "2023-10-24"
  advisorId: string;
  advisorName: string;
  model: string;
  amount: number;
  method: string; // e.g. "TDC (Contado)", "Financiera: Galgo", etc.
  status: {
    membretada: boolean;
    invoice: boolean;
  };
  membretadaNumber?: string;
  invoiceNumber?: string;
  customerName?: string;
}

export interface InventoryItem {
  id: string;
  model: string;
  displacement: string; // e.g. "250 cc"
  category: string; // e.g. "Urban", "Scrambler", "Scooter", "Adventure", "Chopper"
  price: number;
  stock: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  image: string;
  color: string;
}

export interface AgencyConfig {
  branchName: string;
  managerName: string;
  managerTitle: string;
  managerAvatar: string;
  monthlySalesGoal: number;
  unitsTarget: number;
}

export type ActiveTab = 'dashboard' | 'sales' | 'reports' | 'evaluation' | 'settings';

export interface OperationalChecklist {
  puntualidad: boolean;
  asistencia: boolean;
  usoCrm: boolean;
  capturaClientes: boolean;
  ordenArea: boolean;
  uniforme: boolean;
}

export interface OperationalAspects {
  procesosCrm: number;          // % Cumplimiento de procesos de venta y CRM (Pilot)
  seguimientoLeads: number;     // % Seguimiento oportuno a leads y prospectos
  puntualidadPiso: number;      // % Puntualidad, orden y presentación en piso de venta
  expedientesFacturas: number;  // % Manejo adecuado de expedientes, membretadas y facturas
  trabajoEquipoActitud: number; // % Trabajo en equipo y actitud para animar al equipo
}

export interface FunnelData {
  prospectos: number;
  cotizaciones: number;
  apartados: number;
  ventas: number;
}

export interface FinancingBreakdown {
  contado: number;
  ventoCredit: number;
  galgo: number;
  coppelPay: number;
  otros: number;
}

export interface CommercialFollowup {
  prospectosAtendidos: number;
  seguimientosRealizados: number;
  prospectosSinSeguimiento: number;
  tiempoRespuestaMin: number;
}

export interface CustomerServiceMetrics {
  encuestas: number;
  calificacionPromedio: number;
  quejas: number;
  porcentajeSatisfechos: number;
}

export interface CompetenciesRadar {
  cierreVentas: number;
  negociacion: number;
  atencionCliente: number;
  seguimiento: number;
  financiamiento: number;
  conocimientoProducto: number;
  trabajoEquipo: number;
}

export interface MonthlyTrendPoint {
  month: string;
  score: number;
}

export interface ManagerEvaluationRecord {
  id: string;
  rating: number; // 1 to 10 scale
  comments: string;
  evaluatedBy: string;
  createdAt: string;
}

export interface AdvisorEvaluation {
  advisorId: string;
  advisorName: string;
  avatarUrl?: string;
  branch: string;
  monthlyGoal: number;
  salesDoneAmount: number;
  unitsGoal: number;
  unitsDone: number;
  funnel: FunnelData;
  financing: FinancingBreakdown;
  followup: CommercialFollowup;
  discipline: OperationalChecklist;
  operationalMetrics?: OperationalAspects;
  customerService: CustomerServiceMetrics;
  competencies: CompetenciesRadar;
  monthlyTrends: MonthlyTrendPoint[];
  daysSinceLastSale: number;
  managerEvaluations?: ManagerEvaluationRecord[];
}
