
export interface TaxBracket {
  lowerLimit: number;
  upperLimit: number | null;
  fixedFee: number;
  rate: number;
}

export interface TaxInputs {
  month: string;
  incomeCurrentMonth: number;
  expensesCurrentMonth: number;
  accumulatedIncomePrevious: number;
  accumulatedExpensesPrevious: number;
  previousISRPayments: number;
  isrtRetainedCurrent: number;
  ivaRetainedCurrent: number;
}

export interface TaxCalculationResult {
  base: number;
  bracket: TaxBracket;
  excess: number;
  marginalTax: number;
  isrDetermined: number;
  isrToPay: number;
  ivaCobrado: number;
  ivaPagado: number;
  ivaToPay: number;
  totalIncome: number;
  totalExpenses: number;
}

export interface TaxRecord {
  id: string;
  date: string;
  inputs: TaxInputs;
  result: TaxCalculationResult;
}
