import { TrendingUp } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { formatBRL } from '@/shared/utils/currency';

export interface EvolutionPoint {
  month: string;
  Receita: number;
  Despesas: number;
  Saldo: number;
}

interface EvolutionChartProps {
  data: EvolutionPoint[];
}

/** Gráfico de área com receitas, despesas e saldo dos últimos meses. */
export default function EvolutionChart({ data }: EvolutionChartProps) {
  return (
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
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
              formatter={(val: any) => [formatBRL(Number(val)), '']}
            />
            <Area type="monotone" dataKey="Receita" stroke="#10b981" fillOpacity={1} fill="url(#colorReceita)" strokeWidth={2.5} name="Receita" />
            <Area type="monotone" dataKey="Despesas" stroke="#f43f5e" fillOpacity={1} fill="url(#colorDespesas)" strokeWidth={2.5} name="Despesas" />
            <Area type="monotone" dataKey="Saldo" stroke="#0284c7" fillOpacity={1} fill="url(#colorSaldo)" strokeWidth={2.5} name="Saldo Livre" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
