import { LayoutDashboard, ArrowUpCircle, ArrowDownCircle, PieChart, History, Settings, type LucideIcon } from 'lucide-react';
import type { TabType } from '@/shared/types';

export interface NavItem {
  id: TabType;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'receitas', label: 'Receitas', icon: ArrowUpCircle },
  { id: 'despesas', label: 'Despesas', icon: ArrowDownCircle },
  { id: 'metas', label: 'Alocações', icon: PieChart },
  { id: 'historico', label: 'Histórico', icon: History },
  { id: 'config', label: 'Configurações', icon: Settings },
];
