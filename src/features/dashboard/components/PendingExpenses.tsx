import { Clock, CheckCircle2 } from 'lucide-react';
import type { Expense } from '@/shared/types';
import { formatBRL } from '@/shared/utils/currency';

interface PendingExpensesProps {
  expenses: Expense[];
  onNavigate?: (tab: string) => void;
}

/** Card com as próximas despesas pendentes (até 5). */
export default function PendingExpenses({ expenses, onNavigate }: PendingExpensesProps) {
  return (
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

      {expenses.length === 0 ? (
        <div className="py-12 text-center text-slate-500 dark:text-slate-400 space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Tudo em dia!</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">Não há despesas pendentes neste momento.</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {expenses.slice(0, 5).map(exp => (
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
  );
}
