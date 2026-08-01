export interface Income {
  id: number;
  name: string;
  source: string;
  value: number;
  recurring: number;
  date: string;
}

export interface Expense {
  id: number;
  name: string;
  category: string;
  value: number;
  dueDate: string | null;
  recurring: number;
  status: 'Pendente' | 'Pago';
}

export interface Goal {
  id: number;
  name: string;
  targetValue: number;
  accumulated: number;
  priority: number;
  percent: number | null;
  isCumulative?: boolean;
}

export interface Allocation {
  id: number;
  month: string;
  goalId: number;
  amount: number;
}

export interface GoalSnapshotDetail {
  goalId: number;
  goalName: string;
  amount: number;
  reason?: string;
  targetValue?: number;
  accumulated?: number;
}

export interface MonthlySnapshot {
  id: number;
  month: string;
  totalReceita: number;
  totalDespesas: number;
  totalAlocado: number;
  saldoFinal: number;
  allocationsDetail?: GoalSnapshotDetail[];
}

export type TabType = 'dashboard' | 'receitas' | 'despesas' | 'metas' | 'historico' | 'config';
