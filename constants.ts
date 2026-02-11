
import { TaxBracket } from './types';

export const ISR_TABLE_2026: TaxBracket[] = [
  { lowerLimit: 0.01, upperLimit: 844.59, fixedFee: 0.00, rate: 0.0192 },
  { lowerLimit: 844.60, upperLimit: 7168.51, fixedFee: 16.22, rate: 0.0640 },
  { lowerLimit: 7168.52, upperLimit: 12598.02, fixedFee: 420.95, rate: 0.1088 },
  { lowerLimit: 12598.03, upperLimit: 14644.64, fixedFee: 1011.68, rate: 0.1600 },
  { lowerLimit: 14644.65, upperLimit: 17533.64, fixedFee: 1339.14, rate: 0.1792 },
  { lowerLimit: 17533.65, upperLimit: 35362.83, fixedFee: 1856.84, rate: 0.2136 },
  { lowerLimit: 35362.84, upperLimit: 55736.68, fixedFee: 5665.16, rate: 0.2352 },
  { lowerLimit: 55736.69, upperLimit: 106410.50, fixedFee: 10457.09, rate: 0.3000 },
  { lowerLimit: 106410.51, upperLimit: 141880.66, fixedFee: 25659.23, rate: 0.3200 },
  { lowerLimit: 141880.67, upperLimit: 425641.99, fixedFee: 37009.69, rate: 0.3400 },
  { lowerLimit: 425642.00, upperLimit: null, fixedFee: 133488.54, rate: 0.3500 },
];

export const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];
