import React, { useEffect, useState } from 'react';
import {
  getIncomes,
  addIncome,
  deleteIncome,
  getExpenses,
  addExpense,
  deleteExpense,
  updateExpense,
  allocateForMonth
} from '@/shared/services/financeService';
import { Income, Expense } from '@/shared/types';
import {
  ArrowUpCircle,
  ArrowDownCircle,
  Plus,
  Trash2,
  Calendar,
  CheckCircle2,
  Clock,
  Wallet,
  TrendingDown,
  TrendingUp,
  Search,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { formatBRL } from '@/shared/utils/currency';
import { EXPENSE_CATEGORIES, INCOME_SOURCES } from '@/shared/constants/categories';

export default function TransactionsScreen() {

  const [incomes, setIncomes] = useState<Income[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  // Income form state
  const [incName, setIncName] = useState('');
  const [incSource, setIncSource] = useState('Salário');
  const [incValue, setIncValue] = useState('');
  const [incError, setIncError] = useState<string | null>(null);
  const [showIncForm, setShowIncForm] = useState(true);

  // Expense form state
  const [expName, setExpName] = useState('');
  const [expCategory, setExpCategory] = useState('Moradia');
  const [expValue, setExpValue] = useState('');
  const [expDueDate, setExpDueDate] = useState('');
  const [expStatus, setExpStatus] = useState<'Pendente' | 'Pago'>('Pendente');
  const [expError, setExpError] = useState<string | null>(null);
  const [showExpForm, setShowExpForm] = useState(true);

  // Expense filters
  const [filterCategory, setFilterCategory] = useState<string>('Todas');
  const [filterStatus, setFilterStatus] = useState<string>('Todos');
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const incs = await getIncomes();
    const exps = await getExpenses();
    setIncomes(incs);
    setExpenses(exps);
  }

  // --- Income Actions ---
  async function onAddIncome(e: React.FormEvent) {
    e.preventDefault();
    if (!incName.trim() || !incValue.trim()) {
      setIncError('Preencha o nome e o valor da receita.');
      return;
    }

    const numVal = parseFloat(incValue.replace(',', '.'));
    if (isNaN(numVal) || numVal <= 0) {
      setIncError('Insira um valor numérico válido maior que zero.');
      return;
    }

    setIncError(null);
    await addIncome({
      name: incName.trim(),
      source: incSource.trim() || 'Outros',
      value: numVal,
      recurring: 1,
      date: new Date().toISOString()
    });

    setIncName('');
    setIncValue('');
    await allocateForMonth();
    await loadData();
  }

  async function onDeleteIncome(id: number) {
    await deleteIncome(id);
    await allocateForMonth();
    await loadData();
  }

  // --- Expense Actions ---
  async function onAddExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!expName.trim() || !expValue.trim()) {
      setExpError('Preencha o nome e o valor da despesa.');
      return;
    }

    const numVal = parseFloat(expValue.replace(',', '.'));
    if (isNaN(numVal) || numVal <= 0) {
      setExpError('Insira um valor numérico válido maior que zero.');
      return;
    }

    setExpError(null);
    await addExpense({
      name: expName.trim(),
      category: expCategory.trim() || 'Geral',
      value: numVal,
      dueDate: expDueDate || null,
      recurring: 1,
      status: expStatus
    });

    setExpName('');
    setExpValue('');
    setExpDueDate('');
    await allocateForMonth();
    await loadData();
  }

  async function onDeleteExpense(id: number) {
    await deleteExpense(id);
    await allocateForMonth();
    await loadData();
  }

  async function onToggleExpenseStatus(expense: Expense) {
    const newStatus = expense.status === 'Pago' ? 'Pendente' : 'Pago';
    await updateExpense(expense.id, { status: newStatus });
    await loadData();
  }

  // Calculations
  const totalReceitas = incomes.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
  const totalDespesas = expenses.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
  const saldoRestante = totalReceitas - totalDespesas;
  const commitPercent = totalReceitas > 0 ? Math.min(100, Math.round((totalDespesas / totalReceitas) * 100)) : (totalDespesas > 0 ? 100 : 0);

  const despesasPagas = expenses.filter(e => e.status === 'Pago');
  const despesasPendentes = expenses.filter(e => e.status !== 'Pago');
  const totalPago = despesasPagas.reduce((sum, e) => sum + (Number(e.value) || 0), 0);
  const totalPendente = despesasPendentes.reduce((sum, e) => sum + (Number(e.value) || 0), 0);

  // Filtered expenses
  const filteredExpenses = expenses.filter(exp => {
    if (filterCategory !== 'Todas' && exp.category !== filterCategory) return false;
    if (filterStatus === 'Pendente' && exp.status !== 'Pendente') return false;
    if (filterStatus === 'Pago' && exp.status !== 'Pago') return false;
    if (searchTerm.trim() && !exp.name.toLowerCase().includes(searchTerm.toLowerCase().trim())) return false;
    return true;
  });

  // Filtered incomes
  const filteredIncomes = incomes.filter(inc => {
    if (searchTerm.trim() && !inc.name.toLowerCase().includes(searchTerm.toLowerCase().trim()) && !inc.source.toLowerCase().includes(searchTerm.toLowerCase().trim())) return false;
    return true;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Screen Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            Receitas & Despesas
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Gerencie todas as suas entradas de renda e gastos mensais em um único painel
          </p>
        </div>
      </div>

      {/* Top Consolidate Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Receitas */}
        <div className="bg-white dark:bg-slate-900 p-4.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Receitas</span>
            <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tight">
              {formatBRL(totalReceitas)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {incomes.length} {incomes.length === 1 ? 'fonte de renda' : 'fontes de renda'}
            </p>
          </div>
        </div>

        {/* Total Despesas */}
        <div className="bg-white dark:bg-slate-900 p-4.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Despesas</span>
            <div className="p-1.5 bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 rounded-lg">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-xl font-bold text-rose-600 dark:text-rose-400 tracking-tight">
              {formatBRL(totalDespesas)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {despesasPendentes.length} pendentes &bull; {despesasPagas.length} pagas
            </p>
          </div>
        </div>

        {/* Saldo Restante */}
        <div className="bg-white dark:bg-slate-900 p-4.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Saldo Restante</span>
            <div className="p-1.5 bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 rounded-lg">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className={`text-xl font-bold tracking-tight ${saldoRestante < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-slate-100'}`}>
              {formatBRL(saldoRestante)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {commitPercent}% da receita comprometida
            </p>
          </div>
        </div>

        {/* Despesas Pagas vs Pendentes */}
        <div className="bg-white dark:bg-slate-900 p-4.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Execução de Pagamentos</span>
            <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                Pago: R$ {totalPago.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
              <span className="text-amber-600 dark:text-amber-400 font-medium">
                Pendente: R$ {totalPendente.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden flex">
              <div
                className="bg-emerald-500 h-full transition-all duration-300"
                style={{ width: `${totalDespesas > 0 ? (totalPago / totalDespesas) * 100 : 0}%` }}
                title="Pagas"
              />
              <div
                className="bg-amber-400 h-full transition-all duration-300"
                style={{ width: `${totalDespesas > 0 ? (totalPendente / totalDespesas) * 100 : 0}%` }}
                title="Pendentes"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Search and Action bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar por descrição, fonte ou categoria..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={() => setShowIncForm(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 font-semibold text-xs rounded-lg border border-emerald-200 dark:border-emerald-800 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Nova Receita
          </button>
          <button
            onClick={() => setShowExpForm(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 font-semibold text-xs rounded-lg border border-rose-200 dark:border-rose-800 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Nova Despesa
          </button>
        </div>
      </div>

      {/* Main Content Area: Both Sections always displayed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        
        {/* ========================================================
            SECTION 1: RECEITAS (ENTRADAS)
           ======================================================== */}
        <div className="space-y-4">
          {/* Section Card Header */}
            <div className="bg-emerald-50/50 dark:bg-emerald-950/30 p-4 rounded-xl border border-emerald-200/80 dark:border-emerald-900/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-600 text-white rounded-lg shadow-2xs">
                  <ArrowUpCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Seção de Receitas
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Entradas e fontes financeiras
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 block">Total</span>
                  <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                    {formatBRL(totalReceitas)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIncForm(prev => !prev)}
                  className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-emerald-100/60 dark:hover:bg-emerald-900/40 rounded-lg transition-colors cursor-pointer"
                  title={showIncForm ? 'Ocultar formulário' : 'Exibir formulário'}
                >
                  {showIncForm ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Income Form */}
            {showIncForm && (
              <div className="bg-white dark:bg-slate-900 p-4.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5 text-emerald-500" />
                  Cadastrar Nova Receita
                </h3>

                {incError && (
                  <div className="mb-3 p-2.5 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs rounded-lg">
                    {incError}
                  </div>
                )}

                <form onSubmit={onAddIncome} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Nome / Descrição
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Salário Mensal, Consultoria"
                      value={incName}
                      onChange={e => setIncName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Fonte de Renda
                      </label>
                      <select
                        value={incSource}
                        onChange={e => setIncSource(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-900 transition-all cursor-pointer"
                      >
                        {INCOME_SOURCES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Valor (R$)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0,00"
                        value={incValue}
                        onChange={e => setIncValue(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adicionar Receita
                  </button>
                </form>
              </div>
            )}

            {/* Income List */}
            <div className="bg-white dark:bg-slate-900 p-4.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Receitas Registradas ({filteredIncomes.length})
                </h3>
              </div>

              {filteredIncomes.length === 0 ? (
                <div className="text-center py-8">
                  <ArrowUpCircle className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Nenhuma receita encontrada.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredIncomes.map(item => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between gap-3 group">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-slate-800 dark:text-slate-100 text-xs sm:text-sm truncate">
                            {item.name}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-medium border border-emerald-200/60 dark:border-emerald-800">
                            {item.source}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(item.date).toLocaleDateString('pt-BR')}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          + {formatBRL(Number(item.value))}
                        </span>
                        <button
                          onClick={() => onDeleteIncome(item.id)}
                          title="Excluir receita"
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        {/* ========================================================
            SECTION 2: DESPESAS (SAÍDAS)
           ======================================================== */}
        <div className="space-y-4">
          {/* Section Card Header */}
            <div className="bg-rose-50/50 dark:bg-rose-950/30 p-4 rounded-xl border border-rose-200/80 dark:border-rose-900/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-rose-600 text-white rounded-lg shadow-2xs">
                  <ArrowDownCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Seção de Despesas
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Contas e custos mensais
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-rose-600 dark:text-rose-400 block">Total</span>
                  <span className="text-sm font-bold text-rose-700 dark:text-rose-300">
                    {formatBRL(totalDespesas)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowExpForm(prev => !prev)}
                  className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-rose-100/60 dark:hover:bg-rose-900/40 rounded-lg transition-colors cursor-pointer"
                  title={showExpForm ? 'Ocultar formulário' : 'Exibir formulário'}
                >
                  {showExpForm ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Expense Form */}
            {showExpForm && (
              <div className="bg-white dark:bg-slate-900 p-4.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5 text-rose-500" />
                  Cadastrar Nova Despesa
                </h3>

                {expError && (
                  <div className="mb-3 p-2.5 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs rounded-lg">
                    {expError}
                  </div>
                )}

                <form onSubmit={onAddExpense} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Nome da Despesa
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Aluguel, Supermercado, Luz"
                      value={expName}
                      onChange={e => setExpName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-rose-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Categoria
                      </label>
                      <select
                        value={expCategory}
                        onChange={e => setExpCategory(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-rose-500 focus:bg-white dark:focus:bg-slate-900 transition-all cursor-pointer"
                      >
                        {EXPENSE_CATEGORIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Valor (R$)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0,00"
                        value={expValue}
                        onChange={e => setExpValue(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-rose-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Data de Vencimento (Opcional)
                      </label>
                      <input
                        type="date"
                        value={expDueDate}
                        onChange={e => setExpDueDate(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-rose-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Status do Pagamento
                      </label>
                      <select
                        value={expStatus}
                        onChange={e => setExpStatus(e.target.value as 'Pendente' | 'Pago')}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-rose-500 focus:bg-white dark:focus:bg-slate-900 transition-all cursor-pointer"
                      >
                        <option value="Pendente">Pendente</option>
                        <option value="Pago">Pago</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adicionar Despesa
                  </button>
                </form>
              </div>
            )}

            {/* Expense Filter Controls & List */}
            <div className="bg-white dark:bg-slate-900 p-4.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Despesas Registradas ({filteredExpenses.length})
                </h3>

                {/* Filter selects */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <select
                    value={filterCategory}
                    onChange={e => setFilterCategory(e.target.value)}
                    className="px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <option value="Todas">Todas Categorias</option>
                    {EXPENSE_CATEGORIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>

                  <select
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value)}
                    className="px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <option value="Todos">Status (Todos)</option>
                    <option value="Pendente">Pendentes</option>
                    <option value="Pago">Pagos</option>
                  </select>
                </div>
              </div>

              {filteredExpenses.length === 0 ? (
                <div className="text-center py-8">
                  <ArrowDownCircle className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Nenhuma despesa encontrada para os filtros selecionados.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredExpenses.map(item => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between gap-3 group">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-slate-800 dark:text-slate-100 text-xs sm:text-sm truncate">
                            {item.name}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium border border-slate-200 dark:border-slate-700">
                            {item.category}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-2 flex-wrap">
                          {item.dueDate && (
                            <span className="flex items-center gap-0.5">
                              <Calendar className="w-3 h-3" />
                              {new Date(item.dueDate).toLocaleDateString('pt-BR')}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => onToggleExpenseStatus(item)}
                            title="Clique para alternar status entre Pago e Pendente"
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold cursor-pointer transition-colors ${
                              item.status === 'Pago'
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                                : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 hover:bg-amber-100'
                            }`}
                          >
                            {item.status === 'Pago' ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <Clock className="w-3 h-3 text-amber-600" />}
                            {item.status}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400">
                          - {formatBRL(Number(item.value))}
                        </span>
                        <button
                          onClick={() => onDeleteExpense(item.id)}
                          title="Excluir despesa"
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

      </div>
    </div>
  );
}
