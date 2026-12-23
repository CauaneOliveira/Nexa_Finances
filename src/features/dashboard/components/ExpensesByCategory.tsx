import { PieChart as PieIcon } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { formatBRL } from '@/shared/utils/currency';

export interface CategoryExpense {
  name: string;
  value: number;
  color: string;
  percent: number;
}

interface ExpensesByCategoryProps {
  data: CategoryExpense[];
  onNavigate?: (tab: string) => void;
}

/** Card com o gráfico de pizza e a lista de despesas por categoria. */
export default function ExpensesByCategory({ data, onNavigate }: ExpensesByCategoryProps) {
  return (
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

      {data.length === 0 ? (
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
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => [formatBRL(Number(val)), 'Valor']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', borderColor: '#334155', color: '#f8fafc' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Category Legend List */}
          <div className="sm:col-span-7 space-y-2 max-h-56 overflow-y-auto pr-1">
            {data.map(cat => (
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
  );
}
