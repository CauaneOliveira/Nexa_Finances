import { useEffect, useState } from 'react';
import type { TabType } from '@/shared/types';
import { initDB } from '@/shared/services/financeService';
import { useTheme } from '@/shared/hooks/useTheme';
import { isTransactionsTab } from '@/app/navigation';
import Header from '@/app/layout/Header';
import Footer from '@/app/layout/Footer';
import DashboardPage from '@/features/dashboard/DashboardPage';
import TransactionsPage from '@/features/transactions/TransactionsPage';
import GoalsPage from '@/features/goals/GoalsPage';
import InvestmentsPage from '@/features/investments/InvestmentsPage';
import HistoryPage from '@/features/history/HistoryPage';
import SettingsPage from '@/features/settings/SettingsPage';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const { darkMode, toggleDarkMode } = useTheme();

  useEffect(() => {
    initDB();
  }, []);

  const navigate = (tab: string) => setActiveTab(tab as TabType);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col antialiased transition-colors duration-200">
      <Header activeTab={activeTab} onNavigate={setActiveTab} darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 md:py-8">
        {activeTab === 'dashboard' && <DashboardPage onNavigate={navigate} />}
        {isTransactionsTab(activeTab) && <TransactionsPage />}
        {activeTab === 'metas' && <GoalsPage onNavigate={navigate} />}
        {activeTab === 'investimentos' && <InvestmentsPage />}
        {activeTab === 'historico' && <HistoryPage />}
        {activeTab === 'config' && <SettingsPage darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />}
      </main>

      <Footer />
    </div>
  );
}
