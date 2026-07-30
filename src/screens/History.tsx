import React, { useEffect, useState } from 'react';
import { getAllMonthlySnapshots, formatMonthName } from '../db/db';
import { MonthlySnapshot } from '../types';
import { Calendar, ArrowUpRight, ArrowDownRight, Target, Wallet, PieChart, ChevronDown } from 'lucide-react';

export default function HistoryScreen() {
  const [snapshots, setSnapshots] = useState<MonthlySnapshot[]>([]);
  const [expandedMonths, setExpandedMonths] = useState<Record<string, boolean>>({});

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const data = await getAllMonthlySnapshots();
    setSnapshots([...data].reverse());
  }

  function toggleExpand(monthKey: string) {
    setExpandedMonths(prev => ({ ...prev, [monthKey]: !prev[monthKey] }));
  }

  function formatBRL(val?: number) {
    if (val === undefined || val === null) return 'R$ 0,00';
    return `R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Histórico Mensal</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Acompanhe os fechamentos e a distribuição de alocações de meses anteriores</p>
      </div>

      {snapshots.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-xl border border-slate-200 dark:border-slate-800 text-center text-slate-500 dark:text-slate-400 text-sm">
          Nenhum histórico disponível ainda.
        </div>
      ) : (
        <div className="space-y-4">
          {snapshots.map(s => {
            const isExpanded = expandedMonths[s.month] ?? true;
            const monthTitle = formatMonthName(s.month);

            return (
              <div key={s.id || s.month} className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 rounded-lg">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 dark:text-slate-100 text-base block leading-snug">{monthTitle}</span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">Competência {s.month}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      Fechado
                    </span>
                    {s.allocationsDetail && s.allocationsDetail.length > 0 && (
                      <button
                        onClick={() => toggleExpand(s.month)}
                        className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        title="Expandir/recolher detalhes"
                      >
                        <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-lg">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-0.5 flex items-center gap-1">
                      <ArrowUpRight className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> Receita Total
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">{formatBRL(s.totalReceita)}</span>
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-lg">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-0.5 flex items-center gap-1">
                      <ArrowDownRight className="w-3 h-3 text-rose-600 dark:text-rose-400" /> Despesas Totais
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">{formatBRL(s.totalDespesas)}</span>
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-lg">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-0.5 flex items-center gap-1">
                      <Target className="w-3 h-3 text-sky-600 dark:text-sky-400" /> Total Alocado
                    </span>
                    <span className="font-bold text-sky-700 dark:text-sky-300 text-sm">{formatBRL(s.totalAlocado)}</span>
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-lg">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-0.5 flex items-center gap-1">
                      <Wallet className="w-3 h-3 text-indigo-600 dark:text-indigo-400" /> Saldo Livre
                    </span>
                    <span className="font-bold text-indigo-700 dark:text-indigo-300 text-sm">{formatBRL(s.saldoFinal)}</span>
                  </div>
                </div>

                {/* Detailed Allocations Breakdown if available */}
                {s.allocationsDetail && s.allocationsDetail.length > 0 && isExpanded && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <PieChart className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                      Detalhamento das Alocações neste Mês:
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {s.allocationsDetail.map((detail, idx) => (
                        <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-slate-200/80 dark:border-slate-700/80 space-y-1.5 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{detail.goalName}</span>
                              <span className={`text-xs font-bold px-2 py-0.5 rounded-md border ${
                                (detail.amount || 0) > 0
                                  ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/60 dark:border-emerald-800/60'
                                  : (detail.amount || 0) < 0
                                    ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border-rose-200/60 dark:border-rose-800/60'
                                    : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border-slate-200/60 dark:border-slate-700/60'
                              }`} title="Movimentação da alocação no mês">
                                {(detail.amount || 0) > 0
                                  ? `+${formatBRL(detail.amount)}`
                                  : (detail.amount || 0) < 0
                                    ? `-${formatBRL(Math.abs(detail.amount))}`
                                    : formatBRL(0)}
                              </span>
                            </div>
                            {detail.reason && (
                              <span className="text-[10px] text-slate-500 dark:text-slate-400 block leading-tight mt-1">{detail.reason}</span>
                            )}
                          </div>

                          <div className="pt-1.5 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs font-medium">
                            <span className="text-slate-500 dark:text-slate-400 text-[11px]">Acumulado:</span>
                            <span className="font-bold text-slate-900 dark:text-slate-100">
                              {formatBRL(detail.accumulated !== undefined ? detail.accumulated : detail.amount)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
