import { Advisor, Transaction, InventoryItem, AgencyConfig } from '../types';
import { paymentMethods, ventoModelsByCategory } from './ventoCatalog';

export const initialAgencyConfig: AgencyConfig = {
  branchName: 'Vento 166 Los Reyes La Paz',
  managerName: 'Leonardo Castrejón',
  managerTitle: 'Manager Los Reyes La Paz',
  managerAvatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAMLqtw2rXAnBu_OZWN3l2M4kduxRbJV2F0dLG5oMcySAh1jeRm6EoPbpCL3AmWHhBd3XWMq1iLgRxLv1OWfOjfsqZBXR7lhvG4G7gcXtb6W-KlWeQqkPPNXMtaRQhq4GRuLoqUFWaZlQf-z4DcMNJQ-EoFbCCMjk781U6UZTtcTjB60Yc-YrQ8BTeXIhAw9TNzsrfUvwK7VrFZ4LBswlzEaXUv6nXDBK5bidYfFdaX8T175edV1yKa0g',
  monthlySalesGoal: 1250000,
  unitsTarget: 35,
};

export const initialAdvisors: Advisor[] = [
  {
    id: 'adv-1',
    name: 'Jorge Bryan Salas Guerrero',
    shortName: 'Jorge Salas',
    initials: 'JS',
    assignedAllocation: 625000,
    unitsSold: 13,
    totalSalesAmount: 460500,
    projectionAmount: 630000,
    splitPercentage: 50,
    color: '#0058bc',
    badgeColorClass: 'bg-[#0058bc]',
  },
  {
    id: 'adv-2',
    name: 'Jesús Eduardo Guía Blanco',
    shortName: 'Jesús Guía',
    initials: 'JG',
    assignedAllocation: 625000,
    unitsSold: 11,
    totalSalesAmount: 389500,
    projectionAmount: 530000,
    splitPercentage: 50,
    color: '#9e3d00',
    badgeColorClass: 'bg-[#9e3d00]',
  },
];

export const initialTransactions: Transaction[] = [
  {
    id: 'tx-01',
    date: '31 jul 2026',
    advisorId: 'adv-1',
    advisorName: 'Jorge Salas',
    model: 'Vento Alpina 300',
    amount: 52990,
    method: 'TDC (Contado)',
    status: { membretada: true, invoice: true },
    membretadaNumber: 'MB-2026-001',
    invoiceNumber: 'FAC-10491',
    customerName: 'Carlos Mendoza'
  },
  {
    id: 'tx-02',
    date: '30 jul 2026',
    advisorId: 'adv-2',
    advisorName: 'Jesús Guía',
    model: 'Vento Rocketman Platinum 300',
    amount: 48500,
    method: 'Financiera: Galgo',
    status: { membretada: true, invoice: false },
    membretadaNumber: 'MB-2026-002',
    invoiceNumber: 'FAC-10492',
    customerName: 'Roberto Gómez'
  },
  {
    id: 'tx-03',
    date: '28 jul 2026',
    advisorId: 'adv-1',
    advisorName: 'Jorge Salas',
    model: 'Vento Screamer 300',
    amount: 49990,
    method: 'TDC 12 MSI',
    status: { membretada: true, invoice: true },
    membretadaNumber: 'MB-2026-003',
    invoiceNumber: 'FAC-10493',
    customerName: 'Ana Lucía Hernández'
  },
  {
    id: 'tx-04',
    date: '25 jul 2026',
    advisorId: 'adv-2',
    advisorName: 'Jesús Guía',
    model: 'Vento Storm 300 2.0',
    amount: 41990,
    method: 'Efectivo',
    status: { membretada: false, invoice: false },
    membretadaNumber: 'MB-2026-004',
    invoiceNumber: 'FAC-10494',
    customerName: 'Fernando Castillo'
  },
  {
    id: 'tx-05',
    date: '24 jul 2026',
    advisorId: 'adv-1',
    advisorName: 'Jorge Salas',
    model: 'Vento Crossmax 330 Rally',
    amount: 55990,
    method: 'Transferencia',
    status: { membretada: true, invoice: true },
    membretadaNumber: 'MB-2026-005',
    invoiceNumber: 'FAC-10495',
    customerName: 'Guillermo Rivas'
  },
  {
    id: 'tx-06',
    date: '21 jul 2026',
    advisorId: 'adv-2',
    advisorName: 'Jesús Guía',
    model: 'Vento Crossmax 250',
    amount: 39990,
    method: 'Financiera: Coppel Pay',
    status: { membretada: true, invoice: true },
    membretadaNumber: 'MB-2026-006',
    invoiceNumber: 'FAC-10496',
    customerName: 'Valeria Solís'
  },
  {
    id: 'tx-07',
    date: '18 jul 2026',
    advisorId: 'adv-1',
    advisorName: 'Jorge Salas',
    model: 'Vento Nitrox T3 300',
    amount: 46990,
    method: 'TDD (Débito)',
    status: { membretada: true, invoice: true },
    membretadaNumber: 'MB-2026-007',
    invoiceNumber: 'FAC-10497',
    customerName: 'Mariana Reyes'
  },
  {
    id: 'tx-08',
    date: '15 jul 2026',
    advisorId: 'adv-2',
    advisorName: 'Jesús Guía',
    model: 'Vento Thunderstar 300 S',
    amount: 44990,
    method: 'Financiera: Ventocredit',
    status: { membretada: true, invoice: false },
    membretadaNumber: 'MB-2026-008',
    invoiceNumber: 'FAC-10498',
    customerName: 'Ignacio Ortiz'
  },
  {
    id: 'tx-09',
    date: '12 jul 2026',
    advisorId: 'adv-1',
    advisorName: 'Jorge Salas',
    model: 'Vento Dakar 330',
    amount: 58990,
    method: 'Financiera: Maxikash',
    status: { membretada: true, invoice: true },
    membretadaNumber: 'MB-2026-009',
    invoiceNumber: 'FAC-10499',
    customerName: 'Sofía Álvarez'
  },
  {
    id: 'tx-10',
    date: '10 jul 2026',
    advisorId: 'adv-2',
    advisorName: 'Jesús Guía',
    model: 'Vento Axus 170',
    amount: 32500,
    method: 'TDC 6 MSI',
    status: { membretada: true, invoice: true },
    membretadaNumber: 'MB-2026-010',
    invoiceNumber: 'FAC-10500',
    customerName: 'David Silva'
  },
  {
    id: 'tx-11',
    date: '07 jul 2026',
    advisorId: 'adv-1',
    advisorName: 'Jorge Salas',
    model: 'Vento Tornado 300',
    amount: 43990,
    method: 'TDC 18 MSI',
    status: { membretada: true, invoice: true },
    membretadaNumber: 'MB-2026-011',
    invoiceNumber: 'FAC-10501',
    customerName: 'Hugo Delgado'
  },
  {
    id: 'tx-12',
    date: '03 jul 2026',
    advisorId: 'adv-2',
    advisorName: 'Jesús Guía',
    model: 'Vento Workman 250',
    amount: 34990,
    method: 'TDC 24 MSI',
    status: { membretada: true, invoice: true },
    membretadaNumber: 'MB-2026-012',
    invoiceNumber: 'FAC-10502',
    customerName: 'Lorena Paredes'
  }
];

export const initialInventory: InventoryItem[] = [
  {
    id: 'inv-1',
    model: 'Vento Alpina 300',
    displacement: '300 cc',
    category: 'Doble Propósito / Enduro / Adventure',
    price: 52990,
    stock: 5,
    status: 'In Stock',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80',
    color: '#0058bc'
  },
  {
    id: 'inv-2',
    model: 'Vento Crossmax 330 Rally',
    displacement: '330 cc',
    category: 'Doble Propósito / Enduro / Adventure',
    price: 55990,
    stock: 4,
    status: 'In Stock',
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
    color: '#9e3d00'
  },
  {
    id: 'inv-3',
    model: 'Vento Rocketman Platinum 300',
    displacement: '300 cc',
    category: 'Café Racer / Chopper / Naked / Sport',
    price: 48500,
    stock: 3,
    status: 'Low Stock',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    color: '#0058bc'
  },
  {
    id: 'inv-4',
    model: 'Vento Screamer 300',
    displacement: '300 cc',
    category: 'Café Racer / Chopper / Naked / Sport',
    price: 49990,
    stock: 5,
    status: 'In Stock',
    image: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=600&q=80',
    color: '#9e3d00'
  },
  {
    id: 'inv-5',
    model: 'Vento Workman 250',
    displacement: '250 cc',
    category: 'Trabajo',
    price: 34990,
    stock: 8,
    status: 'In Stock',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80',
    color: '#0058bc'
  },
  {
    id: 'inv-6',
    model: 'Vento Axus 170',
    displacement: '170 cc',
    category: 'Motonetas y Scooters',
    price: 32500,
    stock: 6,
    status: 'In Stock',
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
    color: '#4c4aca'
  },
  {
    id: 'inv-7',
    model: 'Vento Nitrox T3 300',
    displacement: '300 cc',
    category: 'Doble Propósito / Enduro / Adventure',
    price: 46990,
    stock: 2,
    status: 'Low Stock',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    color: '#9e3d00'
  },
  {
    id: 'inv-8',
    model: 'Vento Thunderstar 300 S',
    displacement: '300 cc',
    category: 'Café Racer / Chopper / Naked / Sport',
    price: 44990,
    stock: 0,
    status: 'Out of Stock',
    image: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=600&q=80',
    color: '#0058bc'
  }
];

