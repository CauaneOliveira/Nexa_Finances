import React, { useEffect, useState } from 'react';
import { addIncome, getIncomes, deleteIncome, allocateForMonth } from '../db/db';
import { Income } from '../types';
import { Plus, Trash2, ArrowUpCircle, DollarSign, Tag, Calendar } from 'lucide-react';

export default function IncomeScreen() {
  const [name, setName] = useState('');
  const [source, setSource] = useState('Salário');
  const [value, setValue] = useState('');
  const [items, setItems] = useState<Income[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const data = await getIncomes();
    setItems(data);
  }

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !value.trim()) {
      setError('Preencha o nome e o valor da receita.');
      return;
    }

    const numVal = parseFloat(value.replace(',', '.'));
    if (isNaN(numVal) || numVal <= 0) {
      setError('Insira um valor numérico válido maior que zero.');
      return;
    }

    setError(null);
    await addIncome({
      name: name.trim(),
      source: source.trim() || 'Outros',
      value: numVal,
      recurring: 1,
      date: new Date().toISOString()
    });

    setName('');
    setValue('');
    await allocateForMonth();
    await load();
  }

  async function onDelete(id: number) {
    await deleteIncome(id);
    await allocateForMonth();
    await load();
  }

  const totalReceitas = items.reduce((sum, item) => sum + (Number(item.value) || 0), 0);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Receitas</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Cadastre e gerencie suas fontes de renda</p>
        </div>
        <div className="bg-emerald-50 dark:bg-emerald-950/60 px-4 py-2 rounded-xl border border-emerald-200/80 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200">
          <span className="text-xs text-emerald-600 dark:text-emerald-400 block font-medium">Total de Receitas</span>
          <span className="text-lg font-bold">R$ {totalReceitas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
        </div>
      </div>

      {/* Add Form */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
          <ArrowUpCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          Adicionar Nova Receita
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={onAdd} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Nome da Receita</label>
            <input
              type="text"
              placeholder="Ex: Salário Mensal"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Fonte de Renda</label>
            <select
              value={source}
              onChange={e => setSource(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
            >
              <option value="Salário">Salário</option>
              <option value="Freelance">Freelance</option>
              <option value="Investimentos">Investimentos</option>
              <option value="Vendas">Vendas</option>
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

          <div className="sm:col-span-3 flex justify-end mt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Adicionar Receita
            </button>
          </div>
        </form>
      </div>

      {/* List */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Fontes de Renda Cadastradas</h2>

        {items.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">Nenhuma receita registrada.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map(item => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-4 group">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{item.name}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium border border-slate-200 dark:border-slate-700">
                      {item.source}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-2">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(item.date).toLocaleDateString('pt-BR')}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    + R$ {Number(item.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                  <button
                    onClick={() => onDelete(item.id)}
                    title="Excluir receita"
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
