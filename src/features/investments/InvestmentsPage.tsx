import React, { useState, useEffect } from 'react';
import { InvestmentPortfolio, InvestmentCategory } from '@/shared/types';
import { getInvestments, saveInvestments } from '@/shared/services/investmentService';
import AssetAnalyzer from './components/AssetAnalyzer';
import {
  TrendingUp,
  DollarSign,
  PieChart as PieChartIcon,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  Scale,
  Link,
  Zap,
  X,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { formatBRL } from '@/shared/utils/currency';

function formatPercent(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value || 0) + '%';
}

export default function InvestmentsScreen() {
  const [activeSubTab, setActiveSubTab] = useState<'carteira' | 'analise-ia'>('carteira');
  const [portfolio, setPortfolio] = useState<InvestmentPortfolio | null>(null);
  const [isEditingMetrics, setIsEditingMetrics] = useState(false);
  
  // Temp state for editing overall metrics
  const [editValorAplicado, setEditValorAplicado] = useState('');
  const [editPatrimonioAtual, setEditPatrimonioAtual] = useState('');
  
  // Add category state
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatValue, setNewCatValue] = useState('');
  const [newCatIdeal, setNewCatIdeal] = useState('');

  // Editing existing category state
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatValue, setEditCatValue] = useState('');
  const [editCatIdeal, setEditCatIdeal] = useState('');

  // Investidor 10 Integration Modal State
  const [isInv10ModalOpen, setIsInv10ModalOpen] = useState(false);
  const [importAplicado, setImportAplicado] = useState('');
  const [importPatrimonio, setImportPatrimonio] = useState('');
  const [importText, setImportText] = useState('');

  // Parsed live preview state for validation
  const [previewData, setPreviewData] = useState<{
    patrimonio: number;
    valorInvestido: number;
    ganhoCapital: number;
    percentual: number;
    categories: { name: string; currentValue: number }[];
  } | null>(null);

  // Scanner Progress State

  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const data = await getInvestments();
    setPortfolio(data);
  }

  function parseNumber(valStr: string): number {
    if (!valStr) return 0;
    let clean = valStr.replace(/&nbsp;/g, ' ').replace(/R\$\s?/gi, '').replace(/%/g, '').trim();
    if (clean.includes(',') && clean.includes('.')) {
      clean = clean.replace(/\./g, '').replace(',', '.');
    } else if (clean.includes(',')) {
      clean = clean.replace(',', '.');
    }
    const num = parseFloat(clean);
    return isNaN(num) ? 0 : num;
  }

  function matchesCategoryName(nameA: string, nameB: string): boolean {
    if (!nameA || !nameB) return false;
    const normA = nameA.toLowerCase().trim();
    const normB = nameB.toLowerCase().trim();
    if (normA === normB) return true;

    const isFiiA = normA.includes('fii') || normA.includes('imobili');
    const isFiiB = normB.includes('fii') || normB.includes('imobili');
    if (isFiiA && isFiiB) return true;

    const isBdrA = normA.includes('bdr');
    const isBdrB = normB.includes('bdr');
    if (isBdrA && isBdrB) return true;

    const isAcaoA = normA.includes('aç') || normA.includes('acoe') || normA.includes('stock');
    const isAcaoB = normB.includes('aç') || normB.includes('acoe') || normB.includes('stock');
    if (isAcaoA && isAcaoB) return true;

    const isEtfA = normA.includes('etf');
    const isEtfB = normB.includes('etf');
    if (isEtfA && isEtfB) return true;

    const isRfA = normA.includes('renda') || normA.includes('fixa') || normA.includes('tesouro') || normA.includes('cdb') || normA.includes('lci') || normA.includes('lca');
    const isRfB = normB.includes('renda') || normB.includes('fixa') || normB.includes('tesouro') || normB.includes('cdb') || normB.includes('lci') || normB.includes('lca');
    if (isRfA && isRfB) return true;

    const isCriptoA = normA.includes('cripto') || normA.includes('crypto') || normA.includes('bitcoin');
    const isCriptoB = normB.includes('cripto') || normB.includes('crypto') || normB.includes('bitcoin');
    if (isCriptoA && isCriptoB) return true;

    return false;
  }

  /** Preenche os campos com uma carteira de exemplo. */
  function handleLoadSampleInvestidor10() {
    setImportAplicado('12876,77');
    setImportPatrimonio('13597,85');
    setImportText(
`Ações\t3513,68\t30,0\t0,00
FIIs\t4589,27\t35,0\t0,00
ETFs\t2266,76\t15,0\t0,00
BDRs\t1706,53\t10,0\t0,00
Renda Fixa\t995,36\t5,0\t0,00
Cripto\t526,25\t5,0\t0,00`
    );

    setPreviewData({
      patrimonio: 13597.85,
      valorInvestido: 12876.77,
      ganhoCapital: 721.08,
      percentual: 5.60,
      categories: [
        { name: 'Ações', currentValue: 3513.68 },
        { name: 'FIIs', currentValue: 4589.27 },
        { name: 'ETFs', currentValue: 2266.76 },
        { name: 'BDRs', currentValue: 1706.53 },
        { name: 'Renda Fixa', currentValue: 995.36 },
        { name: 'Cripto', currentValue: 526.25 }
      ]
    });

    showMessage('success', 'Dados de exemplo do Investidor 10 carregados para validação!');
  }

  async function handleImportInvestidor10() {
    if (!portfolio) return;
    
    let aplicadoVal = parseNumber(importAplicado);
    let patrimonioVal = parseNumber(importPatrimonio);

    if (previewData && previewData.patrimonio > 0 && patrimonioVal === 0) {
      patrimonioVal = previewData.patrimonio;
    }
    if (previewData && previewData.valorInvestido > 0 && aplicadoVal === 0) {
      aplicadoVal = previewData.valorInvestido;
    }

    if (aplicadoVal === 0) aplicadoVal = portfolio.valorAplicado;
    if (patrimonioVal === 0) patrimonioVal = portfolio.patrimonioAtual;

    const newCategories: InvestmentCategory[] = [...portfolio.categories];

    if (importText.trim()) {
      const lines = importText.split('\n');
      lines.forEach(line => {
        let parts: string[] = [];
        if (line.includes('\t')) {
          parts = line.split('\t');
        } else if (line.includes(';')) {
          parts = line.split(';');
        } else if (line.includes('|')) {
          parts = line.split('|');
        } else {
          parts = line.split(/\s{2,}/);
        }
        parts = parts.map(p => p.trim()).filter(Boolean);

        if (parts.length >= 2) {
          const catNameCandidate = parts[0];
          if (
            catNameCandidate.length > 1 && 
            !catNameCandidate.toLowerCase().includes('categoria') && 
            !catNameCandidate.toLowerCase().includes('total') &&
            catNameCandidate !== '-'
          ) {
            let p1 = parseNumber(parts[1]);
            let idealCandidate = parts.length >= 3 ? parseNumber(parts[2]) : undefined;
            let customApportionCandidate = parts.length >= 4 ? parseNumber(parts[3]) : undefined;

            // Check if column 1 or line has an allocation percentage (e.g., 25,8% or <= 100)
            let pctVal: number | undefined = undefined;
            const pctMatchInPart1 = parts[1].match(/([\d\.,]+)\s*%/);
            if (pctMatchInPart1 && pctMatchInPart1[1]) {
              pctVal = parseNumber(pctMatchInPart1[1]);
            } else if (p1 > 0 && p1 <= 100 && patrimonioVal > 0 && (!idealCandidate || p1 !== idealCandidate)) {
              pctVal = p1;
            }

            let valCandidate = p1;
            if (pctVal !== undefined && pctVal > 0 && patrimonioVal > 0) {
              valCandidate = Math.round((patrimonioVal * (pctVal / 100)) * 100) / 100;
            }

            // If 4+ columns exist, check format variations:
            // [Cat, Aplicado, Atual, %Ideal] vs [Cat, %Atual, %Ideal, Aporte]
            if (parts.length >= 4) {
              const p2 = parseNumber(parts[2]);
              const p3 = parseNumber(parts[3]);
              if (p1 > 100 && p2 > 100 && p3 <= 100) {
                valCandidate = p2;
                idealCandidate = p3;
                customApportionCandidate = parts.length >= 5 ? parseNumber(parts[4]) : undefined;
              } else if (p1 <= 100 && patrimonioVal > 0) {
                valCandidate = Math.round((patrimonioVal * (p1 / 100)) * 100) / 100;
                idealCandidate = p2;
                customApportionCandidate = p3;
              } else {
                valCandidate = p1;
                idealCandidate = p2;
                customApportionCandidate = p3;
              }
            }

            const existingIdx = newCategories.findIndex(c => matchesCategoryName(c.name, catNameCandidate));
            if (existingIdx >= 0) {
              newCategories[existingIdx] = {
                ...newCategories[existingIdx],
                currentValue: valCandidate > 0 ? valCandidate : newCategories[existingIdx].currentValue,
                idealPercent: idealCandidate !== undefined && idealCandidate >= 0 ? idealCandidate : newCategories[existingIdx].idealPercent,
                customApportion: customApportionCandidate !== undefined ? customApportionCandidate : newCategories[existingIdx].customApportion
              };
            } else if (valCandidate > 0) {
              const nextId = newCategories.length > 0 ? Math.max(...newCategories.map(c => c.id)) + 1 : 1;
              newCategories.push({
                id: nextId,
                name: catNameCandidate,
                currentValue: valCandidate,
                idealPercent: idealCandidate || 10,
                customApportion: customApportionCandidate || 0
              });
            }
          }
        }
      });
    } else if (previewData && previewData.categories.length > 0) {
      previewData.categories.forEach(cat => {
        const idx = newCategories.findIndex(c => matchesCategoryName(c.name, cat.name));
        if (idx >= 0) {
          newCategories[idx] = {
            ...newCategories[idx],
            currentValue: cat.currentValue
          };
        } else {
          const nextId = newCategories.length > 0 ? Math.max(...newCategories.map(c => c.id)) + 1 : 1;
          newCategories.push({
            id: nextId,
            name: cat.name,
            currentValue: cat.currentValue,
            idealPercent: 10,
            customApportion: 0
          });
        }
      });
    }

    const updated: InvestmentPortfolio = {
      valorAplicado: aplicadoVal,
      patrimonioAtual: patrimonioVal,
      quantoAportar: portfolio.quantoAportar,
      categories: newCategories
    };

    setPortfolio(updated);
    await saveInvestments(updated);
    setIsInv10ModalOpen(false);
    showMessage('success', `Carteira sincronizada! Patrimônio: ${formatBRL(patrimonioVal)} | Aplicado: ${formatBRL(aplicadoVal)}`);
  }

  if (!portfolio) {
    return (
      <div className="p-8 text-center text-slate-500 text-sm">
        Carregando investimentos...
      </div>
    );
  }

  // Calculate overall metrics
  const totalCategoryCurrentValue = portfolio.categories.reduce((acc, c) => acc + (c.currentValue || 0), 0);
  // Prioritize explicit portfolio.patrimonioAtual; fallback to totalCategoryCurrentValue if patrimonioAtual is 0
  const activePatrimonio = portfolio.patrimonioAtual > 0 ? portfolio.patrimonioAtual : totalCategoryCurrentValue;
  const ganhoCapital = activePatrimonio - portfolio.valorAplicado;
  const percentualGanho = portfolio.valorAplicado > 0 ? (ganhoCapital / portfolio.valorAplicado) * 100 : 0;

  // Total apportions sum
  const totalQuantoColoco = portfolio.categories.reduce((acc, c) => {
    return acc + (c.customApportion !== undefined && c.customApportion !== null ? c.customApportion : 0);
  }, 0);

  const totalIdealPercent = portfolio.categories.reduce((acc, c) => acc + (c.idealPercent || 0), 0);
  const totalCurrentPercent = portfolio.categories.reduce((acc, c) => {
    return acc + (activePatrimonio > 0 ? (c.currentValue / activePatrimonio) * 100 : 0);
  }, 0);

  // Auto Rebalance Calculation
  function calculateAutoRebalance(aportAmount: number, categories: InvestmentCategory[]) {
    const totalCurrent = categories.reduce((acc, c) => acc + (c.currentValue || 0), 0);
    const newTotalTarget = totalCurrent + aportAmount;

    // Determine target amount for each category based on idealPercent
    const gaps = categories.map(c => {
      const targetVal = newTotalTarget * ((c.idealPercent || 0) / 100);
      const gap = Math.max(0, targetVal - (c.currentValue || 0));
      return gap;
    });

    const totalGap = gaps.reduce((acc, g) => acc + g, 0);

    return categories.map((c, idx) => {
      let apportion = 0;
      if (totalGap > 0) {
        apportion = Math.round((aportAmount * (gaps[idx] / totalGap)) * 100) / 100;
      } else {
        apportion = Math.round((aportAmount * ((c.idealPercent || 0) / 100)) * 100) / 100;
      }
      return {
        ...c,
        customApportion: apportion
      };
    });
  }

  async function handleAportAmountChange(valStr: string) {
    const num = parseFloat(valStr.replace(',', '.')) || 0;
    const updated = {
      ...portfolio!,
      quantoAportar: num
    };
    setPortfolio(updated);
    await saveInvestments(updated);
  }

  async function handleRecalculate() {
    if (!portfolio) return;
    const rebalancedCategories = calculateAutoRebalance(portfolio.quantoAportar, portfolio.categories);
    const updated = {
      ...portfolio,
      categories: rebalancedCategories
    };
    setPortfolio(updated);
    await saveInvestments(updated);
    showMessage('success', 'Reequilíbrio recalculado com sucesso com base no percentual ideal!');
  }

  async function handleCategoryApportionChange(catId: number, valStr: string) {
    if (!portfolio) return;
    const num = parseFloat(valStr.replace(',', '.')) || 0;
    const updatedCategories = portfolio.categories.map(c => {
      if (c.id === catId) {
        return { ...c, customApportion: num };
      }
      return c;
    });
    const updated = { ...portfolio, categories: updatedCategories };
    setPortfolio(updated);
    await saveInvestments(updated);
  }

  async function handleCategoryIdealChange(catId: number, valStr: string) {
    if (!portfolio) return;
    const num = parseFloat(valStr.replace(',', '.')) || 0;
    const updatedCategories = portfolio.categories.map(c => {
      if (c.id === catId) {
        return { ...c, idealPercent: num };
      }
      return c;
    });
    const updated = { ...portfolio, categories: updatedCategories };
    setPortfolio(updated);
    await saveInvestments(updated);
  }

  async function handleEfetivarAporte() {
    if (!portfolio) return;
    if (totalQuantoColoco <= 0) {
      showMessage('error', 'O valor total a aportar deve ser maior que zero.');
      return;
    }

    const updatedCategories = portfolio.categories.map(c => ({
      ...c,
      currentValue: c.currentValue + (c.customApportion || 0),
      customApportion: 0
    }));

    const newPatrimonio = activePatrimonio + totalQuantoColoco;
    const newAplicado = portfolio.valorAplicado + totalQuantoColoco;

    const updated: InvestmentPortfolio = {
      valorAplicado: newAplicado,
      patrimonioAtual: newPatrimonio,
      quantoAportar: 0,
      categories: updatedCategories
    };

    setPortfolio(updated);
    await saveInvestments(updated);
    showMessage('success', `Aporte de ${formatBRL(totalQuantoColoco)} efetivado com sucesso!`);
  }

  async function handleSaveMetrics() {
    if (!portfolio) return;
    const aplicado = parseFloat(editValorAplicado.replace(',', '.')) || portfolio.valorAplicado;
    const patrimonio = parseFloat(editPatrimonioAtual.replace(',', '.')) || activePatrimonio;

    const updated = {
      ...portfolio,
      valorAplicado: aplicado,
      patrimonioAtual: patrimonio
    };

    setPortfolio(updated);
    await saveInvestments(updated);
    setIsEditingMetrics(false);
    showMessage('success', 'Métricas de investimento atualizadas!');
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCatName.trim()) {
      showMessage('error', 'Digite o nome da categoria.');
      return;
    }
    const val = parseFloat(newCatValue.replace(',', '.')) || 0;
    const ideal = parseFloat(newCatIdeal.replace(',', '.')) || 0;

    const nextId = portfolio!.categories.length > 0 ? Math.max(...portfolio!.categories.map(c => c.id)) + 1 : 1;
    const newCategory: InvestmentCategory = {
      id: nextId,
      name: newCatName.trim(),
      currentValue: val,
      idealPercent: ideal,
      customApportion: 0
    };

    const updatedCategories = [...portfolio!.categories, newCategory];
    const updated = { ...portfolio!, categories: updatedCategories };
    setPortfolio(updated);
    await saveInvestments(updated);

    setNewCatName('');
    setNewCatValue('');
    setNewCatIdeal('');
    setIsAddingCategory(false);
    showMessage('success', `Categoria "${newCategory.name}" criada com sucesso!`);
  }

  async function handleDeleteCategory(catId: number, catName: string) {
    if (!window.confirm(`Tem certeza que deseja excluir a categoria "${catName}"?`)) return;
    const updatedCategories = portfolio!.categories.filter(c => c.id !== catId);
    const updated = { ...portfolio!, categories: updatedCategories };
    setPortfolio(updated);
    await saveInvestments(updated);
    showMessage('success', `Categoria "${catName}" removida.`);
  }

  function startEditingCategory(cat: InvestmentCategory) {
    setEditingCatId(cat.id);
    setEditCatName(cat.name);
    setEditCatValue(cat.currentValue.toString());
    setEditCatIdeal(cat.idealPercent.toString());
  }

  async function handleSaveEditCategory(catId: number) {
    if (!editCatName.trim()) return;
    const val = parseFloat(editCatValue.replace(',', '.')) || 0;
    const ideal = parseFloat(editCatIdeal.replace(',', '.')) || 0;

    const updatedCategories = portfolio!.categories.map(c => {
      if (c.id === catId) {
        return {
          ...c,
          name: editCatName.trim(),
          currentValue: val,
          idealPercent: ideal
        };
      }
      return c;
    });

    const updated = { ...portfolio!, categories: updatedCategories };
    setPortfolio(updated);
    await saveInvestments(updated);
    setEditingCatId(null);
    showMessage('success', 'Categoria atualizada!');
  }

  function showMessage(type: 'success' | 'error', text: string) {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Sub-tabs: Carteira vs Agente de IA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('carteira')}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer ${
              activeSubTab === 'carteira'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            Minha Carteira & Reequilíbrio
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('analise-ia')}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer relative ${
              activeSubTab === 'analise-ia'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Análise de Ativos (IA)</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
              activeSubTab === 'analise-ia'
                ? 'bg-white/20 text-white'
                : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
            }`}>
              CVM & B3
            </span>
          </button>
        </div>

        {activeSubTab === 'carteira' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsInv10ModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Link className="w-3.5 h-3.5" />
              Conectar Investidor 10
            </button>

            <button
              onClick={() => {
                setEditValorAplicado(portfolio.valorAplicado.toString());
                setEditPatrimonioAtual(activePatrimonio.toString());
                setIsEditingMetrics(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Ajustar Globais
            </button>
          </div>
        )}
      </div>

      {activeSubTab === 'analise-ia' ? (
        <AssetAnalyzer />
      ) : (
        <>

      {message && (
        <div className={`p-3.5 rounded-lg text-xs font-semibold flex items-center justify-between border ${
          message.type === 'success' 
            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
            : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800'
        }`}>
          <span>{message.text}</span>
        </div>
      )}

      {/* Edit Overall Metrics Modal / Form */}
      {isEditingMetrics && (
        <div className="p-4 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-xl space-y-3">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Editar Métricas Gerais de Investimento</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Valor Aplicado (R$)</label>
              <input
                type="number"
                step="0.01"
                value={editValorAplicado}
                onChange={e => setEditValorAplicado(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Patrimônio Atual Total (R$)</label>
              <input
                type="number"
                step="0.01"
                value={editPatrimonioAtual}
                onChange={e => setEditPatrimonioAtual(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              onClick={() => setIsEditingMetrics(false)}
              className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={handleSaveMetrics}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
            >
              Salvar Alterações
            </button>
          </div>
        </div>
      )}

      {/* Top Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Valor Aplicado */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5 text-slate-400" /> Valor Aplicado
          </span>
          <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {formatBRL(portfolio.valorAplicado)}
          </p>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Total investido originalmente</span>
        </div>

        {/* Patrimônio Atual */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" /> Patrimônio Atual
          </span>
          <p className="text-lg font-bold text-sky-600 dark:text-sky-400">
            {formatBRL(activePatrimonio)}
          </p>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Soma atual de todas as posições</span>
        </div>

        {/* Ganho de Capital */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
            {ganhoCapital >= 0 ? (
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            )}
            Ganho de Capital
          </span>
          <p className={`text-lg font-bold ${ganhoCapital >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {ganhoCapital >= 0 ? `+${formatBRL(ganhoCapital)}` : formatBRL(ganhoCapital)}
          </p>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Rendimento nominal acumulado</span>
        </div>

        {/* Em Percentual */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <PieChartIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Em Percentual
          </span>
          <p className={`text-lg font-bold ${percentualGanho >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {percentualGanho >= 0 ? `+${formatPercent(percentualGanho)}` : formatPercent(percentualGanho)}
          </p>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Rentabilidade sobre o aplicado</span>
        </div>
      </div>

      {/* Aporte Control Box */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 rounded-xl">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Planejamento do Aporte</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Informe o valor total que deseja aportar e recalcule a distribuição proporcional ideal.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">Quanto vou aportar:</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-medium">R$</span>
                <input
                  type="number"
                  step="0.01"
                  placeholder="1400.00"
                  value={portfolio.quantoAportar || ''}
                  onChange={e => handleAportAmountChange(e.target.value)}
                  className="w-36 pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            <button
              onClick={handleRecalculate}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              title="Calcular sugestão de aporte por categoria"
            >
              <RefreshCw className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              Recalcular Reequilíbrio
            </button>

            <button
              onClick={handleEfetivarAporte}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Efetivar Aporte
            </button>
          </div>
        </div>
      </div>

      {/* Main Table: Rebalance Allocation Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PieChartIcon className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Distribuição por Categoria</h3>
          </div>

          <button
            onClick={() => setIsAddingCategory(prev => !prev)}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Nova Categoria
          </button>
        </div>

        {/* Add Category Form */}
        {isAddingCategory && (
          <form onSubmit={handleAddCategory} className="p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Nome da Categoria</label>
                <input
                  type="text"
                  placeholder="Ex: Internacional, Caixa, Cripto"
                  value={newCatName}
                  onChange={e => setNewCatName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Patrimônio Atual (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={newCatValue}
                  onChange={e => setNewCatValue(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Percentual Ideal (%)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="Ex: 10,0"
                  value={newCatIdeal}
                  onChange={e => setNewCatIdeal(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddingCategory(false)}
                className="px-3 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-xs cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-3 py-1 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Adicionar
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <th className="py-3 px-4">Categoria</th>
                <th className="py-3 px-4">Patrimônio Atual</th>
                <th className="py-3 px-4 text-center">Percentual Atual</th>
                <th className="py-3 px-4 text-center">Percentual Ideal</th>
                <th className="py-3 px-4 text-right">Quanto Coloco (R$)</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-200">
              {portfolio.categories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Nenhuma categoria cadastrada.
                  </td>
                </tr>
              ) : (
                portfolio.categories.map((cat) => {
                  const currentPercent = activePatrimonio > 0 ? (cat.currentValue / activePatrimonio) * 100 : 0;
                  const isEditingThis = editingCatId === cat.id;

                  if (isEditingThis) {
                    return (
                      <tr key={cat.id} className="bg-sky-50/50 dark:bg-sky-950/30">
                        <td className="py-2.5 px-4">
                          <input
                            type="text"
                            value={editCatName}
                            onChange={e => setEditCatName(e.target.value)}
                            className="w-full px-2 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-xs"
                          />
                        </td>
                        <td className="py-2.5 px-4">
                          <input
                            type="number"
                            step="0.01"
                            value={editCatValue}
                            onChange={e => setEditCatValue(e.target.value)}
                            className="w-28 px-2 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-xs"
                          />
                        </td>
                        <td className="py-2.5 px-4 text-center text-slate-400 font-medium">
                          {formatPercent(currentPercent)}
                        </td>
                        <td className="py-2.5 px-4 text-center">
                          <input
                            type="number"
                            step="0.1"
                            value={editCatIdeal}
                            onChange={e => setEditCatIdeal(e.target.value)}
                            className="w-20 px-2 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-xs text-center"
                          />
                        </td>
                        <td className="py-2.5 px-4 text-right font-semibold text-slate-400">
                          {formatBRL(cat.customApportion || 0)}
                        </td>
                        <td className="py-2.5 px-4 text-right space-x-1">
                          <button
                            onClick={() => handleSaveEditCategory(cat.id)}
                            className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 rounded cursor-pointer"
                            title="Salvar"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingCatId(null)}
                            className="p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer"
                            title="Cancelar"
                          >
                            &times;
                          </button>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={cat.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                        {cat.name}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                        {formatBRL(cat.currentValue)}
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-slate-700 dark:text-slate-300">
                        {formatPercent(currentPercent)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center gap-1">
                          <input
                            type="number"
                            step="0.1"
                            value={cat.idealPercent}
                            onChange={e => handleCategoryIdealChange(cat.id, e.target.value)}
                            className="w-16 px-1.5 py-0.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs text-center font-semibold text-slate-800 dark:text-slate-200"
                          />
                          <span className="text-[11px] text-slate-400 font-medium">%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <span className="text-[11px] text-slate-400 font-medium">R$</span>
                          <input
                            type="number"
                            step="0.01"
                            value={cat.customApportion !== undefined && cat.customApportion !== null ? cat.customApportion : 0}
                            onChange={e => handleCategoryApportionChange(cat.id, e.target.value)}
                            className={`w-28 px-2 py-1 border rounded text-xs text-right font-bold transition-all ${
                              (cat.customApportion || 0) > 0
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1">
                        <button
                          onClick={() => startEditingCategory(cat)}
                          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors cursor-pointer"
                          title="Editar"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded transition-colors cursor-pointer"
                          title="Excluir"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

            {/* Total Summary Footer */}
            <tfoot className="bg-slate-100/80 dark:bg-slate-800/80 font-bold text-xs text-slate-900 dark:text-slate-100 border-t-2 border-slate-200 dark:border-slate-700">
              <tr>
                <td className="py-3 px-4">TOTAL</td>
                <td className="py-3 px-4">{formatBRL(activePatrimonio)}</td>
                <td className="py-3 px-4 text-center">{formatPercent(totalCurrentPercent)}</td>
                <td className="py-3 px-4 text-center">
                  <span className={`px-2 py-0.5 rounded-md text-[11px] ${
                    Math.abs(totalIdealPercent - 100) < 0.1 
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300' 
                      : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                  }`}>
                    {formatPercent(totalIdealPercent)}
                  </span>
                </td>
                <td className="py-3 px-4 text-right text-emerald-700 dark:text-emerald-300 font-extrabold text-sm">
                  {formatBRL(totalQuantoColoco)}
                </td>
                <td className="py-3 px-4"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Visual Rebalance Comparison Bars */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
          <PieChartIcon className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Comparativo Visual: Percentual Atual vs Ideal</h3>
        </div>

        <div className="space-y-3">
          {portfolio.categories.map((cat) => {
            const currentPct = activePatrimonio > 0 ? (cat.currentValue / activePatrimonio) * 100 : 0;
            const idealPct = cat.idealPercent || 0;
            const diff = currentPct - idealPct;

            return (
              <div key={cat.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{cat.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 dark:text-slate-400">
                      Atual: <strong className="text-slate-800 dark:text-slate-200">{formatPercent(currentPct)}</strong>
                    </span>
                    <span className="text-slate-400 dark:text-slate-500">|</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      Ideal: <strong className="text-sky-600 dark:text-sky-400">{formatPercent(idealPct)}</strong>
                    </span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                      diff > 0.5 
                        ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300' 
                        : diff < -0.5 
                          ? 'bg-sky-100 dark:bg-sky-950/80 text-sky-800 dark:text-sky-300' 
                          : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300'
                    }`}>
                      {diff > 0.5 ? `+${formatPercent(diff)} (Acima)` : diff < -0.5 ? `${formatPercent(diff)} (Abaixo)` : 'Equilibrado'}
                    </span>
                  </div>
                </div>

                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                  {/* Current Bar */}
                  <div 
                    className="h-full bg-sky-500 transition-all" 
                    style={{ width: `${Math.min(100, currentPct)}%` }} 
                    title={`Atual: ${formatPercent(currentPct)}`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-xs text-slate-500 dark:text-slate-400 flex items-start gap-2">
          <Info className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
          <p>
            O objetivo do reequilíbrio por aportes é direcionar seus novos investimentos para as categorias com porcentagem abaixo do ideal, aproximando sua carteira das metas sem a necessidade de vender ativos.
          </p>
        </div>
      </div>
      </>
      )}

      {/* Investidor 10 Modal */}
      {isInv10ModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-2xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 rounded-xl">
                  <Link className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    Conexão Investidor 10
                    <span className="text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full">
                      Sincronização
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Informe os valores da sua carteira no Investidor 10 para sincronizar.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsInv10ModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Preenchimento manual */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Valores da carteira
              </span>
              <button
                type="button"
                onClick={handleLoadSampleInvestidor10}
                className="text-xs text-sky-600 dark:text-sky-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                Carregar Exemplo (R$ 13,5k)
              </button>
            </div>

            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Valor Aplicado / Investido (R$):
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: 12.876,77"
                      value={importAplicado}
                      onChange={e => setImportAplicado(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Patrimônio Total Atual (R$):
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: 13.597,85"
                      value={importPatrimonio}
                      onChange={e => setImportPatrimonio(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Lista de Categorias (Nome | Valor Atual | % Ideal):
                  </label>
                  <textarea
                    rows={4}
                    placeholder={`Exemplo (uma por linha):\nAções\t3513,68\t30,0\nFIIs\t4589,27\t35,0\nETFs\t2266,76\t15,0\nBDRs\t1706,53\t10,0\nRenda Fixa\t995,36\t5,0\nCripto\t526,25\t5,0`}
                    value={importText}
                    onChange={e => setImportText(e.target.value)}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
            </div>

            {/* LIVE PREVIEW & VALIDATION CARD */}
            {previewData && (
              <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 rounded-xl space-y-3 animate-in fade-in duration-200">
                <div className="flex items-center justify-between border-b border-emerald-200/60 dark:border-emerald-800/60 pb-2">
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Resultado Validado para Sincronização
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded-full">
                    Sincronização Pronta
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-emerald-100 dark:border-emerald-900/40">
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400 font-medium">Patrimônio Total</span>
                    <strong className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {formatBRL(previewData.patrimonio)}
                    </strong>
                  </div>

                  <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-emerald-100 dark:border-emerald-900/40">
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400 font-medium">Valor Aplicado</span>
                    <strong className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {formatBRL(previewData.valorInvestido)}
                    </strong>
                  </div>

                  <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-emerald-100 dark:border-emerald-900/40">
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400 font-medium">Ganho de Capital</span>
                    <strong className={`text-sm font-bold ${previewData.ganhoCapital >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {previewData.ganhoCapital >= 0 ? '+' : ''}{formatBRL(previewData.ganhoCapital)}
                    </strong>
                  </div>
                </div>

                {previewData.categories && previewData.categories.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-emerald-200/60 dark:border-emerald-800/60">
                    <span className="text-[11px] font-bold text-emerald-900 dark:text-emerald-200 block">
                      Categorias Detectadas ({previewData.categories.length}):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {previewData.categories.map((c, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-medium bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 px-2.5 py-1 rounded-md flex items-center gap-1 shadow-2xs"
                        >
                          <strong className="font-semibold text-slate-800 dark:text-slate-200">{c.name}:</strong>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">{formatBRL(c.currentValue)}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Sincronização segura via local persistent state
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsInv10ModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleImportInvestidor10}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Confirmar e Sincronizar Carteira
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
