// Dados de exemplo carregados no primeiro acesso.
import type { Income, Expense, Goal, MonthlySnapshot } from '@/shared/types';

export const INITIAL_INCOMES: Income[] = [
  { id: 1, name: 'Salário Mensal', source: 'Salário', value: 5000, recurring: 1, date: new Date().toISOString() },
  { id: 2, name: 'Projeto Freelance', source: 'Freelance', value: 1200, recurring: 0, date: new Date().toISOString() }
];

export const INITIAL_EXPENSES: Expense[] = [
  { id: 1, name: 'Aluguel & Condomínio', category: 'Moradia', value: 1800, dueDate: '2026-08-05', recurring: 1, status: 'Pago' },
  { id: 2, name: 'Supermercado', category: 'Alimentação', value: 900, dueDate: '2026-08-10', recurring: 1, status: 'Pendente' },
  { id: 3, name: 'Internet & Celular', category: 'Serviços', value: 200, dueDate: '2026-08-15', recurring: 1, status: 'Pago' },
  { id: 4, name: 'Lazer e Assinaturas', category: 'Lazer', value: 150, dueDate: '2026-08-20', recurring: 1, status: 'Pendente' }
];

export const INITIAL_GOALS: Goal[] = [
  { id: 1, name: 'Reserva de emergência', targetValue: 15000, accumulated: 6750, priority: 5, percent: 40, isCumulative: true },
  { id: 2, name: 'Viagem de Férias', targetValue: 10000, accumulated: 1200, priority: 3, percent: 30, isCumulative: true },
  { id: 3, name: 'Troca de Notebook', targetValue: 6000, accumulated: 800, priority: 2, percent: 20, isCumulative: true }
];

export const INITIAL_SNAPSHOTS: MonthlySnapshot[] = [
  { id: 1, month: '2026-02', totalReceita: 4800, totalDespesas: 2900, totalAlocado: 1200, saldoFinal: 700 },
  { id: 2, month: '2026-03', totalReceita: 5000, totalDespesas: 3050, totalAlocado: 1400, saldoFinal: 550 },
  { id: 3, month: '2026-04', totalReceita: 5200, totalDespesas: 2800, totalAlocado: 1800, saldoFinal: 600 },
  { id: 4, month: '2026-05', totalReceita: 5500, totalDespesas: 3100, totalAlocado: 1900, saldoFinal: 500 },
  { id: 5, month: '2026-06', totalReceita: 5800, totalDespesas: 3000, totalAlocado: 2200, saldoFinal: 600 },
  { id: 6, month: '2026-07', totalReceita: 6200, totalDespesas: 3050, totalAlocado: 2200, saldoFinal: 950 }
];
