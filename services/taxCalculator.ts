
import { TaxBracket, TaxInputs, TaxCalculationResult } from '../types';
import { ISR_TABLE_2026, MONTHS } from '../constants';

export const calculateTaxes = (inputs: TaxInputs): TaxCalculationResult => {
  const monthIndex = MONTHS.indexOf(inputs.month) + 1;
  
  // Rule: Base Acumulada = (Ingresos Totales del año - Gastos Totales del año)
  const totalIncome = inputs.incomeCurrentMonth + inputs.accumulatedIncomePrevious;
  const totalExpenses = inputs.expensesCurrentMonth + inputs.accumulatedExpensesPrevious;
  const base = Math.max(0, totalIncome - totalExpenses);

  // Rule: Tabla del Mes = (Tarifa Base * Número del Mes correspondiente)
  const adjustedTable: TaxBracket[] = ISR_TABLE_2026.map(bracket => ({
    lowerLimit: Number((bracket.lowerLimit * monthIndex).toFixed(2)),
    upperLimit: bracket.upperLimit ? Number((bracket.upperLimit * monthIndex).toFixed(2)) : null,
    fixedFee: Number((bracket.fixedFee * monthIndex).toFixed(2)),
    rate: bracket.rate
  }));

  // Find corresponding adjusted bracket
  const bracket = adjustedTable.find(b => 
    base >= b.lowerLimit && (b.upperLimit === null || base <= b.upperLimit)
  ) || adjustedTable[0];

  const excess = base - bracket.lowerLimit;
  const marginalTax = excess * bracket.rate;
  const isrDetermined = marginalTax + bracket.fixedFee;
  
  // Rule: ISR a Pagar = ISR Determinado - Pagos Provisionales anteriores - Retenciones
  const isrToPay = Math.max(0, isrDetermined - inputs.previousISRPayments - inputs.isrtRetainedCurrent);

  // IVA Calculations (16% standard)
  const ivaCobrado = inputs.incomeCurrentMonth * 0.16;
  const ivaPagado = inputs.expensesCurrentMonth * 0.16;
  const ivaToPay = Math.max(0, ivaCobrado - ivaPagado - inputs.ivaRetainedCurrent);

  return {
    base,
    bracket,
    excess,
    marginalTax,
    isrDetermined,
    isrToPay,
    ivaCobrado,
    ivaPagado,
    ivaToPay,
    totalIncome,
    totalExpenses
  };
};
