import React, { useState } from 'react';
import { PieChart, Target, PlusCircle, MinusCircle, CheckCircle2, ChevronDown, Edit2, Trash2, X } from 'lucide-react';

interface GoalProgressProps {
  name: string;
  percent: number;
  remaining: string;
  accumulated?: number;
  targetValue?: number;
  suggestedAllocation?: number;
  allocationReason?: string;
  addedThisMonth?: number;
  isCumulative?: boolean;
  onDeposit?: (amount: number) => void;
  onSetDeposit?: (amount: number) => void;
}

export default function GoalProgress({
  name,
  percent = 0,
  remaining = 'R$ 0,00',
  accumulated,
  targetValue,
  suggestedAllocation = 0,
  allocationReason,
  addedThisMonth = 0,
  isCumulative = true,
  onDeposit,
  onSetDeposit
}: GoalProgressProps) {
  const [customAmount, setCustomAmount] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [isEditingAdded, setIsEditingAdded] = useState(false);
  const [editAmount, setEditAmount] = useState('');

  const isGoalWithTarget = targetValue !== undefined && targetValue > 0;
  const displayPercent = Math.max(0, Math.round(percent));
  const progressWidth = Math.min(100, displayPercent);

  const handleCustomDeposit = (mode: 'add' | 'subtract') => {
    const val = parseFloat(customAmount.replace(',', '.'));
    if (!isNaN(val) && val > 0 && onDeposit) {
      const finalVal = mode === 'add' ? val : -val;
      onDeposit(finalVal);
      setCustomAmount('');
      setShowCustomInput(false);
    }
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(editAmount.replace(',', '.'));
    if (!isNaN(val) && onSetDeposit) {
      onSetDeposit(val);
      setIsEditingAdded(false);
    }
  };

  const handleRemoveDeposit = () => {
    if (onSetDeposit) {
      onSetDeposit(0);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs mb-3 hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 rounded-lg">
            {isGoalWithTarget ? <Target className="w-4 h-4" /> : <PieChart className="w-4 h-4" />}
          </div>
          <span className="font-semibold text-slate-800 dark:text-slate-100">{name}</span>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
            isCumulative
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/80'
              : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/80'
          }`} title={isCumulative ? 'Os valores adicionados acumulam nos próximos meses' : 'O valor não acumula nos próximos meses (reseta ao mudar de mês)'}>
            {isCumulative ? 'Acumulável' : 'Não Acumulável'}
          </span>
        </div>
        {isGoalWithTarget ? (
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${displayPercent >= 100 ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' : 'bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300'}`}>
            {displayPercent}% concluído
          </span>
        ) : (
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            Alocação Mensal Contínua
          </span>
        )}
      </div>

      {isGoalWithTarget ? (
        <>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div
              className={`h-2.5 rounded-full transition-all duration-500 ease-out ${displayPercent >= 100 ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-sky-600 dark:bg-sky-500'}`}
              style={{ width: `${progressWidth}%` }}
            />
          </div>

          <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Falta: {remaining}</span>
            {accumulated !== undefined && (
              <span>
                Acumulado: R$ {accumulated.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / R$ {targetValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            )}
          </div>
        </>
      ) : (
        accumulated !== undefined && (
          <div className="flex justify-between items-center text-xs text-slate-600 dark:text-slate-300 font-medium bg-slate-50/80 dark:bg-slate-800/60 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800">
            <span>Total Acumulado na Alocação:</span>
            <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">
              R$ {accumulated.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        )
      )}

      {suggestedAllocation !== undefined && (
        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Alocar este mês:</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800">
                R$ {suggestedAllocation.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              {allocationReason && (
                <span className="text-[11px] text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800/80 px-2 py-0.5 rounded-md font-medium">
                  {allocationReason}
                </span>
              )}
            </div>

            {onDeposit && (
              <div className="flex flex-wrap items-center gap-2">
                {addedThisMonth !== 0 && !isEditingAdded && (
                  <div className={`flex items-center gap-1 border pl-2.5 pr-1.5 py-1 rounded-lg ${
                    addedThisMonth > 0
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/90 dark:border-emerald-800/90 text-emerald-800 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200/90 dark:border-rose-800/90 text-rose-800 dark:text-rose-200'
                  }`}>
                    <span className="text-xs font-semibold inline-flex items-center gap-1">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${addedThisMonth > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`} />
                      {addedThisMonth > 0
                        ? `R$ ${addedThisMonth.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} adicionado`
                        : `R$ ${Math.abs(addedThisMonth).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} retirado`
                      }
                    </span>
                    <div className={`flex items-center gap-0.5 ml-1 border-l pl-1 ${
                      addedThisMonth > 0 ? 'border-emerald-200/80 dark:border-emerald-800' : 'border-rose-200/80 dark:border-rose-800'
                    }`}>
                      <button
                        onClick={() => {
                          setEditAmount(addedThisMonth.toString());
                          setIsEditingAdded(true);
                        }}
                        className={`p-1 rounded cursor-pointer transition-colors ${
                          addedThisMonth > 0 ? 'text-emerald-700 dark:text-emerald-300 hover:text-emerald-900 dark:hover:text-emerald-100 hover:bg-emerald-100 dark:hover:bg-emerald-900/60' : 'text-rose-700 dark:text-rose-300 hover:text-rose-900 dark:hover:text-rose-100 hover:bg-rose-100 dark:hover:bg-rose-900/60'
                        }`}
                        title="Editar valor de alocação deste mês"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={handleRemoveDeposit}
                        className="p-1 text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-200 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded cursor-pointer transition-colors"
                        title="Remover movimentação deste mês"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                {!isEditingAdded && (
                  <>
                    {suggestedAllocation > 0 && (
                      <button
                        onClick={() => onDeposit(suggestedAllocation)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-medium text-xs rounded-lg shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                        title="Adicionar valor sugerido para esta alocação"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        Adicionar R$ {suggestedAllocation.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </button>
                    )}

                    <button
                      onClick={() => setShowCustomInput(!showCustomInput)}
                      className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      title="Digitar ou alterar valor (Adicionar ou Retirar)"
                    >
                      <span>{suggestedAllocation > 0 ? 'Outro valor' : 'Adicionar / Retirar'}</span>
                      <ChevronDown className={`w-3 h-3 transition-transform ${showCustomInput ? 'rotate-180' : ''}`} />
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Edit form for existing deposit */}
          {isEditingAdded && onSetDeposit && (
            <form onSubmit={handleEditSubmit} className="pt-2 flex items-center gap-2 bg-emerald-50/70 dark:bg-emerald-950/50 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800">
              <span className="text-xs font-medium text-emerald-900 dark:text-emerald-200">Novo Total Adicionado Este Mês (R$):</span>
              <input
                type="number"
                step="0.01"
                placeholder="0,00"
                value={editAmount}
                onChange={e => setEditAmount(e.target.value)}
                className="w-28 px-2 py-1 bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 rounded-md text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                autoFocus
              />
              <button
                type="submit"
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-md shadow-xs transition-colors cursor-pointer"
              >
                Salvar
              </button>
              <button
                type="button"
                onClick={handleRemoveDeposit}
                className="px-2.5 py-1 bg-rose-100 dark:bg-rose-950/80 hover:bg-rose-200 dark:hover:bg-rose-900 text-rose-700 dark:text-rose-300 font-medium text-xs rounded-md transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                Remover
              </button>
              <button
                type="button"
                onClick={() => setIsEditingAdded(false)}
                className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          {/* Custom amount form: Add (+) or Subtract (-) */}
          {showCustomInput && onDeposit && !isEditingAdded && (
            <div className="pt-2 flex flex-wrap items-center gap-2 bg-slate-50 dark:bg-slate-800/70 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Valor (R$):</span>
              <input
                type="number"
                step="0.01"
                placeholder="0,00"
                value={customAmount}
                onChange={e => setCustomAmount(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCustomDeposit('add');
                  }
                }}
                className="w-28 px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                autoFocus
              />
              <button
                type="button"
                onClick={() => handleCustomDeposit('add')}
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-md shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                title="Adicionar este valor à alocação"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Adicionar
              </button>
              <button
                type="button"
                onClick={() => handleCustomDeposit('subtract')}
                className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs rounded-md shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                title="Retirar/Resgatar este valor da alocação"
              >
                <MinusCircle className="w-3.5 h-3.5" />
                Retirar
              </button>
              <button
                type="button"
                onClick={() => setShowCustomInput(false)}
                className="px-2 py-1 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


