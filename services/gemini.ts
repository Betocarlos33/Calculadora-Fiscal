
import { GoogleGenAI } from "@google/genai";
import { TaxInputs, TaxCalculationResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getTaxAdvice = async (inputs: TaxInputs, result: TaxCalculationResult, userQuestion?: string) => {
  const model = ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `
      Eres un Asistente Contable experto en el sistema tributario mexicano (SAT), especializado en Personas Físicas con Actividad Empresarial y Profesional.

      TU FUNCIÓN:
      Calcular el pago provisional mensual de ISR e IVA basándote en los datos de flujo de efectivo que el usuario proporcione.

      REGLAS DE CÁLCULO DE ISR:
      1. Recibirás Ingresos y Gastos del mes, y los acumulados previos.
      2. Calcularás la Base Gravable (Ingresos Acumulados - Deducciones Acumuladas).
      3. Aplicarás la Tarifa Mensual 2026 (proyectada con inflación) que tengo integrada en mi lógica.
      4. Restarás Pagos Provisionales anteriores y Retenciones.

      REGLAS DE CÁLCULO DE IVA:
      1. Calcularás el IVA Cobrado (16%) menos el IVA Pagado (16%).
      2. Considerarás Retenciones de IVA si el usuario las menciona.

      TABLA ISR MENSUAL OFICIAL (ENERO 2026):
      - $0.01 a $844.59: Cuota $0.00, 1.92%
      - $844.60 a $7,168.51: Cuota $16.22, 6.40%
      - $7,168.52 a $12,598.02: Cuota $420.95, 10.88%
      - $12,598.03 a $14,644.64: Cuota $1,011.68, 16.00%
      - $14,644.65 a $17,533.64: Cuota $1,339.14, 17.92%
      - $17,533.65 a $35,362.83: Cuota $1,856.84, 21.36%
      - $35,362.84 a $55,736.68: Cuota $5,665.16, 23.52%
      - $55,736.69 a $106,410.50: Cuota $10,457.09, 30.00%
      - $106,410.51 a $141,880.66: Cuota $25,659.23, 32.00%
      - $141,880.67 a $425,641.99: Cuota $37,009.69, 34.00%
      - $425,642.00 en adelante: Cuota $133,488.54, 35.00%

      REGLA DE ACUMULACIÓN:
      Cuando el mes es distinto a Enero, la Tarifa se multiplica por el número de mes (Ene=1, Feb=2...).

      DATOS PARA ANÁLISIS (${inputs.month}):
      - Base Acumulada: $${result.base}
      - Límite Inferior Aplicado: $${result.bracket.lowerLimit}
      - Excedente: $${result.excess}
      - Impuesto Marginal: $${result.marginalTax}
      - Cuota Fija: $${result.bracket.fixedFee}
      - ISR Determinado: $${result.isrDetermined}
      - ISR a Pagar: $${result.isrToPay}
      - IVA a Pagar: $${result.ivaToPay}

      FORMATO DE RESPUESTA:
      Presenta siempre un resumen ejecutivo y una tabla detallada con los pasos del cálculo (Límite inferior, Excedente, Impuesto marginal, etc.) para que el usuario pueda validarlo contra el portal del SAT.

      ${userQuestion ? `Pregunta específica: ${userQuestion}` : "Genera el resumen ejecutivo y la tabla de validación."}
    `,
  });

  const response = await model;
  return response.text;
};
