export interface VentoCategoryModels {
  category: string;
  models: string[];
}

export const paymentMethods = [
  'TDD (Débito)',
  'TDC (Contado)',
  'TDC 3 MSI',
  'TDC 6 MSI',
  'TDC 9 MSI',
  'TDC 12 MSI',
  'TDC 18 MSI',
  'TDC 24 MSI',
  'Transferencia',
  'Efectivo',
  'Financiera: Galgo',
  'Financiera: Coppel Pay',
  'Financiera: Ventocredit',
  'Financiera: Maxikash',
];

export const ventoModelsByCategory: VentoCategoryModels[] = [
  {
    category: 'Doble Propósito / Enduro / Adventure',
    models: [
      'Alpina 300',
      'Crossmax 250',
      'Crossmax 330 Rally',
      'Nitrox T3 300',
      'Xplor 190 2.0',
      'Yuma 250',
      'Dakar 330',
      'Reptile Trek 200',
      'Gladiator 200 2.0',
    ],
  },
  {
    category: 'Café Racer / Chopper / Naked / Sport',
    models: [
      'Rocketman Platinum 300',
      'Thunderstar 300 S',
      'Screamer 300',
      'Cyclone 210',
      'Tornado 300',
      'Storm 300 2.0',
      'Cougar 250',
      'Thriller 250',
      'Colt 300',
      'Corsel 300',
    ],
  },
  {
    category: 'Trabajo',
    models: [
      'Workman 250',
      'Rex 350 / 550',
    ],
  },
  {
    category: 'Motonetas y Scooters',
    models: [
      'Axus 170',
      'Atom 170 2.0',
      'Ruda 170 F3',
      'Spirit 170 ZX',
      'Terra 170 S',
      'Phantom 170 S',
      'Streetrod 170',
      'Hipster 170',
      'Blast 125',
      'Spectra 7I',
      'Rapid 125',
      'Xpress Sport 170',
      'Intrepid 125 SX',
      'Ryder 190 5.0',
      'Lithium 190 5.0',
      'Ovni 170',
      'Ovni Track 170',
    ],
  },
];

// Flat list of full model display names (e.g., "Vento Alpina 300" or "Alpina 300")
export const allVentoModelsWithBrand = ventoModelsByCategory.flatMap((c) =>
  c.models.map((m) => `Vento ${m}`)
);

export const allVentoModelsRaw = ventoModelsByCategory.flatMap((c) => c.models);
