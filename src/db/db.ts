import { Income, Expense, Goal, Allocation, MonthlySnapshot, GoalSnapshotDetail } from '../types';

const STORAGE_KEYS = {
  INCOMES: 'financas_incomes',
  EXPENSES: 'financas_expenses',
  GOALS: 'financas_goals',
  ALLOCATIONS: 'financas_allocations',
  SNAPSHOTS: 'financas_snapshots',
  CURRENT_MONTH: 'financas_current_month',
};

const INITIAL_INCOMES: Income[] = [
  { id: 1, name: 'Salário Mensal', source: 'Salário', value: 5000, recurring: 1, date: new Date().toISOString() },
  { id: 2, name: 'Projeto Freelance', source: 'Freelance', value: 1200, recurring: 0, date: new Date().toISOString() }
];

const INITIAL_EXPENSES: Expense[] = [
  { id: 1, name: 'Aluguel & Condomínio', category: 'Moradia', value: 1800, dueDate: '2026-08-05', recurring: 1, status: 'Pago' },
  { id: 2, name: 'Supermercado', category: 'Alimentação', value: 900, dueDate: '2026-08-10', recurring: 1, status: 'Pendente' },
  { id: 3, name: 'Internet & Celular', category: 'Serviços', value: 200, dueDate: '2026-08-15', recurring: 1, status: 'Pago' },
  { id: 4, name: 'Lazer e Assinaturas', category: 'Lazer', value: 150, dueDate: '2026-08-20', recurring: 1, status: 'Pendente' }
];

const INITIAL_GOALS: Goal[] = [
  { id: 1, name: 'Reserva de emergência', targetValue: 15000, accumulated: 6750, priority: 5, percent: 40, isCumulative: true },
  { id: 2, name: 'Viagem de Férias', targetValue: 10000, accumulated: 1200, priority: 3, percent: 30, isCumulative: true },
  { id: 3, name: 'Troca de Notebook', targetValue: 6000, accumulated: 800, priority: 2, percent: 20, isCumulative: true }
];

const INITIAL_SNAPSHOTS: MonthlySnapshot[] = [
  { id: 1, month: '2026-02', totalReceita: 4800, totalDespesas: 2900, totalAlocado: 1200, saldoFinal: 700 },
  { id: 2, month: '2026-03', totalReceita: 5000, totalDespesas: 3050, totalAlocado: 1400, saldoFinal: 550 },
  { id: 3, month: '2026-04', totalReceita: 5200, totalDespesas: 2800, totalAlocado: 1800, saldoFinal: 600 },
  { id: 4, month: '2026-05', totalReceita: 5500, totalDespesas: 3100, totalAlocado: 1900, saldoFinal: 500 },
  { id: 5, month: '2026-06', totalReceita: 5800, totalDespesas: 3000, totalAlocado: 2200, saldoFinal: 600 },
  { id: 6, month: '2026-07', totalReceita: 6200, totalDespesas: 3050, totalAlocado: 2200, saldoFinal: 950 }
];

function loadFromStorage<T>(key: string, defaultVal: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultVal;
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading key:', key, err);
    return defaultVal;
  }
}

function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error('Error saving key:', key, err);
  }
}

export function initDB(): void {
  const initialized = localStorage.getItem('financas_initialized');
  if (!initialized) {
    if (localStorage.getItem(STORAGE_KEYS.INCOMES) === null) {
      saveToStorage(STORAGE_KEYS.INCOMES, INITIAL_INCOMES);
    }
    if (localStorage.getItem(STORAGE_KEYS.EXPENSES) === null) {
      saveToStorage(STORAGE_KEYS.EXPENSES, INITIAL_EXPENSES);
    }
    if (localStorage.getItem(STORAGE_KEYS.GOALS) === null) {
      saveToStorage(STORAGE_KEYS.GOALS, INITIAL_GOALS);
    }
    if (localStorage.getItem(STORAGE_KEYS.ALLOCATIONS) === null) {
      saveToStorage(STORAGE_KEYS.ALLOCATIONS, []);
    }
    if (localStorage.getItem(STORAGE_KEYS.SNAPSHOTS) === null) {
      saveToStorage(STORAGE_KEYS.SNAPSHOTS, INITIAL_SNAPSHOTS);
    }
    localStorage.setItem('financas_initialized', 'true');
  }
}

export function clearDatabase(): void {
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && (key.startsWith('financas') || key.startsWith('financas_'))) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(k => localStorage.removeItem(k));

  saveToStorage(STORAGE_KEYS.INCOMES, []);
  saveToStorage(STORAGE_KEYS.EXPENSES, []);
  saveToStorage(STORAGE_KEYS.GOALS, []);
  saveToStorage(STORAGE_KEYS.ALLOCATIONS, []);
  saveToStorage(STORAGE_KEYS.SNAPSHOTS, []);

  localStorage.setItem('financas_initialized', 'true');
}

// Incomes
export async function getIncomes(): Promise<Income[]> {
  const incomes = loadFromStorage<Income[]>(STORAGE_KEYS.INCOMES, []);
  return incomes.sort((a, b) => b.id - a.id);
}

export async function addIncome(data: { name: string; source: string; value: number; recurring?: number; date?: string | null }): Promise<Income> {
  const incomes = await getIncomes();
  const nextId = incomes.length > 0 ? Math.max(...incomes.map(i => i.id)) + 1 : 1;
  const newIncome: Income = {
    id: nextId,
    name: data.name,
    source: data.source,
    value: Number(data.value) || 0,
    recurring: data.recurring ? 1 : 0,
    date: data.date || new Date().toISOString()
  };
  incomes.unshift(newIncome);
  saveToStorage(STORAGE_KEYS.INCOMES, incomes);
  return newIncome;
}

export async function deleteIncome(id: number): Promise<number> {
  let incomes = await getIncomes();
  const initialLen = incomes.length;
  incomes = incomes.filter(i => i.id !== id);
  saveToStorage(STORAGE_KEYS.INCOMES, incomes);
  return initialLen - incomes.length;
}

// Expenses
export async function getExpenses(): Promise<Expense[]> {
  const expenses = loadFromStorage<Expense[]>(STORAGE_KEYS.EXPENSES, []);
  return expenses.sort((a, b) => b.id - a.id);
}

export async function addExpense(data: { name: string; category: string; value: number; dueDate?: string | null; recurring?: number; status?: 'Pendente' | 'Pago' }): Promise<Expense> {
  const expenses = await getExpenses();
  const nextId = expenses.length > 0 ? Math.max(...expenses.map(e => e.id)) + 1 : 1;
  const newExpense: Expense = {
    id: nextId,
    name: data.name,
    category: data.category || 'Geral',
    value: Number(data.value) || 0,
    dueDate: data.dueDate || null,
    recurring: data.recurring ? 1 : 0,
    status: data.status || 'Pendente'
  };
  expenses.unshift(newExpense);
  saveToStorage(STORAGE_KEYS.EXPENSES, expenses);
  return newExpense;
}

export async function deleteExpense(id: number): Promise<number> {
  let expenses = await getExpenses();
  const initialLen = expenses.length;
  expenses = expenses.filter(e => e.id !== id);
  saveToStorage(STORAGE_KEYS.EXPENSES, expenses);
  return initialLen - expenses.length;
}

// Goals
export async function getGoals(): Promise<Goal[]> {
  const goals = loadFromStorage<Goal[]>(STORAGE_KEYS.GOALS, []);
  return goals.sort((a, b) => (b.priority || 1) - (a.priority || 1) || a.id - b.id);
}

export async function addGoal(data: { name: string; targetValue: number; accumulated?: number; priority?: number; percent?: number | null; isCumulative?: boolean }): Promise<Goal> {
  const goals = await getGoals();
  const nextId = goals.length > 0 ? Math.max(...goals.map(g => g.id)) + 1 : 1;
  const newGoal: Goal = {
    id: nextId,
    name: data.name,
    targetValue: Number(data.targetValue) || 0,
    accumulated: Number(data.accumulated) || 0,
    priority: Number(data.priority) || 1,
    percent: data.percent !== null && data.percent !== undefined && !isNaN(data.percent) ? Number(data.percent) : null,
    isCumulative: data.isCumulative !== undefined ? Boolean(data.isCumulative) : true
  };
  goals.push(newGoal);
  saveToStorage(STORAGE_KEYS.GOALS, goals);
  return newGoal;
}

export async function deleteGoal(id: number): Promise<number> {
  let goals = await getGoals();
  const initialLen = goals.length;
  goals = goals.filter(g => g.id !== id);
  saveToStorage(STORAGE_KEYS.GOALS, goals);
  return initialLen - goals.length;
}

export async function setGoalPercent(id: number, percent: number | null): Promise<number> {
  return updateGoal(id, { percent });
}

export async function updateGoal(id: number, fields: Partial<Goal>): Promise<number> {
  const goals = await getGoals();
  const index = goals.findIndex(g => g.id === id);
  if (index === -1) return 0;
  goals[index] = { ...goals[index], ...fields };
  saveToStorage(STORAGE_KEYS.GOALS, goals);
  return 1;
}

// Current Month Management
export function getCurrentMonth(): string {
  return loadFromStorage<string>(STORAGE_KEYS.CURRENT_MONTH, new Date().toISOString().slice(0, 7));
}

export function setCurrentMonth(month: string): void {
  saveToStorage(STORAGE_KEYS.CURRENT_MONTH, month);
}

export function advanceToNextMonth(currentMonthStr: string): string {
  const [year, month] = currentMonthStr.split('-').map(Number);
  let nextYear = year;
  let nextMonth = month + 1;
  if (nextMonth > 12) {
    nextMonth = 1;
    nextYear += 1;
  }
  const nextMonthStr = `${nextYear}-${String(nextMonth).padStart(2, '0')}`;
  setCurrentMonth(nextMonthStr);
  return nextMonthStr;
}

export function formatMonthName(monthStr: string): string {
  if (!monthStr || !monthStr.includes('-')) return monthStr;
  const [year, month] = monthStr.split('-');
  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  const idx = parseInt(month, 10) - 1;
  if (idx >= 0 && idx < 12) {
    return `${monthNames[idx]} de ${year}`;
  }
  return monthStr;
}

export async function depositToGoal(id: number, amount: number, month: string = getCurrentMonth()): Promise<Goal | null> {
  const goals = await getGoals();
  const index = goals.findIndex(g => g.id === id);
  if (index === -1) return null;

  const currentAccumulated = Number(goals[index].accumulated) || 0;
  goals[index].accumulated = currentAccumulated + amount;
  saveToStorage(STORAGE_KEYS.GOALS, goals);

  const key = `financas_deposits_${month}`;
  const currentDeposits = loadFromStorage<Record<number, number>>(key, {});
  currentDeposits[id] = (currentDeposits[id] || 0) + amount;
  saveToStorage(key, currentDeposits);

  return goals[index];
}

export async function setMonthlyDeposit(id: number, targetMonthlyAmount: number, month: string = getCurrentMonth()): Promise<Goal | null> {
  const goals = await getGoals();
  const index = goals.findIndex(g => g.id === id);
  if (index === -1) return null;

  const key = `financas_deposits_${month}`;
  const currentDeposits = loadFromStorage<Record<number, number>>(key, {});
  const oldMonthlyAmount = Number(currentDeposits[id]) || 0;
  const diff = targetMonthlyAmount - oldMonthlyAmount;

  const currentAccumulated = Number(goals[index].accumulated) || 0;
  goals[index].accumulated = Math.max(0, currentAccumulated + diff);
  saveToStorage(STORAGE_KEYS.GOALS, goals);

  if (targetMonthlyAmount === 0) {
    delete currentDeposits[id];
  } else {
    currentDeposits[id] = targetMonthlyAmount;
  }
  saveToStorage(key, currentDeposits);

  return goals[index];
}

export function getMonthlyDeposits(month: string = getCurrentMonth()): Record<number, number> {
  return loadFromStorage<Record<number, number>>(`financas_deposits_${month}`, {});
}

// Snapshots and Allocations
export async function getMonthlySnapshot(month: string | null = null): Promise<MonthlySnapshot | null> {
  const targetMonth = month || getCurrentMonth();
  const snapshots = loadFromStorage<MonthlySnapshot[]>(STORAGE_KEYS.SNAPSHOTS, []);
  const found = snapshots.find(s => s.month === targetMonth);
  if (found) return found;

  const incomes = await getIncomes();
  const expenses = await getExpenses();
  const totalReceita = incomes.reduce((s, i) => s + (Number(i.value) || 0), 0);
  const totalDespesas = expenses.reduce((s, e) => s + (Number(e.value) || 0), 0);
  const disponivel = totalReceita - totalDespesas;

  const monthlyDeposits = getMonthlyDeposits(targetMonth);
  const totalAlocado = Object.values(monthlyDeposits).reduce((s, v) => s + (Number(v) || 0), 0);
  const saldoFinal = Math.max(0, disponivel - totalAlocado);

  return {
    id: Date.now(),
    month: targetMonth,
    totalReceita,
    totalDespesas,
    totalAlocado,
    saldoFinal
  };
}

export async function getAllMonthlySnapshots(): Promise<MonthlySnapshot[]> {
  return loadFromStorage<MonthlySnapshot[]>(STORAGE_KEYS.SNAPSHOTS, []);
}

export async function closeMonthlyAllocation(
  allocationsMap: Map<number, { amount: number; reason: string }>
): Promise<{ snapshot: MonthlySnapshot; nextMonth: string }> {
  const currentMonth = getCurrentMonth();
  const incomes = await getIncomes();
  const expenses = await getExpenses();
  const goals = await getGoals();

  const totalReceita = incomes.reduce((s, i) => s + (Number(i.value) || 0), 0);
  const totalDespesas = expenses.reduce((s, e) => s + (Number(e.value) || 0), 0);
  const disponivel = totalReceita - totalDespesas;

  const monthlyDeposits = getMonthlyDeposits(currentMonth);

  const allocationsDetail: GoalSnapshotDetail[] = goals.map(g => {
    const alloc = allocationsMap.get(g.id);
    const addedAmount = Number(monthlyDeposits[g.id]) || 0;
    return {
      goalId: g.id,
      goalName: g.name,
      amount: addedAmount,
      reason: alloc ? alloc.reason : '',
      targetValue: g.targetValue,
      accumulated: g.accumulated
    };
  });

  const totalAlocado = allocationsDetail.reduce((s, a) => s + a.amount, 0);
  const saldoFinal = Math.max(0, (disponivel > 0 ? disponivel : 0) - totalAlocado);

  const snapshot: MonthlySnapshot = {
    id: Date.now(),
    month: currentMonth,
    totalReceita,
    totalDespesas,
    totalAlocado,
    saldoFinal,
    allocationsDetail
  };

  const snapshots = loadFromStorage<MonthlySnapshot[]>(STORAGE_KEYS.SNAPSHOTS, []);
  const existingIdx = snapshots.findIndex(s => s.month === currentMonth);
  if (existingIdx >= 0) {
    snapshots[existingIdx] = snapshot;
  } else {
    snapshots.push(snapshot);
  }
  saveToStorage(STORAGE_KEYS.SNAPSHOTS, snapshots);

  const allocations: Allocation[] = allocationsDetail.map(a => ({
    id: Date.now() + Math.random(),
    month: currentMonth,
    goalId: a.goalId,
    amount: a.amount
  }));
  const allAllocations = loadFromStorage<Allocation[]>(STORAGE_KEYS.ALLOCATIONS, []);
  saveToStorage(STORAGE_KEYS.ALLOCATIONS, [...allAllocations, ...allocations]);

  // Reset non-cumulative goals accumulated for the next month
  let updatedGoals = false;
  for (const g of goals) {
    if (g.isCumulative === false) {
      g.accumulated = 0;
      updatedGoals = true;
    }
  }
  if (updatedGoals) {
    saveToStorage(STORAGE_KEYS.GOALS, goals);
  }

  const nextMonth = advanceToNextMonth(currentMonth);

  return { snapshot, nextMonth };
}

export async function allocateForMonth(month: string | null = null): Promise<MonthlySnapshot> {
  const targetMonth = month || getCurrentMonth();

  const incomes = await getIncomes();
  const expenses = await getExpenses();
  const goals = await getGoals();

  const totalReceita = incomes.reduce((s, i) => s + (Number(i.value) || 0), 0);
  const totalDespesas = expenses.reduce((s, e) => s + (Number(e.value) || 0), 0);
  const disponivel = totalReceita - totalDespesas;

  let totalAlocado = 0;
  const allocations: Allocation[] = [];

  if (goals.length > 0 && disponivel > 0) {
    let available = disponivel;

    // Percent Goals
    const percentGoals = goals.filter(g => g.percent !== null && !isNaN(g.percent) && Number(g.percent) > 0);
    const flexibleGoals = goals.filter(g => !(g.percent !== null && !isNaN(g.percent) && Number(g.percent) > 0));

    let allocatedByPercent = 0;
    const totalPercent = percentGoals.reduce((s, g) => s + Number(g.percent || 0), 0);
    const percentScale = totalPercent > 100 ? 100 / totalPercent : 1;

    for (const g of percentGoals) {
      const pct = (Number(g.percent || 0) * percentScale) / 100;
      const amount = available * pct;
      if (amount > 0) {
        allocations.push({ id: Date.now() + Math.random(), month: targetMonth, goalId: g.id, amount });
        allocatedByPercent += amount;
      }
    }

    available = Math.max(0, available - allocatedByPercent);

    // Priority Flexible Goals
    if (flexibleGoals.length > 0 && available > 0) {
      const totalWeight = flexibleGoals.reduce((s, g) => s + (Number(g.priority || 1) || 1), 0);
      for (const g of flexibleGoals) {
        const weight = Number(g.priority || 1) || 1;
        const amount = available * (weight / totalWeight);
        if (amount > 0) {
          allocations.push({ id: Date.now() + Math.random(), month: targetMonth, goalId: g.id, amount });
        }
      }
    }

    totalAlocado = allocations.reduce((s, a) => s + a.amount, 0);
  }

  const saldoFinal = Math.max(0, (disponivel > 0 ? disponivel : 0) - totalAlocado);

  const snapshot: MonthlySnapshot = {
    id: Date.now(),
    month: targetMonth,
    totalReceita,
    totalDespesas,
    totalAlocado,
    saldoFinal
  };

  const snapshots = loadFromStorage<MonthlySnapshot[]>(STORAGE_KEYS.SNAPSHOTS, []);
  const existingIdx = snapshots.findIndex(s => s.month === targetMonth);
  if (existingIdx >= 0) {
    snapshots[existingIdx] = snapshot;
  } else {
    snapshots.push(snapshot);
  }
  saveToStorage(STORAGE_KEYS.SNAPSHOTS, snapshots);

  const allAllocations = loadFromStorage<Allocation[]>(STORAGE_KEYS.ALLOCATIONS, []);
  saveToStorage(STORAGE_KEYS.ALLOCATIONS, [...allAllocations, ...allocations]);

  return snapshot;
}

export function resetDatabase(): void {
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && (key.startsWith('financas') || key.startsWith('financas_'))) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(k => localStorage.removeItem(k));

  saveToStorage(STORAGE_KEYS.INCOMES, INITIAL_INCOMES);
  saveToStorage(STORAGE_KEYS.EXPENSES, INITIAL_EXPENSES);
  saveToStorage(STORAGE_KEYS.GOALS, INITIAL_GOALS);
  saveToStorage(STORAGE_KEYS.ALLOCATIONS, []);
  saveToStorage(STORAGE_KEYS.SNAPSHOTS, INITIAL_SNAPSHOTS);

  localStorage.setItem('financas_initialized', 'true');
}

export function exportDatabaseData(): string {
  return JSON.stringify({
    incomes: loadFromStorage(STORAGE_KEYS.INCOMES, []),
    expenses: loadFromStorage(STORAGE_KEYS.EXPENSES, []),
    goals: loadFromStorage(STORAGE_KEYS.GOALS, []),
    snapshots: loadFromStorage(STORAGE_KEYS.SNAPSHOTS, [])
  }, null, 2);
}

export function importDatabaseData(jsonStr: string): boolean {
  try {
    const parsed = JSON.parse(jsonStr);
    if (parsed.incomes) saveToStorage(STORAGE_KEYS.INCOMES, parsed.incomes);
    if (parsed.expenses) saveToStorage(STORAGE_KEYS.EXPENSES, parsed.expenses);
    if (parsed.goals) saveToStorage(STORAGE_KEYS.GOALS, parsed.goals);
    if (parsed.snapshots) saveToStorage(STORAGE_KEYS.SNAPSHOTS, parsed.snapshots);
    localStorage.setItem('financas_initialized', 'true');
    return true;
  } catch {
    return false;
  }
}

export default {
  initDB,
  clearDatabase,
  getIncomes,
  addIncome,
  deleteIncome,
  getExpenses,
  addExpense,
  deleteExpense,
  getGoals,
  addGoal,
  deleteGoal,
  setGoalPercent,
  updateGoal,
  depositToGoal,
  setMonthlyDeposit,
  getMonthlyDeposits,
  getCurrentMonth,
  setCurrentMonth,
  advanceToNextMonth,
  formatMonthName,
  closeMonthlyAllocation,
  getMonthlySnapshot,
  getAllMonthlySnapshots,
  allocateForMonth,
  resetDatabase,
  exportDatabaseData,
  importDatabaseData
};
