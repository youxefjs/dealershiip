export type Condition = 'New' | 'Used' | 'CPO'

export interface Car {
  id: string
  make: string
  model: string
  year: number
  price: number
  condition: Condition
  body: 'Sedan' | 'Coupe' | 'SUV' | 'Hatchback' | 'Wagon'
  transmission: 'Automatic' | 'Manual'
  fuel: 'Petrol' | 'Electric'
  mileage: number // miles
  seats: number
  power: number // hp
  drivetrain: 'FWD' | 'RWD' | 'AWD'
  image: string
  blurb: string
  status?: 'available' | 'sold' | 'reserved'
  quantity?: number
  featured?: boolean
  highlighted?: boolean
  sort_order?: number
}

export const CARS: Car[] = [
  {
    id: 'porsche-911',
    make: 'Porsche',
    model: '911 Carrera S',
    year: 2024,
    price: 128400,
    condition: 'New',
    body: 'Coupe',
    transmission: 'Automatic',
    fuel: 'Petrol',
    mileage: 12,
    seats: 4,
    power: 443,
    drivetrain: 'RWD',
    image: '/cars/porsche-911.png',
    blurb:
      'The benchmark sports coupe in GT Silver over black leather. PDK, Sport Chrono and rear-axle steering specified from new.',
    quantity: 1,
    featured: true,
  },
  {
    id: 'audi-rs6',
    make: 'Audi',
    model: 'RS6 Avant',
    year: 2024,
    price: 126900,
    condition: 'New',
    body: 'Wagon',
    transmission: 'Automatic',
    fuel: 'Petrol',
    mileage: 8,
    seats: 5,
    power: 621,
    drivetrain: 'AWD',
    image: '/cars/audi-rs6.png',
    blurb:
      'Nardo Grey, 621 hp, and room for the dog. The super-estate that quietly embarrasses supercars.',
    quantity: 1,
    featured: true,
  },
  {
    id: 'tesla-model-3',
    make: 'Tesla',
    model: 'Model 3 Long Range',
    year: 2025,
    price: 44900,
    condition: 'New',
    body: 'Sedan',
    transmission: 'Automatic',
    fuel: 'Electric',
    mileage: 5,
    seats: 5,
    power: 498,
    drivetrain: 'AWD',
    image: '/cars/tesla-model-3.png',
    blurb:
      'Dual-motor long range in Pearl White. 341 miles of EPA range and the quietest cabin in the segment.',
    quantity: 1,
    featured: true,
  },
  {
    id: 'bmw-m4',
    make: 'BMW',
    model: 'M4 Competition',
    year: 2022,
    price: 72800,
    condition: 'Used',
    body: 'Coupe',
    transmission: 'Automatic',
    fuel: 'Petrol',
    mileage: 18450,
    seats: 4,
    power: 503,
    drivetrain: 'RWD',
    image: '/cars/bmw-m4.png',
    blurb:
      'Portimao Blue over Silverstone leather. One owner, full BMW service history, carbon bucket seats.',
    quantity: 1,
    featured: true,
  },
  {
    id: 'range-rover',
    make: 'Land Rover',
    model: 'Range Rover Autobiography',
    year: 2024,
    price: 108000,
    condition: 'New',
    body: 'SUV',
    transmission: 'Automatic',
    fuel: 'Petrol',
    mileage: 15,
    seats: 5,
    power: 523,
    drivetrain: 'AWD',
    image: '/cars/range-rover.png',
    blurb:
      'Champagne silver, executive rear seating, and the most composed ride on sale. The long way home, on purpose.',
  },
  {
    id: 'amg-gt',
    make: 'Mercedes-AMG',
    model: 'GT 63 4MATIC+',
    year: 2021,
    price: 98400,
    condition: 'Used',
    body: 'Coupe',
    transmission: 'Automatic',
    fuel: 'Petrol',
    mileage: 22900,
    seats: 4,
    power: 577,
    drivetrain: 'AWD',
    image: '/cars/amg-gt.png',
    blurb:
      'Graphite grey with a hand-built biturbo V8. Ceramic brakes, Burmester audio, documented AMG service.',
  },
  {
    id: 'audi-a4',
    make: 'Audi',
    model: 'A4 45 TFSI quattro',
    year: 2020,
    price: 28900,
    condition: 'Used',
    body: 'Sedan',
    transmission: 'Automatic',
    fuel: 'Petrol',
    mileage: 41200,
    seats: 5,
    power: 261,
    drivetrain: 'AWD',
    image: '/cars/audi-a4.png',
    blurb:
      'Glacier white, quattro all-wheel drive, virtual cockpit. The sensible choice that never feels like one.',
  },
  {
    id: 'golf-gti',
    make: 'Volkswagen',
    model: 'Golf GTI',
    year: 2021,
    price: 24500,
    condition: 'Used',
    body: 'Hatchback',
    transmission: 'Manual',
    fuel: 'Petrol',
    mileage: 35600,
    seats: 5,
    power: 241,
    drivetrain: 'FWD',
    image: '/cars/golf-gti.png',
    blurb:
      'Kings Red, six-speed manual, tartan seats. The hot hatch formula, uncorrupted after five decades.',
  },
  {
    id: 'mini-cooper',
    make: 'MINI',
    model: 'Cooper S',
    year: 2022,
    price: 27900,
    condition: 'CPO',
    body: 'Hatchback',
    transmission: 'Manual',
    fuel: 'Petrol',
    mileage: 19800,
    seats: 4,
    power: 189,
    drivetrain: 'FWD',
    image: '/cars/mini-cooper.png',
    blurb:
      'British Racing Green with white roof and mirror caps. Certified pre-owned with two years of warranty remaining.',
  },
  {
    id: 'mustang-gt',
    make: 'Ford',
    model: 'Mustang GT Fastback',
    year: 2023,
    price: 42300,
    condition: 'CPO',
    body: 'Coupe',
    transmission: 'Manual',
    fuel: 'Petrol',
    mileage: 9400,
    seats: 4,
    power: 486,
    drivetrain: 'RWD',
    image: '/cars/mustang-gt.png',
    blurb:
      'Antimatter Blue, 5.0 V8, six-speed manual, active exhaust. Certified, inspected, and properly run in.',
  },
  {
    id: 'tesla-model-y',
    make: 'Tesla',
    model: 'Model Y Long Range',
    year: 2023,
    price: 38900,
    condition: 'CPO',
    body: 'SUV',
    transmission: 'Automatic',
    fuel: 'Electric',
    mileage: 12700,
    seats: 5,
    power: 425,
    drivetrain: 'AWD',
    image: '/cars/tesla-model-y.png',
    blurb:
      'Pearl White dual motor with tow package. Certified battery health report included at handover.',
  },
  {
    id: 'mazda-3',
    make: 'Mazda',
    model: 'Mazda3 Hatchback',
    year: 2022,
    price: 19800,
    condition: 'Used',
    body: 'Hatchback',
    transmission: 'Automatic',
    fuel: 'Petrol',
    mileage: 28750,
    seats: 5,
    power: 191,
    drivetrain: 'FWD',
    image: '/cars/mazda-3.png',
    blurb:
      'Soul Red Crystal — the paint that started a thousand configurator sessions. Bose audio, heads-up display.',
  },
]

export const MAKES = [...new Set(CARS.map((c) => c.make))]
export const BODIES = [...new Set(CARS.map((c) => c.body))]
export const PRICE_MIN = Math.min(...CARS.map((c) => c.price))
export const PRICE_MAX = Math.max(...CARS.map((c) => c.price))

export const fmtPrice = (n: number) =>
  '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 })

export const fmtMiles = (n: number) =>
  n < 100 ? `${n} mi` : `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k mi`
