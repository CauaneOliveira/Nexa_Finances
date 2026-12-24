// Persistência local (localStorage) usada por toda a aplicação.

export const STORAGE_KEYS = {
  INCOMES: 'financas_incomes',
  EXPENSES: 'financas_expenses',
  GOALS: 'financas_goals',
  ALLOCATIONS: 'financas_allocations',
  SNAPSHOTS: 'financas_snapshots',
  CURRENT_MONTH: 'financas_current_month',
  INVESTMENTS: 'financas_investments',
  ASSET_ANALYSES: 'financas_asset_analyses',
};

export const INITIALIZED_KEY = 'financas_initialized';
export const THEME_KEY = 'financas_theme';

export function loadFromStorage<T>(key: string, defaultVal: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultVal;
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading key:', key, err);
    return defaultVal;
  }
}

export function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error('Error saving key:', key, err);
  }
}
