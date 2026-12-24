import { LayoutDashboard, ArrowLeftRight, PieChart, TrendingUp, History, Settings, type LucideIcon } from 'lucide-react';
import type { TabType } from '@/shared/types';

export interface NavItem {
  id: TabType;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transacoes', label: 'Receitas & Despesas', icon: ArrowLeftRight },
  { id: 'metas', label: 'Alocações', icon: PieChart },
  { id: 'investimentos', label: 'Investimentos', icon: TrendingUp },
  { id: 'historico', label: 'Histórico', icon: History },
  { id: 'config', label: 'Configurações', icon: Settings },
];

/** Abas antigas que hoje abrem dentro de "Receitas & Despesas". */
const TRANSACTION_TABS: TabType[] = ['transacoes', 'receitas', 'despesas'];

export function isTransactionsTab(tab: TabType): boolean {
  return TRANSACTION_TABS.includes(tab);
}

/** Diz se o item do menu deve aparecer como ativo para a aba aberta. */
export function isNavItemActive(itemId: TabType, activeTab: TabType): boolean {
  return itemId === activeTab || (itemId === 'transacoes' && isTransactionsTab(activeTab));
}
