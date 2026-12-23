import { CalendarCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import { formatMonthName } from '@/shared/utils/month';

interface CloseMonthCardProps {
  currentMonth: string;
  isClosing: boolean;
  onClose: () => void;
}

/** Bloco para fechar a alocação do mês e mandar para o histórico. */
export default function CloseMonthCard({ currentMonth, isClosing, onClose }: CloseMonthCardProps) {
  return (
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
          onClick={onClose}
          disabled={isClosing}
          className="px-5 py-3 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 font-bold text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>{isClosing ? 'Fechando Mês...' : 'Fechar Mês & Ir para Histórico'}</span>
          <ArrowRight className="w-4 h-4 ml-0.5" />
        </button>
      </div>
    </div>
  );
}
