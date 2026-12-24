export const INCOME_SOURCES = ['Salário', 'Freelance', 'Investimentos', 'Vendas', 'Bonificação', 'Outros'] as const;

export const EXPENSE_CATEGORIES = [
  'Moradia',
  'Alimentação',
  'Transporte',
  'Saúde',
  'Educação',
  'Lazer',
  'Serviços',
  'Outros',
] as const;

/** Cor de cada categoria nos gráficos. */
export const CATEGORY_COLORS: Record<string, string> = {
  Moradia: '#0284c7',
  Alimentação: '#10b981',
  Transporte: '#f59e0b',
  Saúde: '#ec4899',
  Educação: '#8b5cf6',
  Lazer: '#f43f5e',
  Cartão: '#6366f1',
  Outros: '#64748b',
};

/** Cores usadas quando a categoria não tem cor própria. */
export const DEFAULT_COLORS = ['#0284c7', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#f43f5e', '#6366f1', '#64748b'];
