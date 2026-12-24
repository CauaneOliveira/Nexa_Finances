import React, { useState } from 'react';
import { resetDatabase, clearDatabase, exportDatabaseData, importDatabaseData } from '@/shared/services/financeService';
import { RotateCcw, Trash2, Download, Upload, ShieldCheck, Database, Info, AlertTriangle, X, Sun, Moon, Palette } from 'lucide-react';

interface SettingsPageProps {
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export default function SettingsPage({ darkMode, onToggleDarkMode }: SettingsPageProps) {
  const [message, setMessage] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<'clear' | 'reset' | null>(null);

  function executeClear() {
    clearDatabase();
    setConfirmModal(null);
    setMessage('Banco de dados limpo com sucesso! Todos os dados foram removidos.');
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  }

  function executeReset() {
    resetDatabase();
    setConfirmModal(null);
    setMessage('Banco de dados restaurado com dados de exemplo com sucesso!');
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  }

  function handleExport() {
    const jsonStr = exportDatabaseData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financas_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importDatabaseData(content);
        if (success) {
          setMessage('Dados importados com sucesso! Atualizando...');
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        } else {
          setMessage('Erro ao importar o arquivo. Verifique se o formato está correto.');
          setTimeout(() => setMessage(null), 4000);
        }
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Configurações e Dados</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Gerenciamento de aparência, backups, restauração e dados</p>
      </div>

      {message && (
        <div className="p-3 bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-200 text-sm rounded-lg flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-400" />
          {message}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${confirmModal === 'clear' ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400' : 'bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'}`}>
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {confirmModal === 'clear' ? 'Limpar Banco de Dados?' : 'Restaurar Dados de Exemplo?'}
                </h3>
              </div>
              <button
                onClick={() => setConfirmModal(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {confirmModal === 'clear'
                ? 'Tem certeza de que deseja apagar absolutamente todos os dados? Todas as receitas, despesas, metas e carteira de investimentos serão excluídas permanentemente.'
                : 'Tem certeza de que deseja substituir os dados atuais pelos dados padrão de exemplo?'}
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmModal === 'clear' ? executeClear : executeReset}
                className={`px-4 py-2 text-white text-sm font-semibold rounded-lg shadow-xs transition-colors cursor-pointer ${
                  confirmModal === 'clear'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                {confirmModal === 'clear' ? 'Sim, Limpar Tudo' : 'Sim, Restaurar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Theme / Appearance Card */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Palette className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          Aparência do Aplicativo
        </h2>

        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Escolha entre o modo claro e o modo escuro para maior conforto visual.
        </p>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {darkMode ? <Moon className="w-5 h-5 text-amber-400" /> : <Sun className="w-5 h-5 text-amber-500" />}
            </div>
            <div>
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 block">
                Tema Atual: {darkMode ? 'Modo Escuro' : 'Modo Claro'}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {darkMode ? 'Cores escuras ideais para ambientes com pouca luz' : 'Cores claras e limpas'}
              </span>
            </div>
          </div>

          <button
            onClick={onToggleDarkMode}
            className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-medium text-sm rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {darkMode ? 'Ativar Modo Claro' : 'Ativar Modo Escuro'}
          </button>
        </div>
      </div>

      {/* Backup & Restore Card */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Database className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          Backup e Restauração de Dados
        </h2>

        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Os seus dados financeiros são armazenados localmente no navegador. Faça backup periódico para garantir a segurança dos seus dados ou migrar de dispositivo.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-medium text-sm rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Exportar Backup JSON
          </button>

          <label className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-medium text-sm rounded-lg border border-slate-200 dark:border-slate-700 shadow-xs transition-colors cursor-pointer">
            <Upload className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            Importar Backup
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>

          <button
            onClick={() => setConfirmModal('clear')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-medium text-sm rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Limpar Banco de Dados
          </button>

          <button
            onClick={() => setConfirmModal('reset')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium text-sm rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer sm:ml-auto"
          >
            <RotateCcw className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            Restaurar Dados de Exemplo
          </button>
        </div>
      </div>

      {/* App Info Card */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Info className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          Sobre o Nexa Finances
        </h2>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Aplicativo de gestão financeira pessoal com algoritmo inteligente de alocação de saldo disponível para metas prioritárias e percentuais.
        </p>
        <div className="text-xs text-slate-400 dark:text-slate-500 font-medium pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span>Versão 1.0.0</span>
          <span>By Cauane Oliveira</span>
        </div>
      </div>
    </div>
  );
}

