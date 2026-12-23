import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: ReactNode;
  /** Classes de cor/estilo do valor principal. */
  valueClassName?: string;
  hint?: ReactNode;
}

/** Cartão pequeno de indicador: rótulo, valor em destaque e uma dica. */
export default function StatCard({ label, value, valueClassName = 'text-slate-900 dark:text-slate-100', hint }: StatCardProps) {
  return (
    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
      <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-1">{label}</span>
      <span className={`text-lg font-bold ${valueClassName}`}>{value}</span>
      {hint && <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-medium">{hint}</span>}
    </div>
  );
}
