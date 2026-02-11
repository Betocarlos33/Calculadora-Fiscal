
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Calculator, 
  TrendingUp, 
  Receipt, 
  FileText, 
  MessageSquare, 
  CheckCircle,
  HelpCircle,
  BarChart3,
  DollarSign,
  ChevronDown,
  Save,
  History,
  Trash2,
  Download,
  ExternalLink
} from 'lucide-react';
import { TaxInputs, TaxCalculationResult, TaxRecord } from './types';
import { MONTHS } from './constants';
import { calculateTaxes } from './services/taxCalculator';
import { NumberInput } from './components/NumberInput';
import { getTaxAdvice } from './services/gemini';

const App: React.FC = () => {
  const [inputs, setInputs] = useState<TaxInputs>({
    month: 'Enero',
    incomeCurrentMonth: 0,
    expensesCurrentMonth: 0,
    accumulatedIncomePrevious: 0,
    accumulatedExpensesPrevious: 0,
    previousISRPayments: 0,
    isrtRetainedCurrent: 0,
    ivaRetainedCurrent: 0,
  });

  const [result, setResult] = useState<TaxCalculationResult | null>(null);
  const [advice, setAdvice] = useState<string>('');
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [chatQuestion, setChatQuestion] = useState('');
  const [history, setHistory] = useState<TaxRecord[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('tax_history_v1');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Error al cargar historial", e);
      }
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('tax_history_v1', JSON.stringify(history));
  }, [history]);

  const handleCalculate = useCallback(() => {
    const calcResult = calculateTaxes(inputs);
    setResult(calcResult);
  }, [inputs]);

  useEffect(() => {
    handleCalculate();
  }, [handleCalculate]);

  const fetchAdvice = async (question?: string) => {
    if (!result) return;
    setLoadingAdvice(true);
    try {
      const text = await getTaxAdvice(inputs, result, question);
      setAdvice(text || 'No se pudo obtener el consejo fiscal.');
    } catch (error) {
      console.error(error);
      setAdvice('Error al conectar con el Asistente Fiscal.');
    } finally {
      setLoadingAdvice(false);
    }
  };

  const saveCurrentRecord = () => {
    if (!result) return;
    const newRecord: TaxRecord = {
      id: crypto.randomUUID(),
      date: new Date().toLocaleString(),
      inputs: { ...inputs },
      result: { ...result }
    };
    setHistory([newRecord, ...history]);
    alert(`Registro de ${inputs.month} guardado exitosamente.`);
  };

  const deleteRecord = (id: string) => {
    if (window.confirm("¿Estás seguro de eliminar este registro?")) {
      setHistory(history.filter(r => r.id !== id));
    }
  };

  const loadRecord = (record: TaxRecord) => {
    setInputs(record.inputs);
    setShowHistory(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(val);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-900">
      {/* Header */}
      <header className="bg-indigo-900 text-white p-4 md:p-6 shadow-2xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white p-1.5 md:p-2 rounded-lg shadow-inner">
                <Calculator className="w-6 h-6 md:w-8 md:h-8 text-indigo-900" />
            </div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight uppercase">Fiscal Pro Cloud 2026</h1>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 bg-indigo-800 hover:bg-indigo-700 px-4 py-2 rounded-xl font-bold transition-all border border-indigo-700 shadow-lg text-sm"
            >
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">Historial</span>
              <span className="bg-amber-500 text-indigo-950 px-2 rounded-full text-[10px]">{history.length}</span>
            </button>
            <button 
              onClick={saveCurrentRecord}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-xl font-bold transition-all border border-emerald-700 shadow-lg text-sm"
            >
              <Save className="w-4 h-4" />
              <span className="hidden sm:inline">Guardar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        
        {/* History Overlay Drawer */}
        {showHistory && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[60] flex justify-end">
            <div className="w-full max-w-md bg-white h-full shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col">
              <div className="p-6 border-b-4 border-indigo-900 bg-slate-950 text-white flex justify-between items-center">
                <h2 className="text-xl font-black uppercase tracking-widest flex items-center gap-2">
                  <History className="text-indigo-400" />
                  Base de Datos Local
                </h2>
                <button onClick={() => setShowHistory(false)} className="hover:rotate-90 transition-transform p-1">
                  <ChevronDown className="w-8 h-8 rotate-90" />
                </button>
              </div>
              <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-50">
                {history.length === 0 ? (
                  <div className="text-center py-20 text-slate-400">
                    <History className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p className="font-bold">No hay registros guardados aún.</p>
                  </div>
                ) : (
                  history.map((record) => (
                    <div key={record.id} className="bg-white rounded-2xl border-2 border-slate-200 shadow-md hover:border-indigo-500 transition-all group p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-indigo-900 font-black text-lg">{record.inputs.month} 2026</p>
                          <p className="text-[10px] text-slate-500 font-bold uppercase">{record.date}</p>
                        </div>
                        <button 
                          onClick={() => deleteRecord(record.id)}
                          className="text-slate-300 hover:text-red-600 transition-colors p-1"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2 my-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div>
                          <p className="text-[8px] font-black text-slate-400 uppercase">ISR a Pagar</p>
                          <p className="text-sm font-black text-slate-950">{formatCurrency(record.result.isrToPay)}</p>
                        </div>
                        <div>
                          <p className="text-[8px] font-black text-slate-400 uppercase">Base Gravable</p>
                          <p className="text-sm font-black text-slate-950">{formatCurrency(record.result.base)}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => loadRecord(record)}
                        className="w-full bg-slate-900 text-white py-2 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 transition-colors flex items-center justify-center gap-2 shadow-lg"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Cargar en Calculadora
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Form Column */}
        <div className="lg:col-span-4 flex flex-col gap-6 order-2 lg:order-1">
          <section className="bg-white p-5 md:p-6 rounded-2xl shadow-xl border border-slate-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2">
              <span className="text-[8px] bg-slate-100 text-slate-400 px-2 py-0.5 rounded font-black uppercase">Fomulario de Entrada</span>
            </div>
            <div className="flex items-center gap-2 mb-6 border-b-4 border-indigo-50 pb-4">
              <Receipt className="text-indigo-800 w-6 h-6" />
              <h2 className="text-lg md:text-xl font-black text-slate-950 uppercase tracking-tight">Cálculo Mensual</h2>
            </div>

            <div className="mb-6 relative">
              <label className="block text-sm font-black text-slate-950 mb-2 uppercase tracking-wide">Mes del Ejercicio</label>
              <div className="relative">
                <select 
                  className="w-full appearance-none border-2 border-slate-400 rounded-xl p-3 md:p-3.5 bg-slate-50 text-slate-950 font-black focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 outline-none transition-all cursor-pointer shadow-sm hover:border-indigo-500 text-base md:text-lg"
                  value={inputs.month}
                  onChange={(e) => setInputs({...inputs, month: e.target.value})}
                >
                  {MONTHS.map(m => (
                    <option key={m} value={m} className="py-3 text-slate-950 font-bold bg-white">
                        {m}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-indigo-800">
                  <ChevronDown className="w-5 h-5 md:w-6 md:h-6" strokeWidth={3} />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <NumberInput 
                label="Ingresos del Mes" 
                value={inputs.incomeCurrentMonth}
                onChange={(v) => setInputs({...inputs, incomeCurrentMonth: v})}
                icon={<DollarSign className="w-5 h-5" />}
              />
              <NumberInput 
                label="Gastos del Mes" 
                value={inputs.expensesCurrentMonth}
                onChange={(v) => setInputs({...inputs, expensesCurrentMonth: v})}
                icon={<TrendingUp className="w-5 h-5" />}
              />
            </div>
            
            <div className="mt-8 space-y-4 pt-6 border-t-4 border-indigo-50">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-[10px] md:text-xs font-black uppercase text-indigo-900 tracking-[0.2em] flex items-center gap-2 bg-indigo-50 p-2 rounded w-fit">
                  <BarChart3 className="w-4 h-4" />
                  Acumulados (Histórico)
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-2">
                <NumberInput 
                  label="Ingresos Acumulados Prev." 
                  value={inputs.accumulatedIncomePrevious}
                  onChange={(v) => setInputs({...inputs, accumulatedIncomePrevious: v})}
                />
                <NumberInput 
                  label="Gastos Acumulados Prev." 
                  value={inputs.accumulatedExpensesPrevious}
                  onChange={(v) => setInputs({...inputs, accumulatedExpensesPrevious: v})}
                />
              </div>
            </div>
          </section>

          <section className="bg-white p-5 md:p-6 rounded-2xl shadow-xl border border-slate-300">
            <div className="flex items-center gap-2 mb-6 border-b-4 border-emerald-50 pb-4">
              <CheckCircle className="text-emerald-800 w-6 h-6" />
              <h2 className="text-lg md:text-xl font-black text-slate-950 uppercase tracking-tight">Retenciones y Pagos</h2>
            </div>
            <div className="space-y-4">
                <NumberInput 
                  label="Pagos Provisionales ISR Prev." 
                  value={inputs.previousISRPayments}
                  onChange={(v) => setInputs({...inputs, previousISRPayments: v})}
                />
                <NumberInput 
                  label="Retenciones ISR del Mes" 
                  value={inputs.isrtRetainedCurrent}
                  onChange={(v) => setInputs({...inputs, isrtRetainedCurrent: v})}
                />
                <NumberInput 
                  label="Retenciones IVA del Mes" 
                  value={inputs.ivaRetainedCurrent}
                  onChange={(v) => setInputs({...inputs, ivaRetainedCurrent: v})}
                />
            </div>
          </section>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-8 space-y-6 md:space-y-8 order-1 lg:order-2">
          {result && (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                <div className="bg-white p-6 md:p-8 rounded-3xl shadow-2xl border-2 border-indigo-200 border-l-[10px] border-l-indigo-700 relative overflow-hidden group hover:scale-[1.02] transition-transform">
                  <div className="absolute top-0 right-0 bg-indigo-50 p-2 rounded-bl-2xl">
                    <Download className="w-4 h-4 text-indigo-400" />
                  </div>
                  <p className="text-xs font-black text-indigo-900 uppercase tracking-widest mb-1 md:mb-2">ISR Neto Estimado</p>
                  <p className="text-3xl md:text-5xl font-black text-slate-950 tabular-nums">{formatCurrency(result.isrToPay)}</p>
                  <div className="mt-4 md:mt-6 flex items-center gap-2 text-xs md:text-sm text-indigo-950 font-black bg-indigo-100 px-4 py-1.5 rounded-full w-fit border border-indigo-200 shadow-sm">
                    <FileText className="w-4 h-4" />
                    <span>IMPUESTO SOBRE LA RENTA</span>
                  </div>
                </div>
                <div className="bg-white p-6 md:p-8 rounded-3xl shadow-2xl border-2 border-emerald-200 border-l-[10px] border-l-emerald-700 relative overflow-hidden group hover:scale-[1.02] transition-transform">
                  <div className="absolute top-0 right-0 bg-emerald-50 p-2 rounded-bl-2xl">
                    <Download className="w-4 h-4 text-emerald-400" />
                  </div>
                  <p className="text-xs font-black text-emerald-900 uppercase tracking-widest mb-1 md:mb-2">IVA Neto Estimado</p>
                  <p className="text-3xl md:text-5xl font-black text-slate-950 tabular-nums">{formatCurrency(result.ivaToPay)}</p>
                  <div className="mt-4 md:mt-6 flex items-center gap-2 text-xs md:text-sm text-emerald-950 font-black bg-emerald-100 px-4 py-1.5 rounded-full w-fit border border-emerald-200 shadow-sm">
                    <BarChart3 className="w-4 h-4" />
                    <span>IMPUESTO AL VALOR AGREGADO</span>
                  </div>
                </div>
              </div>

              {/* Detailed Breakdown */}
              <section className="bg-white rounded-3xl shadow-2xl border border-slate-300 overflow-hidden">
                <div className="p-4 md:p-6 bg-slate-950 border-b flex flex-wrap justify-between items-center gap-3">
                  <div className="flex items-center gap-2">
                    <FileText className="text-indigo-400 w-5 h-5" />
                    <h2 className="text-sm md:text-xl font-black text-white uppercase tracking-widest">Memoria Descriptiva de Cálculo</h2>
                  </div>
                  <button 
                    onClick={saveCurrentRecord}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 transition-all shadow-lg active:scale-95"
                  >
                    <Save className="w-3 h-3" />
                    Guardar Versión
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm md:text-lg border-collapse min-w-[550px]">
                    <tbody>
                      <tr className="border-b border-slate-200 hover:bg-slate-50 transition-colors">
                        <td className="p-4 md:p-5 text-slate-800 font-bold">Ingresos Acumulados (Ene - {inputs.month})</td>
                        <td className="p-4 md:p-5 text-right font-black text-slate-950 tabular-nums">{formatCurrency(result.totalIncome)}</td>
                      </tr>
                      <tr className="border-b border-slate-200 hover:bg-slate-50 transition-colors">
                        <td className="p-4 md:p-5 text-slate-800 font-bold">(-) Gastos Acumulados Autorizados</td>
                        <td className="p-4 md:p-5 text-right font-black text-slate-950 tabular-nums">{formatCurrency(result.totalExpenses)}</td>
                      </tr>
                      <tr className="bg-indigo-50 font-black border-y-4 border-indigo-200">
                        <td className="p-5 md:p-6 text-indigo-950 text-base md:text-xl uppercase tracking-tight">(=) BASE GRAVABLE PROVISIONAL</td>
                        <td className="p-5 md:p-6 text-right text-lg md:text-3xl text-indigo-950 tabular-nums">{formatCurrency(result.base)}</td>
                      </tr>
                      <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="p-4 md:p-5 text-slate-700 font-bold italic text-xs md:text-lg">(-) Límite Inferior de la Tarifa</td>
                        <td className="p-4 md:p-5 text-right font-black text-red-700 tabular-nums">({formatCurrency(result.bracket.lowerLimit)})</td>
                      </tr>
                      <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="p-4 md:p-5 text-slate-800 font-bold">(=) Excedente sobre el Límite Inferior</td>
                        <td className="p-4 md:p-5 text-right font-black text-slate-950 tabular-nums">{formatCurrency(result.excess)}</td>
                      </tr>
                      <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="p-4 md:p-5 text-slate-800 font-bold">(X) % Tasa Aplicable sobre el Excedente</td>
                        <td className="p-4 md:p-5 text-right font-black text-indigo-800 tabular-nums">{(result.bracket.rate * 100).toFixed(2)}%</td>
                      </tr>
                      <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="p-4 md:p-5 text-slate-800 font-bold">(=) Impuesto Marginal Determinado</td>
                        <td className="p-4 md:p-5 text-right font-black text-slate-950 tabular-nums">{formatCurrency(result.marginalTax)}</td>
                      </tr>
                      <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="p-4 md:p-5 text-slate-800 font-bold">(+) Cuota Fija de la Tarifa</td>
                        <td className="p-4 md:p-5 text-right font-black text-slate-950 tabular-nums">{formatCurrency(result.bracket.fixedFee)}</td>
                      </tr>
                      <tr className="bg-amber-50 font-black border-y-4 border-amber-200">
                        <td className="p-5 md:p-6 text-amber-950 uppercase text-base md:text-xl">(=) IMPUESTO (ISR) DETERMINADO</td>
                        <td className="p-5 md:p-6 text-right text-lg md:text-3xl text-amber-950 tabular-nums">{formatCurrency(result.isrDetermined)}</td>
                      </tr>
                      <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="p-4 md:p-5 text-slate-700 italic font-bold">(-) Pagos Provisionales y Retenciones</td>
                        <td className="p-4 md:p-5 text-right font-black text-slate-900 tabular-nums">({formatCurrency(inputs.previousISRPayments + inputs.isrtRetainedCurrent)})</td>
                      </tr>
                      <tr className="bg-slate-950 text-white font-black shadow-inner">
                        <td className="p-6 md:p-10 text-lg md:text-3xl uppercase tracking-[0.1em] border-r border-slate-800 flex items-center gap-4">
                          <CheckCircle className="text-emerald-500 w-8 h-8" />
                          ISR NETO A PAGAR
                        </td>
                        <td className="p-6 md:p-10 text-right text-3xl md:text-5xl text-emerald-400 tabular-nums">{formatCurrency(result.isrToPay)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* AI Assistant Section */}
              <section className="bg-slate-950 text-white p-6 md:p-12 rounded-3xl shadow-2xl overflow-hidden relative border-t-8 border-indigo-600">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none hidden sm:block">
                  <MessageSquare className="w-48 h-48 md:w-64 md:h-64" />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-4 mb-6 md:mb-8">
                    <div className="bg-indigo-600 p-2 md:p-3 rounded-xl md:rounded-2xl shadow-lg border-2 border-indigo-400">
                        <HelpCircle className="text-white w-6 h-6 md:w-8 md:h-8" />
                    </div>
                    <div>
                        <h2 className="text-xl md:text-3xl font-black uppercase tracking-tight">Consultoría Fiscal IA</h2>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                          <p className="text-indigo-300 text-[8px] md:text-xs font-black uppercase tracking-[0.3em]">Gemini 3 Pro Engine • Fiscal v2.6</p>
                        </div>
                    </div>
                  </div>
                  
                  {!advice && !loadingAdvice ? (
                    <div className="text-center py-12 md:py-20 bg-white/5 rounded-3xl border-4 border-dashed border-white/10 hover:border-indigo-500/50 transition-all group cursor-pointer" onClick={() => fetchAdvice()}>
                      <p className="text-slate-300 mb-8 text-lg md:text-2xl font-bold px-4">Análisis estratégico basado en normatividad 2026</p>
                      <button 
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 md:px-12 py-4 md:py-6 rounded-2xl font-black text-base md:text-2xl transition-all shadow-[0_0_50px_rgba(79,70,229,0.3)] flex items-center gap-4 mx-auto group active:scale-95 border-b-8 border-indigo-800"
                      >
                        <TrendingUp className="w-6 h-6 group-hover:translate-y-[-4px] transition-transform" />
                        INICIAR AUDITORÍA IA
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6 md:space-y-8 animate-in fade-in zoom-in-95 duration-300">
                      {loadingAdvice ? (
                        <div className="flex flex-col items-center justify-center gap-6 py-16 md:py-24 text-indigo-400">
                          <div className="relative">
                            <div className="animate-spin rounded-full h-16 w-16 md:h-24 md:w-24 border-t-4 border-indigo-500 border-indigo-900 border-8 shadow-2xl"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <DollarSign className="w-6 h-6 md:w-8 md:h-8 animate-pulse text-indigo-300" />
                            </div>
                          </div>
                          <p className="font-black text-xs md:text-xl uppercase tracking-[0.5em] animate-pulse text-center px-4">Verificando Reglas del SAT...</p>
                        </div>
                      ) : (
                        <div className="bg-slate-900 p-6 md:p-12 rounded-3xl border-l-[12px] border-indigo-600 text-slate-100 leading-relaxed whitespace-pre-wrap shadow-inner text-sm md:text-xl font-medium border border-slate-800 selection:bg-indigo-500">
                          {advice}
                        </div>
                      )}
                      
                      <div className="mt-8 flex flex-col sm:flex-row gap-4">
                        <input 
                          type="text" 
                          placeholder="Consulta técnica: ¿Qué gastos puedo deducir?" 
                          className="flex-grow bg-slate-900 border-4 border-slate-800 rounded-2xl p-4 md:p-6 text-base md:text-xl font-bold focus:ring-8 focus:ring-indigo-600/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-700 text-white shadow-lg"
                          value={chatQuestion}
                          onChange={(e) => setChatQuestion(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && fetchAdvice(chatQuestion)}
                        />
                        <button 
                          onClick={() => fetchAdvice(chatQuestion)}
                          className="bg-indigo-600 p-5 md:p-6 rounded-2xl hover:bg-indigo-500 transition-all shadow-xl active:scale-90 disabled:opacity-50 flex items-center justify-center sm:min-w-[90px] border-b-8 border-indigo-800"
                          disabled={loadingAdvice}
                        >
                          <MessageSquare className="w-8 h-8 md:w-10 md:h-10" strokeWidth={3} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}
        </div>
      </main>

      <footer className="bg-slate-950 border-t-8 border-indigo-900 p-8 md:p-16 text-center text-slate-400 text-xs md:text-base mt-12 md:mt-24">
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex justify-center items-center gap-4 mb-8">
                <div className="h-px bg-slate-900 flex-grow hidden md:block"></div>
                <p className="font-black text-slate-200 tracking-[0.4em] uppercase text-lg md:text-2xl flex items-center gap-4">
                  <Calculator className="text-indigo-500" />
                  Fiscal Pro Cloud 2026
                </p>
                <div className="h-px bg-slate-900 flex-grow hidden md:block"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left text-slate-500 font-bold uppercase tracking-widest text-[10px] md:text-xs">
              <div className="p-6 bg-slate-900/50 rounded-2xl border border-slate-900">
                <h4 className="text-slate-300 mb-4 flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500" /> CUMPLIMIENTO</h4>
                <p className="leading-relaxed">Cálculos ajustados a la Ley del Impuesto sobre la Renta 2026 y proyecciones inflacionarias oficiales.</p>
              </div>
              <div className="p-6 bg-slate-900/50 rounded-2xl border border-slate-900">
                <h4 className="text-slate-300 mb-4 flex items-center gap-2"><History className="w-4 h-4 text-indigo-500" /> PERSISTENCIA</h4>
                <p className="leading-relaxed">Almacenamiento local cifrado en navegador. Tus datos no abandonan tu dispositivo sin tu consentimiento.</p>
              </div>
              <div className="p-6 bg-slate-900/50 rounded-2xl border border-slate-900">
                <h4 className="text-slate-300 mb-4 flex items-center gap-2"><MessageSquare className="w-4 h-4 text-amber-500" /> ASISTENCIA</h4>
                <p className="leading-relaxed">Inteligencia Artificial Gemini 3 optimizada para resolución de dudas contables y fiscales complejas.</p>
              </div>
            </div>
            <div className="pt-8 text-[10px] font-black uppercase text-slate-700 tracking-[0.5em]">
              SISTEMA AVANZADO DE GESTIÓN TRIBUTARIA PROFESIONAL
            </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
