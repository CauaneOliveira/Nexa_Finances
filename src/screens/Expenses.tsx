import React, { useEffect, useState } from 'react';
import { addExpense, getExpenses, deleteExpense, allocateForMonth, getIncomes } from '../db/db';
import { Expense, Income } from '../types';
import { Plus, Trash2, ArrowDownCircle, CheckCircle2, Clock, Filter, Wallet } from 'lucide-react';

export default function ExpensesScreen() {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Moradia');
  const [value, setValue] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<'Pendente' | 'Pago'>('Pendente');
  const [items, setItems] = useState<Expense[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('Todas');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const dataExpenses = await getExpenses();
    const dataIncomes = await getIncomes();
    setItems(dataExpenses);
    setIncomes(dataIncomes);
  }

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !value.trim()) {
      setError('Preencha o nome e o valor da despesa.');
      return;
    }

    const numVal = parseFloat(value.replace(',', '.'));
    if (isNaN(numVal) || numVal <= 0) {
      setError('Insira um valor numérico válido maior que zero.');
      return;
    }

    setError(null);
    await addExpense({
      name: name.trim(),
      category: category.trim() || 'Geral',
      value: numVal,
      dueDate: dueDate || null,
      recurring: 1,
      status
    });

    setName('');
    setValue('');
    setDueDate('');
    await allocateForMonth();
    await load();
  }

  async function onDelete(id: number) {
    await deleteExpense(id);
    await allocateForMonth();
    await load();
  }

  const filteredItems = filterCategory === 'Todas'
    ? items
    : items.filter(i => i.category === filterCategory);

  const totalDespesas = filteredItems.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
  const totalTodasDespesas = items.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
  const totalReceitasBruto = incomes.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
  const receitaRestante = totalReceitasBruto - totalTodasDespesas;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Despesas</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Controle de contas e gastos mensais</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Card: Receitas (Saldo Restante após despesas) */}
          <div className="bg-emerald-50 dark:bg-emerald-950/60 px-4 py-2 rounded-xl border border-emerald-200/80 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200">
            <span className="text-xs text-emerald-600 dark:text-emerald-400 block font-medium">Receita Restante</span>
            <span className={`text-lg font-bold ${receitaRestante < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-300'}`}>
              R$ {receitaRestante.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-emerald-600/90 dark:text-emerald-400/90 block font-medium">
              Total inicial: R$ {totalReceitasBruto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>

          {/* Card: Total do Filtro */}
          <div className="bg-rose-50 dark:bg-rose-950/60 px-4 py-2 rounded-xl border border-rose-200/80 dark:border-rose-800 text-rose-800 dark:text-rose-200">
            <span className="text-xs text-rose-600 dark:text-rose-400 block font-medium">Total do Filtro</span>
            <span className="text-lg font-bold">
              R$ {totalDespesas.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] text-rose-600/90 dark:text-rose-400/90 block font-medium">
              Total geral: R$ {totalTodasDespesas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* Add Form */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
          <ArrowDownCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          Adicionar Nova Despesa
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={onAdd} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Nome da Despesa</label>
            <input
              type="text"
              placeholder="Ex: Aluguel / Supermercado"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Categoria</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
            >
              <option value="Moradia">Moradia</option>
              <option value="Alimentação">Alimentação</option>
              <option value="Transporte">Transporte</option>
              <option value="Saúde">Saúde</option>
              <option value="Educação">Educação</option>
              <option value="Lazer">Lazer</option>
              <option value="Serviços">Serviços</option>
              <option value="Outros">Outros</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Valor (R$)</label>
            <input
              type="number"
              step="0.01"
              placeholder="0,00"
              value={value}
              onChange={e => setValue(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Vencimento</label>
            <input
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Status</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value as 'Pendente' | 'Pago')}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
            >
              <option value="Pendente">Pendente</option>
              <option value="Pago">Pago</option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-end justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Adicionar Despesa
            </button>
          </div>
        </form>
      </div>

      {/* Filter & List */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Lista de Despesas</h2>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 dark:text-slate-500" />
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              <option value="Todas">Todas as Categorias</option>
              <option value="Moradia">Moradia</option>
              <option value="Alimentação">Alimentação</option>
              <option value="Transporte">Transporte</option>
              <option value="Saúde">Saúde</option>
              <option value="Lazer">Lazer</option>
              <option value="Serviços">Serviços</option>
              <option value="Outros">Outros</option>
            </select>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">Nenhuma despesa registrada nesta categoria.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredItems.map(item => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-4 group">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{item.name}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium border border-slate-200 dark:border-slate-700">
                      {item.category}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-2">
                    {item.dueDate && <span>Vencimento: {new Date(item.dueDate).toLocaleDateString('pt-BR')}</span>}
                    <span className={`inline-flex items-center gap-1 font-medium ${item.status === 'Pago' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                      {item.status === 'Pago' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      {item.status}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-rose-600 dark:text-rose-400">
                    - R$ {Number(item.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                  <button
                    onClick={() => onDelete(item.id)}
                    title="Excluir despesa"
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
