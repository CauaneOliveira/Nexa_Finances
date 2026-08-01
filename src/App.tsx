import React, { useState, useEffect } from 'react';
import { TabType } from './types';
import { initDB } from './db/db';
import Dashboard from './screens/Dashboard';
import IncomeScreen from './screens/Income';
import ExpensesScreen from './screens/Expenses';
import GoalsScreen from './screens/Goals';
import HistoryScreen from './screens/History';
import SettingsScreen from './screens/Settings';
import { LayoutDashboard, ArrowUpCircle, ArrowDownCircle, PieChart, History as HistoryIcon, Settings, Wallet, Sun, Moon } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('financas_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    initDB();
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('financas_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('financas_theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(prev => !prev);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'receitas', label: 'Receitas', icon: ArrowUpCircle },
    { id: 'despesas', label: 'Despesas', icon: ArrowDownCircle },
    { id: 'metas', label: 'Alocações', icon: PieChart },
    { id: 'historico', label: 'Histórico', icon: HistoryIcon },
    { id: 'config', label: 'Configurações', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col antialiased transition-colors duration-200">
      {/* Navbar Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-2xs transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo Brand */}
            <div
              onClick={() => setActiveTab('dashboard')}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <div className="p-2 bg-sky-600 text-white rounded-xl shadow-xs group-hover:bg-sky-700 transition-colors">
                <Wallet className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-slate-900 dark:text-slate-100 text-lg leading-tight tracking-tight">Nexa Finances</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Gestão & Alocação de Metas</span>
              </div>
            </div>

            {/* Desktop Navigation & Theme Toggle */}
            <div className="flex items-center gap-2">
              <nav className="hidden md:flex items-center gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id as TabType)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-semibold'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-sky-600 dark:text-sky-400' : 'text-slate-400 dark:text-slate-500'}`} />
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              {/* Dark Mode Toggle Button */}
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-all cursor-pointer ml-1"
                title={darkMode ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
                aria-label="Alternar modo escuro"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="md:hidden border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 flex justify-around overflow-x-auto transition-colors">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabType)}
                className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[11px] font-medium whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'text-sky-600 dark:text-sky-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className={`w-4 h-4 mb-0.5 ${isActive ? 'text-sky-600 dark:text-sky-400' : 'text-slate-400 dark:text-slate-500'}`} />
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 md:py-8">
        {activeTab === 'dashboard' && <Dashboard onNavigate={(tab) => setActiveTab(tab as TabType)} />}
        {activeTab === 'receitas' && <IncomeScreen />}
        {activeTab === 'despesas' && <ExpensesScreen />}
        {activeTab === 'metas' && <GoalsScreen onNavigate={(tab) => setActiveTab(tab as TabType)} />}
        {activeTab === 'historico' && <HistoryScreen />}
        {activeTab === 'config' && <SettingsScreen darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />}
      </main>

      {/* Simple Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-4 text-center text-xs text-slate-400 dark:text-slate-500 transition-colors">
        <div className="max-w-6xl mx-auto px-4">
          Nexa Finances &copy; {new Date().getFullYear()} &bull; Gestão Financeira Pessoal
        </div>
      </footer>
    </div>
  );
}

