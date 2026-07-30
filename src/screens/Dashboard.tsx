import React, { useEffect, useState } from 'react';
import {
  getMonthlySnapshot,
  allocateForMonth,
  getGoals,
  getAllMonthlySnapshots,
  getIncomes,
  getExpenses,
  getMonthlyDeposits,
  initDB
} from '../db/db';
import { MonthlySnapshot, Goal, Income, Expense } from '../types';
import GoalProgress from '../components/GoalProgress';
import {
  RefreshCw,
  TrendingUp,
  Wallet,
  ArrowDownRight,
  ArrowUpRight,
  Target,
  PlusCircle,
  PieChart as PieIcon,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  PiggyBank
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface DashboardProps {
  onNavigate?: (tab: string) => void;
}

interface CategoryExpense {
  name: string;
  value: number;
  color: string;
  percent: number;
}

const CATEGORY_COLORS: { [key: string]: string } = {
  Moradia: '#0284c7', // Sky
  Alimentação: '#10b981', // Emerald
  Transporte: '#f59e0b', // Amber
  Saúde: '#ec4899', // Pink
  Educação: '#8b5cf6', // Purple
  Lazer: '#f43f5e', // Rose
  Cartão: '#6366f1', // Indigo
  Outros: '#64748b' // Slate
};

const DEFAULT_COLORS = ['#0284c7', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#f43f5e', '#6366f1', '#64748b'];

export default function Dashboard({ onNavigate }: DashboardProps) {
  const [snapshot, setSnapshot] = useState<MonthlySnapshot | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryExpense[]>([]);
  const [monthlyAllocatedTotal, setMonthlyAllocatedTotal] = useState(0);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    initDB();
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    const s = await getMonthlySnapshot();
    const g = await getGoals();
    const incs = await getIncomes();
    const exps = await getExpenses();
    const snapshots = await getAllMonthlySnapshots();

    setSnapshot(s);
    setGoals(g);
    setIncomes(incs);
    setExpenses(exps);

    // Calculate monthly goal deposits for current month
    const currentMonth = s?.month || new Date().toISOString().slice(0, 7);
    const deposits = getMonthlyDeposits(currentMonth);
    const totalDepositedThisMonth = Object.values(deposits).reduce((sum, val) => sum + (Number(val) || 0), 0);
    setMonthlyAllocatedTotal(totalDepositedThisMonth);

    // Process category breakdown for expenses
    const catMap: { [key: string]: number } = {};
    let totalExpValue = 0;
    exps.forEach(e => {
      const cat = e.category || 'Outros';
      const val = Number(e.value) || 0;
      catMap[cat] = (catMap[cat] || 0) + val;
      totalExpValue += val;
    });

    const categoriesArray: CategoryExpense[] = Object.keys(catMap).map((catKey, index) => {
      const val = catMap[catKey];
      const pct = totalExpValue > 0 ? (val / totalExpValue) * 100 : 0;
      return {
        name: catKey,
        value: val,
        color: CATEGORY_COLORS[catKey] || DEFAULT_COLORS[index % DEFAULT_COLORS.length],
        percent: Math.round(pct)
      };
    }).sort((a, b) => b.value - a.value);

    setCategoryData(categoriesArray);

    // Historical chart formatting
    const formattedChart = snapshots.slice(-6).map(snap => ({
      month: snap.month,
      Receita: snap.totalReceita,
      Despesas: snap.totalDespesas,
      Saldo: snap.saldoFinal
    }));

    if (formattedChart.length > 0) {
      setChartData(formattedChart);
    } else if (s) {
      setChartData([
        {
          month: s.month,
          Receita: s.totalReceita,
          Despesas: s.totalDespesas,
          Saldo: s.saldoFinal
        }
      ]);
    } else {
      setChartData([]);
    }
  }

  async function handleRecalculate() {
    setIsRecalculating(true);
    try {
      const newSnap = await allocateForMonth();
      setSnapshot(newSnap);
      const updatedGoals = await getGoals();
      setGoals(updatedGoals);
      setMessage('Alocações e saldos recalculados!');
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsRecalculating(false);
    }
  }

  function formatBRL(val?: number) {
    if (val === undefined || val === null) return 'R$ 0,00';
    return `R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  // Derived financial metrics
  const totalReceita = snapshot?.totalReceita || 0;
  const totalDespesas = snapshot?.totalDespesas || 0;
  const sobraBruta = Math.max(0, totalReceita - totalDespesas);
  const totalAcumuladoMetas = goals.reduce((acc, g) => acc + (Number(g.accumulated) || 0), 0);
  const totalAlvoMetas = goals.reduce((acc, g) => acc + (Number(g.targetValue) || 0), 0);
  const pctAcumuladoMetas = totalAlvoMetas > 0 ? Math.min(100, (totalAcumuladoMetas / totalAlvoMetas) * 100) : 0;

  const saldoLivreFinal = snapshot?.saldoFinal !== undefined ? snapshot.saldoFinal : Math.max(0, sobraBruta - monthlyAllocatedTotal);

  // Financial health ratio calculations
  const commitRatio = totalReceita > 0 ? (totalDespesas / totalReceita) * 100 : 0;
  const savingsRatio = totalReceita > 0 ? (sobraBruta / totalReceita) * 100 : 0;

  let healthStatus: { label: string; text: string; color: string; badge: string; icon: React.ReactNode } = {
    label: 'Excelente',
    text: `Você está guardando ${savingsRatio.toFixed(0)}% da sua receita. Mantenha o ritmo!`,
    color: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    badge: 'bg-emerald-100 text-emerald-800',
    icon: <ShieldCheck className="w-5 h-5 text-emerald-600" />
  };

  if (commitRatio > 90) {
    healthStatus = {
      label: 'Alerta de Gastos',
      text: `Suas despesas comprometem ${commitRatio.toFixed(0)}% da sua receita. Pouco saldo disponível.`,
      color: 'bg-rose-50 border-rose-200 text-rose-900',
      badge: 'bg-rose-100 text-rose-800',
      icon: <AlertTriangle className="w-5 h-5 text-rose-600" />
    };
  } else if (commitRatio > 70) {
    healthStatus = {
      label: 'Atenção ao Orçamento',
      text: `Suas despesas representam ${commitRatio.toFixed(0)}% da renda. Fique atento aos gastos variáveis.`,
      color: 'bg-amber-50 border-amber-200 text-amber-900',
      badge: 'bg-amber-100 text-amber-800',
      icon: <AlertTriangle className="w-5 h-5 text-amber-600" />
    };
  }

  // Pending expenses list
  const pendingExpenses = expenses.filter(e => e.status === 'Pendente');

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Title & Quick Actions Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            Resumo Financeiro
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300">
              {snapshot?.month || 'Mês Atual'}
            </span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Visão consolidada de entradas, saídas, metas e saldo livre</p>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="flex flex-wrap items-center gap-2">
          {onNavigate && (
            <>
              <button
                onClick={() => onNavigate('receitas')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 font-medium text-xs rounded-lg border border-emerald-200 dark:border-emerald-800 transition-colors cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Receita
              </button>
              <button
                onClick={() => onNavigate('despesas')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 font-medium text-xs rounded-lg border border-rose-200 dark:border-rose-800 transition-colors cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Despesa
              </button>
              <button
                onClick={() => onNavigate('metas')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/50 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 font-medium text-xs rounded-lg border border-sky-200 dark:border-sky-800 transition-colors cursor-pointer"
              >
                <Target className="w-3.5 h-3.5" />
                Caixinhas
              </button>
            </>
          )}
          <button
            onClick={handleRecalculate}
            disabled={isRecalculating}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-medium text-xs rounded-lg shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRecalculating ? 'animate-spin' : ''}`} />
            Recalcular
          </button>
        </div>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-sm rounded-lg transition-all flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          {message}
        </div>
      )}

      {/* Top Metric Cards - 4 Column Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Receita Total */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Receita Total</span>
              <div className="p-2 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 rounded-lg">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {formatBRL(totalReceita)}
            </p>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 font-medium">
            {incomes.length} {incomes.length === 1 ? 'fonte cadastrada' : 'fontes cadastradas'}
          </p>
        </div>

        {/* Total Despesas */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Despesas</span>
              <div className="p-2 bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 rounded-lg">
                <ArrowDownRight className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {formatBRL(totalDespesas)}
            </p>
          </div>
          <p className="mt-3 text-xs text-rose-600 dark:text-rose-400 font-medium flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {pendingExpenses.length} {pendingExpenses.length === 1 ? 'despesa pendente' : 'despesas pendentes'}
          </p>
        </div>

        {/* Acumulado em Caixinhas/Metas */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Guardado nas Metas</span>
              <div className="p-2 bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 rounded-lg">
                <PiggyBank className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {formatBRL(totalAcumuladoMetas)}
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Progresso Geral</span>
            <span className="font-bold text-amber-600 dark:text-amber-400">{pctAcumuladoMetas.toFixed(0)}%</span>
          </div>
        </div>

        {/* Saldo Livre Disponível */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-sky-200 dark:border-sky-800/80 bg-linear-to-br from-white to-sky-50/40 dark:from-slate-900 dark:to-sky-950/30 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">Saldo Livre Atual</span>
              <div className="p-2 bg-sky-100 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300 rounded-lg">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-sky-950 dark:text-sky-100 tracking-tight">
              {formatBRL(saldoLivreFinal)}
            </p>
          </div>
          <p className="mt-3 text-xs text-sky-700 dark:text-sky-400 font-medium">
            Livre para gastar ou guardar
          </p>
        </div>
      </div>

      {/* Financial Health Banner & Budget Split Bar */}
      <div className={`p-5 rounded-2xl border ${healthStatus.color} dark:bg-slate-900/90 dark:border-slate-800 shadow-xs space-y-4`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 shadow-2xs">
              {healthStatus.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">Saúde Financeira</h3>
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${healthStatus.badge}`}>
                  {healthStatus.label}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{healthStatus.text}</p>
            </div>
          </div>

          <div className="text-right text-xs space-y-1">
            <span className="text-slate-500 dark:text-slate-400 block">Sobra Bruta (Receita - Despesas):</span>
            <span className="font-bold text-sm text-slate-900 dark:text-slate-100">{formatBRL(sobraBruta)}</span>
          </div>
        </div>

        {/* Visual Budget Progress Segment Bar */}
        {totalReceita > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-200/60 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
              <span>Distribuição da Renda ({formatBRL(totalReceita)})</span>
              <span>100%</span>
            </div>
            <div className="w-full h-3 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden flex">
              <div
                style={{ width: `${Math.min(100, (totalDespesas / totalReceita) * 100)}%` }}
                className="bg-rose-500 h-full transition-all"
                title={`Despesas: ${formatBRL(totalDespesas)}`}
              />
              <div
                style={{ width: `${Math.min(100 - (totalDespesas / totalReceita) * 100, (monthlyAllocatedTotal / totalReceita) * 100)}%` }}
                className="bg-amber-500 h-full transition-all"
                title={`Depósitos do Mês em Metas: ${formatBRL(monthlyAllocatedTotal)}`}
              />
              <div
                style={{ width: `${Math.max(0, 100 - ((totalDespesas + monthlyAllocatedTotal) / totalReceita) * 100)}%` }}
                className="bg-emerald-500 h-full transition-all"
                title={`Saldo Livre: ${formatBRL(saldoLivreFinal)}`}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-1 gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
                <span>Despesas: <strong className="text-slate-900 dark:text-slate-200">{formatBRL(totalDespesas)}</strong> ({((totalDespesas / totalReceita) * 100).toFixed(0)}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
                <span>Alocado em Metas este Mês: <strong className="text-slate-900 dark:text-slate-200">{formatBRL(monthlyAllocatedTotal)}</strong> ({((monthlyAllocatedTotal / totalReceita) * 100).toFixed(0)}%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                <span>Saldo Livre: <strong className="text-slate-900 dark:text-slate-200">{formatBRL(saldoLivreFinal)}</strong> ({Math.max(0, 100 - ((totalDespesas + monthlyAllocatedTotal) / totalReceita) * 100).toFixed(0)}%)</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Two-Column Analytics Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Expense Category Breakdown */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PieIcon className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Despesas por Categoria</h2>
            </div>
            {onNavigate && (
              <button
                onClick={() => onNavigate('despesas')}
                className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
              >
                Detalhes →
              </button>
            )}
          </div>

          {categoryData.length === 0 ? (
            <div className="py-12 text-center text-slate-400 dark:text-slate-500 space-y-2">
              <PieIcon className="w-8 h-8 mx-auto stroke-1" />
              <p className="text-sm">Nenhuma despesa registrada no mês.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              {/* Pie Chart */}
              <div className="sm:col-span-5 h-48 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any) => [`R$ ${Number(val).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Valor']}
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', borderColor: '#334155', color: '#f8fafc' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Category Legend List */}
              <div className="sm:col-span-7 space-y-2 max-h-56 overflow-y-auto pr-1">
                {categoryData.map(cat => (
                  <div key={cat.name} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 dark:border-slate-800 last:border-0">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }}></span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">{cat.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-900 dark:text-slate-100">{formatBRL(cat.value)}</span>
                      <span className="text-slate-400 dark:text-slate-500 ml-1">({cat.percent}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Pending Expenses & Upcoming Payments */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Pendências e Vencimentos</h2>
            </div>
            {onNavigate && (
              <button
                onClick={() => onNavigate('despesas')}
                className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
              >
                Gerenciar despesas →
              </button>
            )}
          </div>

          {pendingExpenses.length === 0 ? (
            <div className="py-12 text-center text-slate-500 dark:text-slate-400 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Tudo em dia!</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Não há despesas pendentes neste momento.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {pendingExpenses.slice(0, 5).map(exp => (
                <div
                  key={exp.id}
                  className="p-3 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100/80 dark:hover:bg-slate-800 rounded-xl border border-slate-200/70 dark:border-slate-800 flex items-center justify-between transition-colors"
                >
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{exp.name}</p>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      <span className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-md font-medium text-[10px]">
                        {exp.category || 'Geral'}
                      </span>
                      {exp.dueDate && <span>Vence em: {exp.dueDate}</span>}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm text-rose-600 dark:text-rose-400">{formatBRL(exp.value)}</p>
                    <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/80 px-2 py-0.5 rounded-full inline-block mt-0.5">
                      Pendente
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Evolution Trend Chart */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Evolução dos Últimos Meses</h2>
          </div>
          <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">Comparativo de Receitas, Despesas e Saldo</span>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorReceita" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorDespesas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorSaldo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', borderColor: '#334155', color: '#f8fafc', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}
                formatter={(val: any) => [`R$ ${Number(val).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, '']}
              />
              <Area type="monotone" dataKey="Receita" stroke="#10b981" fillOpacity={1} fill="url(#colorReceita)" strokeWidth={2.5} name="Receita" />
              <Area type="monotone" dataKey="Despesas" stroke="#f43f5e" fillOpacity={1} fill="url(#colorDespesas)" strokeWidth={2.5} name="Despesas" />
              <Area type="monotone" dataKey="Saldo" stroke="#0284c7" fillOpacity={1} fill="url(#colorSaldo)" strokeWidth={2.5} name="Saldo Livre" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Featured Goals / Caixinhas Progress */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Caixinhas e Objetivos Prioritários</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Acompanhamento dos objetivos com prioridade de investimento</p>
            </div>
          </div>
          {onNavigate && (
            <button
              onClick={() => onNavigate('metas')}
              className="text-xs text-sky-600 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
            >
              Ver todas as metas →
            </button>
          )}
        </div>

        {goals.length === 0 ? (
          <div className="py-8 text-center text-slate-400 dark:text-slate-500 space-y-2">
            <Target className="w-8 h-8 mx-auto stroke-1" />
            <p className="text-sm">Nenhuma caixinha ou meta criada ainda.</p>
            {onNavigate && (
              <button
                onClick={() => onNavigate('metas')}
                className="mt-2 inline-flex items-center gap-1 text-xs text-sky-600 dark:text-sky-400 font-bold hover:underline cursor-pointer"
              >
                + Criar minha primeira meta
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {goals.slice(0, 4).map((g) => {
              const remainingVal = Math.max(0, g.targetValue - g.accumulated);
              const pct = g.targetValue > 0 ? (g.accumulated / g.targetValue) * 100 : 0;
              return (
                <div key={g.id} className="p-4 bg-slate-50/70 dark:bg-slate-800/50 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors">
                  <GoalProgress
                    name={g.name}
                    percent={pct}
                    remaining={`R$ ${remainingVal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                    accumulated={g.accumulated}
                    targetValue={g.targetValue}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

}
