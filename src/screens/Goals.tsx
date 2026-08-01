import React, { useEffect, useState } from 'react';
import { addGoal, getGoals, deleteGoal, setGoalPercent, updateGoal, allocateForMonth, getIncomes, getExpenses, depositToGoal, setMonthlyDeposit, getMonthlyDeposits, getCurrentMonth, formatMonthName, closeMonthlyAllocation } from '../db/db';
import { Goal, Income, Expense } from '../types';
import GoalProgress from '../components/GoalProgress';
import { Plus, Trash2, Target, Percent, Award, RefreshCw, AlertCircle, Wallet, ArrowUpCircle, ArrowDownCircle, PieChart, CalendarCheck, CheckCircle2, ArrowRight, Calendar, Pencil, Edit2, X } from 'lucide-react';

interface GoalsScreenProps {
  onNavigate?: (tab: string) => void;
}

export default function GoalsScreen({ onNavigate }: GoalsScreenProps) {
  const [name, setName] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [initialValue, setInitialValue] = useState('');
  const [isCumulative, setIsCumulative] = useState(true);
  const [priority, setPriority] = useState('3');
  const [percentInput, setPercentInput] = useState('');
  const [items, setItems] = useState<Goal[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [monthlyDeposits, setMonthlyDeposits] = useState<Record<number, number>>({});
  const [currentMonth, setCurrentMonthState] = useState<string>('');
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Edit Goal State
  const [editingGoalId, setEditingGoalId] = useState<number | null>(null);
  const [editName, setEditName] = useState<string>('');
  const [editTargetValue, setEditTargetValue] = useState<string>('');
  const [editAccumulated, setEditAccumulated] = useState<string>('');
  const [editPriority, setEditPriority] = useState<string>('3');
  const [editPercent, setEditPercent] = useState<string>('');
  const [editIsCumulative, setEditIsCumulative] = useState<boolean>(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const activeMonth = getCurrentMonth();
    setCurrentMonthState(activeMonth);
    const dataGoals = await getGoals();
    const dataIncomes = await getIncomes();
    const dataExpenses = await getExpenses();
    const deposits = getMonthlyDeposits(activeMonth);
    setItems(dataGoals);
    setIncomes(dataIncomes);
    setExpenses(dataExpenses);
    setMonthlyDeposits(deposits);
  }

  async function handleDeposit(goalId: number, goalName: string, amount: number) {
    if (amount === 0) return;
    await depositToGoal(goalId, amount);
    await load();
    if (amount > 0) {
      setMessage(`R$ ${amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} adicionado com sucesso a "${goalName}"!`);
    } else {
      const absVal = Math.abs(amount);
      setMessage(`R$ ${absVal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} retirado com sucesso de "${goalName}"!`);
    }
    setTimeout(() => setMessage(null), 4000);
  }

  async function handleSetDeposit(goalId: number, goalName: string, newTotalAmount: number) {
    await setMonthlyDeposit(goalId, newTotalAmount);
    await load();
    if (newTotalAmount <= 0) {
      setMessage(`Valor adicionado este mês em "${goalName}" foi removido.`);
    } else {
      setMessage(`Valor adicionado este mês em "${goalName}" foi alterado para R$ ${newTotalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`);
    }
    setTimeout(() => setMessage(null), 4000);
  }

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Preencha o nome da alocação.');
      return;
    }

    let numTarget = 0;
    if (targetValue.trim()) {
      numTarget = parseFloat(targetValue.replace(',', '.'));
      if (isNaN(numTarget) || numTarget < 0) {
        setError('Insira um valor alvo válido (ou deixe em branco se for contínuo).');
        return;
      }
    }

    let numInitial = 0;
    if (initialValue.trim()) {
      numInitial = parseFloat(initialValue.replace(',', '.'));
      if (isNaN(numInitial) || numInitial < 0) {
        setError('Insira um valor inicial válido.');
        return;
      }
    }

    let pct: number | null = null;
    if (percentInput.trim()) {
      pct = parseFloat(percentInput.replace(',', '.'));
      if (isNaN(pct) || pct < 0 || pct > 100) {
        setError('O percentual deve estar entre 0 e 100%.');
        return;
      }
    }

    setError(null);
    await addGoal({
      name: name.trim(),
      targetValue: numTarget,
      accumulated: numInitial,
      priority: parseInt(priority, 10) || 1,
      percent: pct,
      isCumulative: isCumulative
    });

    setName('');
    setTargetValue('');
    setInitialValue('');
    setPercentInput('');
    setIsCumulative(true);
    await allocateForMonth();
    await load();
  }

  async function onDelete(id: number) {
    await deleteGoal(id);
    await allocateForMonth();
    await load();
  }

  function startEditingGoal(goal: Goal) {
    setEditingGoalId(goal.id);
    setEditName(goal.name);
    setEditTargetValue(goal.targetValue > 0 ? goal.targetValue.toString() : '');
    setEditAccumulated(goal.accumulated ? goal.accumulated.toString() : '0');
    setEditPriority(goal.priority ? goal.priority.toString() : '3');
    setEditPercent(goal.percent !== null && goal.percent !== undefined ? goal.percent.toString() : '');
    setEditIsCumulative(goal.isCumulative !== false);
    setError(null);
  }

  function cancelEditingGoal() {
    setEditingGoalId(null);
    setError(null);
  }

  async function handleSaveGoal(goal: Goal) {
    if (!editName.trim()) {
      setError('O nome da alocação não pode estar vazio.');
      return;
    }

    let targetVal = 0;
    if (editTargetValue.trim()) {
      targetVal = parseFloat(editTargetValue.replace(',', '.'));
      if (isNaN(targetVal) || targetVal < 0) {
        setError('Insira um valor alvo válido.');
        return;
      }
    }

    let accVal = 0;
    if (editAccumulated.trim()) {
      accVal = parseFloat(editAccumulated.replace(',', '.'));
      if (isNaN(accVal) || accVal < 0) {
        setError('Insira um saldo acumulado válido.');
        return;
      }
    }

    let pct: number | null = null;
    if (editPercent.trim()) {
      pct = parseFloat(editPercent.replace(',', '.'));
      if (isNaN(pct) || pct < 0 || pct > 100) {
        setError('O percentual deve estar entre 0 e 100%.');
        return;
      }
    }

    setError(null);
    await updateGoal(goal.id, {
      name: editName.trim(),
      targetValue: targetVal,
      accumulated: accVal,
      priority: parseInt(editPriority, 10) || 1,
      percent: pct,
      isCumulative: editIsCumulative
    });

    setEditingGoalId(null);
    await allocateForMonth();
    await load();
    setMessage('Alocação atualizada com sucesso!');
    setTimeout(() => setMessage(null), 3000);
  }

  async function handleUpdatePercent(id: number, valStr: string) {
    if (!valStr.trim()) {
      await setGoalPercent(id, null);
    } else {
      const p = parseFloat(valStr.replace(',', '.'));
      if (!isNaN(p) && p >= 0 && p <= 100) {
        await setGoalPercent(id, p);
      }
    }
    await allocateForMonth();
    await load();
  }

  async function handleRecalculate() {
    await allocateForMonth();
    await load();
    setMessage('Alocações de metas recalculadas!');
    setTimeout(() => setMessage(null), 3000);
  }

  // Receita Restante após despesas
  const totalReceitas = incomes.reduce((s, i) => s + (Number(i.value) || 0), 0);
  const totalDespesas = expenses.reduce((s, e) => s + (Number(e.value) || 0), 0);
  const receitaRestante = Math.max(0, totalReceitas - totalDespesas);

  // Redistribuição proporcional entre metas
  const allocationsMap = new Map<number, { amount: number; reason: string }>();

  if (receitaRestante > 0 && items.length > 0) {
    let available = receitaRestante;

    const percentGoals = items.filter(g => g.percent !== null && !isNaN(g.percent) && Number(g.percent) > 0);
    const flexibleGoals = items.filter(g => !(g.percent !== null && !isNaN(g.percent) && Number(g.percent) > 0));

    const totalPercent = percentGoals.reduce((s, g) => s + Number(g.percent || 0), 0);
    const percentScale = totalPercent > 100 ? 100 / totalPercent : 1;

    let allocatedByPercentTotal = 0;

    for (const g of percentGoals) {
      const rawPct = Number(g.percent || 0);
      const scaledPct = rawPct * percentScale;
      const fraction = scaledPct / 100;
      const amount = receitaRestante * fraction;

      allocationsMap.set(g.id, {
        amount,
        reason: totalPercent > 100
          ? `${rawPct}% fixo (escalado para ${scaledPct.toFixed(0)}%)`
          : `${rawPct}% da Receita Restante`
      });
      allocatedByPercentTotal += amount;
    }

    available = Math.max(0, available - allocatedByPercentTotal);

    if (flexibleGoals.length > 0 && available > 0) {
      const totalWeight = flexibleGoals.reduce((s, g) => s + (Number(g.priority || 1) || 1), 0);
      for (const g of flexibleGoals) {
        const weight = Number(g.priority || 1) || 1;
        const amount = available * (weight / totalWeight);
        allocationsMap.set(g.id, {
          amount,
          reason: `Prioridade ${weight} (Peso: ${Math.round((weight / totalWeight) * 100)}% do saldo flexível)`
        });
      }
    } else {
      for (const g of flexibleGoals) {
        if (!allocationsMap.has(g.id)) {
          allocationsMap.set(g.id, {
            amount: 0,
            reason: 'Sem saldo disponível após alocações percentuais'
          });
        }
      }
    }
  } else {
    for (const g of items) {
      allocationsMap.set(g.id, {
        amount: 0,
        reason: receitaRestante <= 0 ? 'Sem receita restante após despesas' : 'Nenhuma alocação'
      });
    }
  }

  const totalGuardarEsteMes = Array.from(allocationsMap.values()).reduce((sum, item) => sum + item.amount, 0);
  const totalEfetivoAlocado = Object.values(monthlyDeposits).reduce((s, v) => s + (Number(v) || 0), 0);
  const totalAlocadoEsteMes = totalEfetivoAlocado !== 0 ? totalEfetivoAlocado : totalGuardarEsteMes;
  const saldoLivreFinal = receitaRestante - totalAlocadoEsteMes;
  const totalAlvo = items.reduce((s, g) => s + (Number(g.targetValue) || 0), 0);
  const totalAcumulado = items.reduce((s, g) => s + (Number(g.accumulated) || 0), 0);

  async function handleCloseMonth() {
    setIsClosing(true);
    setError(null);
    try {
      const { snapshot, nextMonth } = await closeMonthlyAllocation(allocationsMap);
      setMessage(`Alocação de ${formatMonthName(snapshot.month)} fechada com sucesso! Histórico salvo. Abrindo alocações para ${formatMonthName(nextMonth)}.`);
      await load();
      if (onNavigate) {
        setTimeout(() => {
          onNavigate('historico');
        }, 400);
      }
    } catch (err) {
      console.error(err);
      setError('Erro ao fechar a alocação mensal.');
    } finally {
      setIsClosing(false);
    }
  }

  // Alocação Fixa Total
  const percentGoals = items.filter(g => g.percent !== null && g.percent !== undefined && !isNaN(g.percent) && Number(g.percent) > 0);
  const totalPercentConfigurado = percentGoals.reduce((s, g) => s + Number(g.percent || 0), 0);
  const totalValorFixaAlocado = percentGoals.reduce((s, g) => {
    if (monthlyDeposits[g.id] !== undefined) {
      return s + Number(monthlyDeposits[g.id] || 0);
    }
    return s + (allocationsMap.get(g.id)?.amount || 0);
  }, 0);
  const isOverAllocated = totalPercentConfigurado > 100;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Alocações & Distribuição de Saldo</h1>
            {currentMonth && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                <Calendar className="w-3 h-3" />
                {formatMonthName(currentMonth)}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Redistribuição da Receita Restante entre destinos, investimentos e metas</p>
        </div>

        <button
          onClick={handleRecalculate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-medium text-sm rounded-lg shadow-xs transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Recalcular Distribuição
        </button>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-sm rounded-lg flex items-center gap-2">
          {message}
        </div>
      )}

      {/* Aviso de Sobrealocação */}
      {isOverAllocated && (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/60 border border-amber-200/90 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-xl flex items-start gap-3 shadow-xs">
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-xs">
            <p className="font-bold text-amber-900 dark:text-amber-100 text-sm">Aviso de Sobrealocação ({totalPercentConfigurado}%)</p>
            <p className="text-amber-800 dark:text-amber-300">
              A soma dos percentuais fixos ultrapassa 100% da Receita Restante. 
              Os valores foram reajustados proporcionalmente para manter a distribuição segura dentro do saldo disponível.
            </p>
          </div>
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-1">Receita Restante</span>
          <span className={`text-lg font-bold ${receitaRestante < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
            {receitaRestante >= 0
              ? `R$ ${receitaRestante.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
              : `- R$ ${Math.abs(receitaRestante).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-medium">
            {receitaRestante < 0 ? 'Despesas superam receitas' : 'Após total de despesas'}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-1">Alocação Fixa Total</span>
          <span className={`text-lg font-bold ${isOverAllocated ? 'text-amber-600 dark:text-amber-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
            {totalPercentConfigurado}%
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-medium">
            R$ {totalValorFixaAlocado.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} reservado
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-1">Alocado Este Mês</span>
          <span className={`text-lg font-bold ${totalAlocadoEsteMes < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-sky-600 dark:text-sky-400'}`}>
            R$ {totalAlocadoEsteMes.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-medium">
            {totalEfetivoAlocado !== 0 ? 'Alocado nas caixinhas' : 'Sugerido entre destinos'}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-1">Saldo Livre Não Alocado</span>
          <span className={`text-lg font-bold ${saldoLivreFinal < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
            {saldoLivreFinal >= 0
              ? `R$ ${saldoLivreFinal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
              : `- R$ ${Math.abs(saldoLivreFinal).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-medium">Sobra após alocar</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-1">Acumulado em Objetivos</span>
          <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
            R$ {totalAcumulado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-medium">Alvo total: R$ {totalAlvo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
        </div>
      </div>

      {/* Add Form */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
          <PieChart className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          Cadastrar Nova Alocação / Destino
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={onAdd} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div className="sm:col-span-2 md:col-span-3">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Nome da Alocação / Destino</label>
              <input
                type="text"
                placeholder="Ex: Reserva, Lazer, Investimentos, Trocar Carro"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Valor Inicial (R$)</label>
              <input
                type="number"
                step="0.01"
                placeholder="Ex: 500,00"
                value={initialValue}
                onChange={e => setInitialValue(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Valor Alvo (Opcional)</label>
              <input
                type="number"
                step="0.01"
                placeholder="Vazio = Contínuo"
                value={targetValue}
                onChange={e => setTargetValue(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Prioridade (1 - 5)</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
              >
                <option value="5">5 - Muito Alta</option>
                <option value="4">4 - Alta</option>
                <option value="3">3 - Média</option>
                <option value="2">2 - Baixa</option>
                <option value="1">1 - Mínima</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Percentual Fixo (%)</label>
              <input
                type="number"
                step="1"
                placeholder="Opcional (Ex: 40)"
                value={percentInput}
                onChange={e => setPercentInput(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="flex items-start gap-2.5 cursor-pointer select-none group">
              <input
                type="checkbox"
                checked={isCumulative}
                onChange={e => setIsCumulative(e.target.checked)}
                className="mt-0.5 rounded text-sky-600 focus:ring-sky-500 w-4 h-4 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 cursor-pointer"
              />
              <div>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                  Valor adicionado no futuro é acumulável mês a mês
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                  Se marcado, os valores adicionados acumulam nos meses seguintes (ex: Reserva, Poupança). Se desmarcado, a alocação reseta ao fechar o mês.
                </p>
              </div>
            </label>

            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium rounded-lg shadow-xs transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              Criar Alocação
            </button>
          </div>
        </form>
      </div>

      {/* Goals List */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Suas Alocações e Valor Sugerido para Este Mês</h2>

        {items.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 p-8 rounded-xl border border-slate-200 dark:border-slate-800 text-center text-slate-500 dark:text-slate-400 text-sm">
            Nenhuma alocação cadastrada ainda.
          </div>
        ) : (
          items.map(goal => {
            const pct = goal.targetValue > 0 ? (goal.accumulated / goal.targetValue) * 100 : 0;
            const remainingVal = Math.max(0, goal.targetValue - goal.accumulated);
            const alloc = allocationsMap.get(goal.id) || { amount: 0, reason: '' };
            const isEditing = editingGoalId === goal.id;

            return (
              <div key={goal.id} className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                {isEditing ? (
                  <div className="bg-sky-50/60 dark:bg-sky-950/40 p-4 rounded-xl border border-sky-200/90 dark:border-sky-800 space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-sky-200/80 dark:border-sky-800">
                      <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                        <Pencil className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                        Editar Alocação: <span className="text-sky-700 dark:text-sky-300">{goal.name}</span>
                      </h3>
                      <button
                        type="button"
                        onClick={cancelEditingGoal}
                        className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-sky-100/60 dark:hover:bg-sky-900/60 rounded-md transition-colors cursor-pointer"
                        title="Cancelar"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Nome da Alocação</label>
                        <input
                          type="text"
                          value={editName}
                          onChange={e => setEditName(e.target.value)}
                          placeholder="Ex: Reserva de Emergência"
                          className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Saldo Acumulado (R$)</label>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="Ex: 500,00"
                          value={editAccumulated}
                          onChange={e => setEditAccumulated(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Valor Alvo (R$)</label>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="Ex: 5000 (deixe 0 para contínuo)"
                          value={editTargetValue}
                          onChange={e => setEditTargetValue(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Prioridade</label>
                        <select
                          value={editPriority}
                          onChange={e => setEditPriority(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500"
                        >
                          <option value="1">1 - Baixa</option>
                          <option value="2">2 - Média-Baixa</option>
                          <option value="3">3 - Média</option>
                          <option value="4">4 - Alta</option>
                          <option value="5">5 - Urgente / Crítica</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Alocação Fixa (%)</label>
                        <input
                          type="number"
                          step="0.1"
                          placeholder="Ex: 30 (opcional)"
                          value={editPercent}
                          onChange={e => setEditPercent(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500"
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-sky-200/80 dark:border-sky-800 flex items-center justify-between gap-3">
                      <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-800 dark:text-slate-200">
                        <input
                          type="checkbox"
                          checked={editIsCumulative}
                          onChange={e => setEditIsCumulative(e.target.checked)}
                          className="rounded text-sky-600 focus:ring-sky-500 w-4 h-4 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer"
                        />
                        <span>Valor adicionado no futuro é acumulável mês a mês</span>
                      </label>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={cancelEditingGoal}
                          className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveGoal(goal)}
                          className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Salvar Alterações
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <GoalProgress
                      name={goal.name}
                      percent={pct}
                      remaining={`R$ ${remainingVal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                      accumulated={goal.accumulated}
                      targetValue={goal.targetValue}
                      suggestedAllocation={alloc.amount}
                      allocationReason={alloc.reason}
                      addedThisMonth={monthlyDeposits[goal.id] || 0}
                      isCumulative={goal.isCumulative !== false}
                      onDeposit={(amt) => handleDeposit(goal.id, goal.name, amt)}
                      onSetDeposit={(amt) => handleSetDeposit(goal.id, goal.name, amt)}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                        <span className="flex items-center gap-1 font-medium bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md text-slate-700 dark:text-slate-300">
                          <Award className="w-3.5 h-3.5 text-amber-500" />
                          Prioridade: {goal.priority}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <Percent className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                          <span>Alocação Fixa:</span>
                          <input
                            type="number"
                            placeholder="Ex: 30"
                            defaultValue={goal.percent !== null && goal.percent !== undefined ? goal.percent : ''}
                            onBlur={(e) => handleUpdatePercent(goal.id, e.target.value)}
                            className="w-16 px-1.5 py-0.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-md text-xs font-semibold text-slate-900 dark:text-slate-100 text-center focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                          />
                          <span>%</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => startEditingGoal(goal)}
                          className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/60 px-2 py-1 rounded-md transition-colors cursor-pointer"
                          title="Editar esta alocação"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          Editar
                        </button>
                        <button
                          onClick={() => onDelete(goal.id)}
                          className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 px-2 py-1 rounded-md transition-colors cursor-pointer"
                          title="Excluir esta alocação"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Excluir
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Fechamento do Mês */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-950 dark:to-slate-900 text-white p-6 rounded-2xl shadow-md border border-slate-700/50 space-y-4 mt-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <h3 className="text-lg font-bold text-white">Concluir & Fechar Alocação do Mês</h3>
            </div>
            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
              Ao fechar esta alocação, todas as informações do mês atual (<strong>{formatMonthName(currentMonth)}</strong>) serão salvas no <strong>Histórico Mensal</strong> e o sistema abrirá as alocações para o próximo mês.
              Todas as metas, regras e valores acumulados permanecerão exatamente os mesmos para o novo mês.
            </p>
          </div>

          <button
            onClick={handleCloseMonth}
            disabled={isClosing}
            className="px-5 py-3 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 font-bold text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>{isClosing ? 'Fechando Mês...' : 'Fechar Mês & Ir para Histórico'}</span>
            <ArrowRight className="w-4 h-4 ml-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

