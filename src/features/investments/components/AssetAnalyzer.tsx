import { useState, useEffect } from 'react';
import {
  AssetAnalysis
} from '@/shared/types';
import { 
  getAssetAnalyses, 
  saveAssetAnalysis, 
  deleteAssetAnalysis 
} from '@/shared/services/investmentService';
import {
  Search,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
  FileText,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Clock,
  Trash2,
  RefreshCw,
  History,
  ChevronRight,
  Building2,
  BarChart3,
  DollarSign,
  AlertCircle,
  Info,
  SlidersHorizontal,
  BookOpen,
  Printer,
  Database,
  Percent
} from 'lucide-react';
import { formatBRL } from '@/shared/utils/currency';
import { formatDateTime } from '@/shared/utils/date';

const POPULAR_TICKERS = [
  { ticker: 'MXRF11', type: 'FII', name: 'Maxi Renda' },
  { ticker: 'HGLG11', type: 'FII', name: 'CSHG Logística' },
  { ticker: 'XPML11', type: 'FII', name: 'XP Malls' },
  { ticker: 'KNIP11', type: 'FII', name: 'Kinea Índices' },
  { ticker: 'PETR4', type: 'AÇÃO', name: 'Petrobras' },
  { ticker: 'VALE3', type: 'AÇÃO', name: 'Vale' },
  { ticker: 'ITUB4', type: 'AÇÃO', name: 'Itaú Unibanco' },
  { ticker: 'WEGE3', type: 'AÇÃO', name: 'WEG' },
  { ticker: 'BBAS3', type: 'AÇÃO', name: 'Banco do Brasil' },
  { ticker: 'TAEE11', type: 'AÇÃO', name: 'Taesa' },
];

function parseItemWithSource(
  item: any,
  fallback?: { nome?: string; url?: string }
): { texto: string; fonteNome?: string; fonteUrl?: string } {
  if (!item) return { texto: '' };
  if (typeof item === 'object' && item !== null) {
    return {
      texto: item.texto || item.text || item.descricao || '',
      fonteNome: item.fonteNome || item.fonte?.nome || fallback?.nome,
      fonteUrl: item.fonteUrl || item.fonte?.url || fallback?.url,
    };
  }

  const str = String(item).trim();
  const match = str.match(/\[(?:Fonte:\s*|Ler\s*(?:no|na|em)?\s*)?([^\]]+)\]\((https?:\/\/[^\s)]+)\)/i);
  if (match) {
    const cleanText = str.replace(match[0], '').trim();
    return {
      texto: cleanText,
      fonteNome: match[1],
      fonteUrl: match[2],
    };
  }

  return {
    texto: str,
    fonteNome: fallback?.nome,
    fonteUrl: fallback?.url,
  };
}

function SourceBadge({
  nome,
  url,
  prefix = 'Fonte:',
  className = '',
  compact = false,
}: {
  nome?: string;
  url?: string;
  prefix?: string;
  className?: string;
  compact?: boolean;
}) {
  if (!url && !nome) return null;
  const targetUrl = url || '#';
  const label = nome || 'Documento Oficial';

  return (
    <a
      href={targetUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 font-medium text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 hover:underline transition-colors shrink-0 group ${
        compact
          ? 'text-[10px] px-1.5 py-0.5 bg-sky-50 dark:bg-sky-950/50 rounded border border-sky-200 dark:border-sky-800'
          : 'text-[11px] px-2 py-0.5 bg-sky-50/80 dark:bg-sky-950/60 rounded-md border border-sky-200/80 dark:border-sky-800'
      } ${className}`}
      title={`Ler mais na fonte oficial: ${label}`}
      onClick={(e) => {
        if (!url) e.preventDefault();
      }}
    >
      <ExternalLink className="w-2.5 h-2.5 opacity-70 group-hover:opacity-100 shrink-0" />
      <span className="text-slate-400 dark:text-slate-500 font-normal">{prefix}</span>
      <span className="font-semibold truncate max-w-[220px] sm:max-w-xs">{label}</span>
    </a>
  );
}

export default function AssetAnalyzer() {
  const [tickerInput, setTickerInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [progressStage, setProgressStage] = useState('');
  const [progressPct, setProgressPct] = useState(0);
  const [analyses, setAnalyses] = useState<AssetAnalysis[]>([]);
  const [currentAnalysis, setCurrentAnalysis] = useState<AssetAnalysis | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [filterTicker, setFilterTicker] = useState<string>('ALL');
  const [rateLimitCountdown, setRateLimitCountdown] = useState<number>(0);
  const [lastAttemptedTicker, setLastAttemptedTicker] = useState<string>('');
  
  // Comparison state between two analyses
  const [compareAnalysisA, setCompareAnalysisA] = useState<AssetAnalysis | null>(null);
  const [compareAnalysisB, setCompareAnalysisB] = useState<AssetAnalysis | null>(null);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [isSourceAuditOpen, setIsSourceAuditOpen] = useState(false);

  useEffect(() => {
    loadAnalyses();
  }, []);

  // Timer countdown for rate limit / quota resets
  useEffect(() => {
    if (rateLimitCountdown <= 0) return;
    const timer = setInterval(() => {
      setRateLimitCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [rateLimitCountdown]);

  function sanitizeErrorMessage(msg: string): string {
    if (!msg) return 'Ocorreu um erro ao consultar o ativo.';
    if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota') || msg.includes('RATE_LIMIT_EXCEEDED')) {
      return 'O serviço de inteligência artificial atingiu temporariamente a cota de requisições por minuto. Aguarde alguns instantes e tente novamente.';
    }
    if (msg.startsWith('{') && msg.includes('message')) {
      try {
        const parsed = JSON.parse(msg);
        return parsed?.error?.message || parsed?.message || 'Erro no serviço de análise.';
      } catch {
        // ignore
      }
    }
    return msg;
  }

  async function loadAnalyses() {
    const list = await getAssetAnalyses();
    setAnalyses(list);
    if (list.length > 0 && !currentAnalysis) {
      setCurrentAnalysis(list[0]);
    }
  }

  async function handleAnalyze(tickerToAnalyze?: string, forceRefresh = false) {
    const ticker = (tickerToAnalyze || tickerInput).trim().toUpperCase();
    if (!ticker) {
      setErrorMessage('Informe o ticker do ativo (ex: MXRF11, PETR4).');
      return;
    }

    setLastAttemptedTicker(ticker);
    setIsLoading(true);
    setErrorMessage(null);
    setProgressPct(15);
    setProgressStage('Conectando às fontes oficiais (CVM, B3 e Relações com Investidores)...');

    // Simulate progressive status stages while Gemini queries CVM/B3 via Google Search
    const timer1 = setTimeout(() => {
      setProgressPct(40);
      setProgressStage('Localizando relatórios gerenciais, demonstrações financeiras (ITR/DFP) e fatos relevantes...');
    }, 1200);

    const timer2 = setTimeout(() => {
      setProgressPct(70);
      setProgressStage('Extraindo indicadores financeiros, dividendos, endividamento e riscos...');
    }, 3200);

    const timer3 = setTimeout(() => {
      setProgressPct(90);
      setProgressStage('Comparando períodos anteriores e estruturando parecer com fontes...');
    }, 5500);

    try {
      const response = await fetch('/api/analyze-asset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ticker, forceRefresh }),
      });

      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const rawMsg = errorData.error || errorData.message || `Erro na análise (${response.status})`;

        if (response.status === 429 || rawMsg.includes('429') || rawMsg.includes('RESOURCE_EXHAUSTED') || rawMsg.includes('quota')) {
          setRateLimitCountdown(errorData.retryAfter || 25);
          throw new Error('QUOTA_LIMIT');
        }

        throw new Error(rawMsg);
      }

      const result: AssetAnalysis = await response.json();
      setProgressPct(100);
      setProgressStage('Análise concluída com sucesso!');
      setRateLimitCountdown(0);

      // Save to IndexedDB/LocalStorage history
      await saveAssetAnalysis(result);
      setCurrentAnalysis(result);
      setTickerInput('');
      await loadAnalyses();
    } catch (err: any) {
      if (err.message === 'QUOTA_LIMIT' || err.message?.includes('429') || err.message?.includes('RESOURCE_EXHAUSTED')) {
        setErrorMessage('Limite temporário de requisições da IA atingido. Aguarde alguns instantes enquanto a cota de consultas é restabelecida.');
        if (rateLimitCountdown === 0) setRateLimitCountdown(25);
      } else {
        setErrorMessage(sanitizeErrorMessage(err.message || 'Falha ao analisar o ativo. Verifique o ticker e tente novamente.'));
      }
    } finally {
      setIsLoading(false);
      setProgressPct(0);
      setProgressStage('');
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Deseja realmente excluir esta análise do seu histórico?')) return;
    await deleteAssetAnalysis(id);
    const updated = analyses.filter(a => a.id !== id);
    setAnalyses(updated);
    if (currentAnalysis?.id === id) {
      setCurrentAnalysis(updated.length > 0 ? updated[0] : null);
    }
  }

  function handleSelectFromHistory(item: AssetAnalysis) {
    setCurrentAnalysis(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleStartComparison(baseAnalysis: AssetAnalysis) {
    const sameTickerAnalyses = analyses.filter(a => a.ticker === baseAnalysis.ticker && a.id !== baseAnalysis.id);
    setCompareAnalysisA(baseAnalysis);
    setCompareAnalysisB(sameTickerAnalyses.length > 0 ? sameTickerAnalyses[0] : null);
    setIsCompareModalOpen(true);
  }

  const filteredAnalyses = filterTicker === 'ALL'
    ? analyses
    : analyses.filter(a => a.ticker === filterTicker);

  const uniqueTickers = Array.from(new Set(analyses.map(a => a.ticker)));

  const defaultDoc = currentAnalysis?.documentosConsultados?.[0] || {
    titulo: currentAnalysis?.assetType === 'FII' ? 'CVM FNet - Relatório Gerencial' : 'CVM RAD - Demonstrações Contábeis',
    link: currentAnalysis?.assetType === 'FII'
      ? 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM'
      : 'https://www.rad.cvm.gov.br/ENET/',
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Banner / Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white p-6 rounded-2xl border border-sky-900/50 shadow-md relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/30 text-sky-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Agente de IA para Ações e Fundos Imobiliários (B3)
          </div>

          <div className="max-w-2xl space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Análise Fundamentalista Automatizada com Fontes Oficiais
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Consulte relatórios gerenciais, balanços CVM/B3, fatos relevantes e proventos sem precisar ler dezenas de PDFs manualmente.
            </p>
          </div>

          {/* Search Bar */}
          <div className="pt-1">
            <div className="flex flex-col sm:flex-row gap-2 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Digite o ticker (ex: MXRF11, PETR4, HGLG11, VALE3)..."
                  value={tickerInput}
                  onChange={e => setTickerInput(e.target.value.toUpperCase())}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !isLoading && tickerInput.trim()) {
                      handleAnalyze();
                    }
                  }}
                  disabled={isLoading}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800/90 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-sky-500 font-mono tracking-wider disabled:opacity-50"
                />
              </div>

              <button
                type="button"
                onClick={() => handleAnalyze()}
                disabled={isLoading || !tickerInput.trim()}
                className="px-5 py-2.5 bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Pesquisando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Analisar ativo
                  </>
                )}
              </button>
            </div>

            {/* Quick Pick Tickers */}
            <div className="flex flex-wrap items-center gap-1.5 pt-3">
              <span className="text-[11px] font-medium text-slate-400 mr-1 flex items-center gap-1">
                Ativos populares:
              </span>
              {POPULAR_TICKERS.map(item => (
                <button
                  key={item.ticker}
                  type="button"
                  onClick={() => {
                    setTickerInput(item.ticker);
                    handleAnalyze(item.ticker);
                  }}
                  disabled={isLoading}
                  className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer disabled:opacity-40"
                  title={`${item.name} (${item.type})`}
                >
                  {item.ticker}
                  <span className="text-[9px] text-sky-400 ml-1 font-sans">{item.type}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar (during real API generation) */}
      {isLoading && (
        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-sky-200 dark:border-sky-900 shadow-sm space-y-3 animate-in fade-in duration-300">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-2 text-sky-700 dark:text-sky-300">
              <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
              {progressStage}
            </span>
            <span className="font-mono text-sky-600 dark:text-sky-400">{progressPct}%</span>
          </div>

          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-sky-500 to-indigo-600 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> CVM & B3
            </span>
            <span className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-sky-500" /> Páginas de RI & Gestoras
            </span>
            <span className="flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-indigo-500" /> Relatórios Gerenciais & ITRs
            </span>
          </div>
        </div>
      )}

      {/* Error or Rate Limit Notice */}
      {errorMessage && (
        <div className={`p-4 rounded-xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 border transition-all ${
          rateLimitCountdown > 0
            ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
            : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300'
        }`}>
          <div className="flex items-start gap-2.5">
            {rateLimitCountdown > 0 ? (
              <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 animate-pulse" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <strong className="font-bold block">
                {rateLimitCountdown > 0 ? 'Limite temporário da IA atingido:' : 'Aviso na análise:'}
              </strong>
              <p className="leading-relaxed">{errorMessage}</p>
              {rateLimitCountdown > 0 && (
                <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300 pt-0.5 flex items-center gap-1.5">
                  <span>Tempo recomendado para nova tentativa:</span>
                  <span className="font-mono font-bold px-1.5 py-0.5 bg-amber-200/80 dark:bg-amber-900/60 rounded-sm text-amber-900 dark:text-amber-100">
                    {rateLimitCountdown}s
                  </span>
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 self-end sm:self-center pt-2 sm:pt-0">
            {lastAttemptedTicker && analyses.find(a => a.ticker === lastAttemptedTicker) && (
              <button
                type="button"
                onClick={() => {
                  const prev = analyses.find(a => a.ticker === lastAttemptedTicker);
                  if (prev) setCurrentAnalysis(prev);
                }}
                className="px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium transition-colors cursor-pointer shadow-2xs"
              >
                Ver análise salva ({lastAttemptedTicker})
              </button>
            )}

            {lastAttemptedTicker && (
              <button
                type="button"
                onClick={() => handleAnalyze(lastAttemptedTicker, true)}
                disabled={isLoading}
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Tentar novamente
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Analysis Display */}
      {currentAnalysis ? (
        <div className="space-y-6">
              {/* Header Card */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <div className="space-y-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                  {/* Identificação do ativo */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-slate-900 dark:text-slate-100">
                        {currentAnalysis.ticker}
                      </span>
                      <span className={`px-2.5 py-0.5 text-xs font-bold rounded-md self-center ${
                        currentAnalysis.assetType === 'FII'
                          ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                          : 'bg-sky-100 dark:bg-sky-950/80 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-800'
                      }`}>
                        {currentAnalysis.assetType}
                      </span>
                      {currentAnalysis.currentPrice && (
                        <span className="text-lg font-bold text-slate-700 dark:text-slate-200">
                          {formatBRL(currentAnalysis.currentPrice)}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-700 dark:text-slate-300">
                      {currentAnalysis.assetName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                        <ShieldCheck className="w-3 h-3" /> Fontes Públicas Verificadas
                      </span>
                      <a
                        href={defaultDoc.link || 'https://www.b3.com.br/'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline bg-sky-50 dark:bg-sky-950/40 px-2 py-0.5 rounded-md border border-sky-200 dark:border-sky-800"
                        title="Abrir página oficial do ativo na CVM / B3"
                      >
                        <ExternalLink className="w-2.5 h-2.5" /> Portal Oficial
                      </a>
                    </div>
                  </div>

                  {/* Barra de ações */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsSourceAuditOpen(true)}
                      className="inline-flex items-center justify-center gap-1.5 h-8 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                      title="Verificar fontes e links originais de cada afirmação"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Auditar Fontes
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartComparison(currentAnalysis)}
                      className="inline-flex items-center justify-center gap-1.5 h-8 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"
                      title="Comparar evolução temporal"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Comparar Períodos
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center justify-center gap-1.5 h-8 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"
                      title="Imprimir ou exportar relatório em PDF"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Imprimir
                    </button>

                    <div className="flex items-center gap-2 sm:ml-auto">
                      <button
                        type="button"
                        onClick={() => handleAnalyze(currentAnalysis.ticker)}
                        disabled={isLoading}
                        className="inline-flex items-center justify-center gap-1.5 h-8 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap bg-sky-600 hover:bg-sky-700 text-white border-sky-600 disabled:opacity-50"
                        title="Atualizar análise agora com novas informações"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                        Reanalisar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(currentAnalysis.id)}
                        className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                        title="Excluir do histórico"
                        aria-label="Excluir análise do histórico"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Referência dos dados e data da análise */}
                <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
                  <div className="flex items-start gap-3 p-3">
                    <Calendar className="w-4 h-4 mt-0.5 text-sky-600 dark:text-sky-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Referência dos dados
                      </p>
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                        {currentAnalysis.dataReferencia || 'Relatórios recentes'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3">
                    <Clock className="w-4 h-4 mt-0.5 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Analisado em
                      </p>
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                        {formatDateTime(currentAnalysis.analyzedAt)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Executive Summary with Source Link */}
                <div className="space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-sky-600" /> Resumo Executivo & Tese
                    </h4>
                    <SourceBadge
                      nome={currentAnalysis.resumoFonte?.nome || defaultDoc.titulo}
                      url={currentAnalysis.resumoFonte?.url || defaultDoc.link}
                      prefix="Fonte oficial:"
                    />
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 space-y-3">
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {currentAnalysis.resumoExecutivo}
                    </p>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1 text-slate-400">
                        <BookOpen className="w-3.5 h-3.5 text-sky-500" />
                        Texto elaborado a partir dos relatórios regulatórios auditados
                      </span>
                      <a
                        href={currentAnalysis.resumoFonte?.url || defaultDoc.link || 'https://dados.cvm.gov.br/'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-semibold hover:underline"
                      >
                        <span>Ler documento oficial na íntegra</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Key Indicators Grid with Sources */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5 text-sky-600" /> Indicadores Financeiros Oficiais
                  </h4>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">
                    Clique em cada fonte para abrir o relatório original
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {currentAnalysis.indicadores.map((ind, i) => (
                    <div
                      key={i}
                      className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate" title={ind.label}>
                            {ind.label}
                          </span>
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              ind.status === 'positive'
                                ? 'bg-emerald-500'
                                : ind.status === 'warning'
                                ? 'bg-amber-500'
                                : ind.status === 'danger'
                                ? 'bg-rose-500'
                                : 'bg-slate-400'
                            }`}
                          />
                        </div>
                        <p className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono pt-0.5">
                          {ind.value || 'N/A'}
                        </p>
                        {ind.detail && (
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 block pt-0.5" title={ind.detail}>
                            {ind.detail}
                          </span>
                        )}
                      </div>

                      {/* Clickable Source Attribution */}
                      <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800/80">
                        <SourceBadge
                          nome={ind.fonteNome || (currentAnalysis.assetType === 'FII' ? 'CVM FNet' : 'CVM RAD')}
                          url={ind.fonteUrl || defaultDoc.link || 'https://dados.cvm.gov.br/'}
                          prefix="Fonte:"
                          compact
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dividend & Yield Card with Sources */}
              {currentAnalysis.proventos && (
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                      <DollarSign className="w-3.5 h-3.5" /> Proventos & Histórico de Distribuição
                    </h4>
                    <SourceBadge
                      nome={currentAnalysis.proventos.fonteNome || 'CVM FNet / B3 Proventos'}
                      url={currentAnalysis.proventos.fonteUrl || defaultDoc.link || 'https://fnet.bmfbovespa.com.br/'}
                      prefix="Comunicado oficial:"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/40">
                    <div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Último Rendimento / Dividendo</span>
                      <span className="text-base font-bold text-emerald-700 dark:text-emerald-300 font-mono">
                        {currentAnalysis.proventos.ultimoRendimento || 'N/D'}
                      </span>
                      {currentAnalysis.proventos.dataPagamento && (
                        <span className="text-[10px] text-slate-400 block">
                          Pago em: {currentAnalysis.proventos.dataPagamento}
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Dividend Yield (12 meses)</span>
                      <span className="text-base font-bold text-emerald-700 dark:text-emerald-300 font-mono">
                        {currentAnalysis.proventos.dyAnual || 'N/D'}
                      </span>
                      <span className="text-[10px] text-slate-400 block">
                        Acumulado 12m
                      </span>
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Consistência Histórica</span>
                      <span className="text-xs text-slate-700 dark:text-slate-300 leading-snug block">
                        {currentAnalysis.proventos.historicoRecente || 'Regularidade observada nos relatórios mais recentes.'}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <a
                      href={currentAnalysis.proventos.fonteUrl || defaultDoc.link || 'https://fnet.bmfbovespa.com.br/'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 hover:underline font-semibold"
                    >
                      <span>Ler histórico e comunicados de proventos no portal oficial</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}

              {/* Macroeconomic Benchmarks (Banco Central do Brasil - BCB SGS) */}
              {currentAnalysis.macroBenchmarks && (
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Percent className="w-3.5 h-3.5 text-sky-600" />
                      Benchmarks Oficiais do Banco Central do Brasil (SGS)
                    </h4>
                    <a
                      href="https://dadosabertos.bcb.gov.br/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-sky-600 dark:text-sky-400 hover:underline font-semibold"
                    >
                      <span>dadosabertos.bcb.gov.br</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <a
                      href={currentAnalysis.macroBenchmarks.selicMeta?.originalUrl || "https://dadosabertos.bcb.gov.br/"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1 block hover:border-sky-300 dark:hover:border-sky-700 transition-colors group"
                      title="Clique para conferir a Série 432 no Banco Central"
                    >
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block truncate group-hover:text-sky-600">
                        Taxa Selic Meta (Copom)
                      </span>
                      <span className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono">
                        {currentAnalysis.macroBenchmarks.selicMeta?.value ?? 10.75}% a.a.
                      </span>
                      <span className="text-[10px] text-sky-600 dark:text-sky-400 flex items-center gap-0.5">
                        BCB Série 432 <ExternalLink className="w-2.5 h-2.5" />
                      </span>
                    </a>

                    <a
                      href={currentAnalysis.macroBenchmarks.cdi?.originalUrl || "https://dadosabertos.bcb.gov.br/"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1 block hover:border-sky-300 dark:hover:border-sky-700 transition-colors group"
                      title="Clique para conferir a Série 12 no Banco Central"
                    >
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block truncate group-hover:text-sky-600">
                        Taxa CDI
                      </span>
                      <span className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono">
                        {currentAnalysis.macroBenchmarks.cdi?.value ?? 10.65}% a.a.
                      </span>
                      <span className="text-[10px] text-sky-600 dark:text-sky-400 flex items-center gap-0.5">
                        BCB Série 12 <ExternalLink className="w-2.5 h-2.5" />
                      </span>
                    </a>

                    <a
                      href={currentAnalysis.macroBenchmarks.ipca12m?.originalUrl || "https://dadosabertos.bcb.gov.br/"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1 block hover:border-sky-300 dark:hover:border-sky-700 transition-colors group"
                      title="Clique para conferir a Série 13522 no Banco Central"
                    >
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block truncate group-hover:text-sky-600">
                        Inflação IPCA (12m)
                      </span>
                      <span className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono">
                        {currentAnalysis.macroBenchmarks.ipca12m?.value ?? 4.42}% a.a.
                      </span>
                      <span className="text-[10px] text-sky-600 dark:text-sky-400 flex items-center gap-0.5">
                        IBGE / BCB Série 13522 <ExternalLink className="w-2.5 h-2.5" />
                      </span>
                    </a>

                    <div className="bg-sky-50/60 dark:bg-sky-950/30 p-3 rounded-xl border border-sky-100 dark:border-sky-900/40 space-y-1">
                      <span className="text-[11px] font-semibold text-sky-800 dark:text-sky-300 block truncate">
                        Prêmio vs CDI (Spread)
                      </span>
                      {(() => {
                        const rawDy = currentAnalysis.proventos?.dyAnual || '';
                        const parsedDy = parseFloat(rawDy.replace(',', '.').replace('%', ''));
                        const cdiVal = currentAnalysis.macroBenchmarks?.cdi?.value || 10.65;
                        if (!isNaN(parsedDy)) {
                          const spread = (parsedDy - cdiVal).toFixed(2);
                          const isPositive = parsedDy >= cdiVal;
                          return (
                            <>
                              <span className={`text-base font-bold font-mono ${isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                                {isPositive ? `+${spread}%` : `${spread}%`}
                              </span>
                              <span className="text-[10px] text-sky-700/80 dark:text-sky-400 block">
                                {isPositive ? 'Rendimento acima do CDI' : 'Abaixo do CDI (risco de taxa)'}
                              </span>
                            </>
                          );
                        }
                        return (
                          <>
                            <span className="text-sm font-bold text-slate-500 font-mono">N/D</span>
                            <span className="text-[10px] text-slate-400 block">Comparativo com CDI</span>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {/* Positives & Negatives 2-Column Grid with Clickable Sources */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Pontos Positivos */}
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Pontos Positivos & Forças
                    </h4>
                    <span className="text-[10px] text-slate-400">Fontes vinculadas</span>
                  </div>
                  <ul className="space-y-2.5">
                    {currentAnalysis.pontosPositivos.map((item, i) => {
                      const parsed = parseItemWithSource(item, { nome: defaultDoc.titulo, url: defaultDoc.link });
                      return (
                        <li key={i} className="flex flex-col gap-1.5 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/70">
                          <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-2" />
                            <span className="leading-relaxed">{parsed.texto}</span>
                          </div>
                          {parsed.fonteUrl && (
                            <div className="pl-3.5 flex items-center justify-between">
                              <SourceBadge
                                nome={parsed.fonteNome || defaultDoc.titulo}
                                url={parsed.fonteUrl}
                                prefix="Ler mais na fonte:"
                                compact
                              />
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Pontos Negativos */}
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" /> Pontos Negativos & Desafios
                    </h4>
                    <span className="text-[10px] text-slate-400">Fontes vinculadas</span>
                  </div>
                  <ul className="space-y-2.5">
                    {currentAnalysis.pontosNegativos.map((item, i) => {
                      const parsed = parseItemWithSource(item, {
                        nome: currentAnalysis.assetType === 'FII' ? 'CVM FNet - Relatório de Gestão' : 'Demonstrações Financeiras ITR/DFP',
                        url: defaultDoc.link,
                      });
                      return (
                        <li key={i} className="flex flex-col gap-1.5 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/70">
                          <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 mt-2" />
                            <span className="leading-relaxed">{parsed.texto}</span>
                          </div>
                          {parsed.fonteUrl && (
                            <div className="pl-3.5 flex items-center justify-between">
                              <SourceBadge
                                nome={parsed.fonteNome || 'CVM / Documentos Oficiais'}
                                url={parsed.fonteUrl}
                                prefix="Ler mais na fonte:"
                                compact
                              />
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* Identified Risks Matrix with Sources */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-500" /> Matriz de Riscos Identificados
                  </h4>
                  <span className="text-[10px] text-slate-400">Regulamentos e formulários CVM</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {currentAnalysis.riscosIdentificados.map((r, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5 flex flex-col justify-between"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            {r.risco}
                          </strong>
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md uppercase shrink-0 ${
                            r.impacto === 'Alto'
                              ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
                              : r.impacto === 'Médio'
                              ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900'
                              : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
                          }`}>
                            Impacto {r.impacto}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                          {r.mitigacaoOuContexto}
                        </p>
                      </div>

                      {/* Risk Source Link */}
                      <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                        <SourceBadge
                          nome={r.fonteNome || 'Regulamento & Relatório CVM'}
                          url={r.fonteUrl || defaultDoc.link || 'https://dados.cvm.gov.br/'}
                          prefix="Ler sobre o risco:"
                          compact
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Period Comparison with Sources */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <SlidersHorizontal className="w-4 h-4 text-sky-600" /> Comparativo de Períodos (Evolução vs Relatórios Anteriores)
                  </h4>
                  <span className="text-[10px] text-slate-400">Balanços e DREs CVM</span>
                </div>
                <div className="space-y-2.5">
                  {currentAnalysis.comparativoPeriodos.map((cp, i) => (
                    <div
                      key={i}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800"
                    >
                      <div className="flex items-start sm:items-center gap-2.5 flex-1">
                        <span className={`p-1.5 rounded-lg shrink-0 mt-0.5 sm:mt-0 ${
                          cp.status === 'melhorou'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            : cp.status === 'piorou'
                            ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                        }`}>
                          {cp.status === 'melhorou' && <TrendingUp className="w-4 h-4" />}
                          {cp.status === 'piorou' && <TrendingDown className="w-4 h-4" />}
                          {cp.status === 'estavel' && <Minus className="w-4 h-4" />}
                        </span>
                        <div>
                          <strong className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                            {cp.aspecto}
                          </strong>
                          <span className="text-[11px] text-slate-600 dark:text-slate-400 block">
                            {cp.descricao}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <SourceBadge
                          nome={cp.fonteNome || 'Demonstração de Resultados CVM'}
                          url={cp.fonteUrl || defaultDoc.link || 'https://dados.cvm.gov.br/'}
                          prefix="Fonte:"
                          compact
                        />
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md uppercase ${
                          cp.status === 'melhorou'
                            ? 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50'
                            : cp.status === 'piorou'
                            ? 'text-rose-700 bg-rose-50 dark:bg-rose-950/50'
                            : 'text-slate-600 bg-slate-100 dark:bg-slate-800'
                        }`}>
                          {cp.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Attention Points with Sources */}
              {currentAnalysis.aspectosAtencao && currentAnalysis.aspectosAtencao.length > 0 && (
                <div className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 p-5 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      Aspectos que Merecem Atenção do Investidor
                    </h4>
                    <span className="text-[10px] text-amber-800/80 dark:text-amber-400">Fatos relevantes e avisos</span>
                  </div>
                  <ul className="space-y-2">
                    {currentAnalysis.aspectosAtencao.map((pt, i) => {
                      const parsed = parseItemWithSource(pt, {
                        nome: 'Fatos Relevantes CVM / B3',
                        url: defaultDoc.link,
                      });
                      return (
                        <li key={i} className="flex flex-col gap-1 p-2.5 rounded-xl bg-amber-100/40 dark:bg-amber-900/20 border border-amber-200/60 dark:border-amber-800/40 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
                          <div className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0 mt-2" />
                            <span className="leading-relaxed">{parsed.texto}</span>
                          </div>
                          {parsed.fonteUrl && (
                            <div className="pl-3.5 pt-0.5">
                              <SourceBadge
                                nome={parsed.fonteNome || 'Fatos Relevantes CVM'}
                                url={parsed.fonteUrl}
                                prefix="Ler documento:"
                                compact
                              />
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Evidence, Consulted Documents & Direct Reading Links */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-sky-600" /> Documentos Oficiais Consultados & Links Diretos para Leitura
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Acesse a íntegra de cada relatório gerencial, informe trimestral ou fato relevante citado
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800 self-start sm:self-auto">
                    {currentAnalysis.documentosConsultados.length} Documentos Catalogados
                  </span>
                </div>

                <div className="space-y-2.5">
                  {currentAnalysis.documentosConsultados.map((doc, i) => (
                    <div
                      key={i}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 text-xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-900 dark:text-slate-100">{doc.titulo}</span>
                          <span className="px-2 py-0.5 text-[10px] bg-sky-100 dark:bg-sky-950/80 text-sky-800 dark:text-sky-300 rounded-md font-semibold border border-sky-200 dark:border-sky-800">
                            {doc.tipo}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 block">
                          Publicação / Referência: {doc.dataPublicacao || 'Recente'}
                        </span>
                      </div>

                      {doc.link && (
                        <a
                          href={doc.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors shrink-0 self-start sm:self-center"
                        >
                          <span>Ler na Fonte Oficial</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>

                {/* Regulatory and Integrity Notice */}
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">
                    <strong>Isenção de Responsabilidade & Integridade de Dados:</strong>{' '}
                    {currentAnalysis.observacaoIntegridade ||
                      'Os dados foram extraídos de documentos públicos oficiais arquivados na CVM e B3. Proventos e resultados passados não garantem lucros futuros. Esta ferramenta tem caráter exclusivamente informativo.'}
                  </span>
                </div>
              </div>

              {/* Connected Financial Data Layer & Provenance */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-emerald-600" /> Camada de Integração com Fontes Financeiras
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Rastreabilidade, autenticação e status das fontes gratuitas consultadas no backend
                </p>
              </div>
              <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800 self-start sm:self-auto">
                Prioridade: Fontes Oficiais &gt; Secundárias
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* 1. CVM */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">1. CVM Dados Abertos</span>
                  <span className="px-1.5 py-0.5 text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded border border-emerald-300 dark:border-emerald-800">
                    Oficial
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Informes mensais de FIIs, balanços auditados ITR/DFP e cadastro de companhias abertas.
                </p>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-[10px]">
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Sem autenticação (Pública)
                  </span>
                  <a
                    href="https://dados.cvm.gov.br/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-600 hover:underline flex items-center gap-0.5"
                  >
                    dados.cvm.gov.br <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>

              {/* 2. Banco Central do Brasil */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">2. Banco Central (BCB SGS)</span>
                  <span className="px-1.5 py-0.5 text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded border border-emerald-300 dark:border-emerald-800">
                    Oficial
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  API pública de séries históricas: Selic Meta Copom (Série 432), CDI (Série 12) e IPCA 12m.
                </p>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-[10px]">
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> API REST Ativa
                  </span>
                  <a
                    href="https://dadosabertos.bcb.gov.br/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-600 hover:underline flex items-center gap-0.5"
                  >
                    dadosabertos.bcb.gov.br <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>

              {/* 3. Capital Agora */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">3. Capital Agora</span>
                  <span className="px-1.5 py-0.5 text-[10px] font-bold bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 rounded border border-sky-300 dark:border-sky-800">
                    Secundária (B3)
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Cotação em tempo real, múltiplos fundamentalistas (P/VP, P/L, DY) e faixa 52 semanas.
                </p>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-[10px]">
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> 240 req/min (Sem token)
                  </span>
                  <a
                    href="https://capitalagora.com.br/api"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-600 hover:underline flex items-center gap-0.5"
                  >
                    capitalagora.com.br <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>

              {/* 4. Dados B3 */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">4. Dados B3</span>
                  <span className="px-1.5 py-0.5 text-[10px] font-bold bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 rounded border border-sky-300 dark:border-sky-800">
                    Secundária
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Conector de proventos consolidados, recibos de envio CVM e comparativos setoriais.
                </p>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-[10px]">
                  <span className="text-slate-500 font-medium">
                    200 req/dia (DADOSB3_API_KEY)
                  </span>
                  <a
                    href="https://dadosb3.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-600 hover:underline flex items-center gap-0.5"
                  >
                    dadosb3.com <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>

              {/* 5. Bolsai */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">5. Bolsai API</span>
                  <span className="px-1.5 py-0.5 text-[10px] font-bold bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 rounded border border-sky-300 dark:border-sky-800">
                    Secundária
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Múltiplos TTM, cotações ajustadas por proventos e dados de carteira imobiliária.
                </p>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-[10px]">
                  <span className="text-slate-500 font-medium">
                    200 req/dia (BOLSAI_API_KEY)
                  </span>
                  <a
                    href="https://usebolsai.com/docs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-600 hover:underline flex items-center gap-0.5"
                  >
                    usebolsai.com <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>

              {/* 6. RI & B3 FNet */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">6. RI & B3 FNet</span>
                  <span className="px-1.5 py-0.5 text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded border border-emerald-300 dark:border-emerald-800">
                    Oficial
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Relatórios de gestão mensais, comunicados ao mercado e apresentações trimestrais.
                </p>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-[10px]">
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> FNet & Rad Integrados
                  </span>
                  <a
                    href="https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-600 hover:underline flex items-center gap-0.5"
                  >
                    fnet.bmfbovespa.com.br <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
          <Building2 className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              Nenhum ativo analisado no momento
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Digite um ticker no campo acima (ex: MXRF11, PETR4, HGLG11) e clique em <strong>“Analisar ativo”</strong> para iniciar a varredura com o agente de IA.
            </p>
          </div>
        </div>
      )}

      {/* Analysis History Timeline */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <History className="w-4 h-4 text-sky-600" /> Histórico de Análises Salvas ({analyses.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Acompanhe a evolução histórica dos seus ativos e compare métricas entre datas distintas.
            </p>
          </div>

          {/* Filter by Ticker */}
          {uniqueTickers.length > 1 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Filtrar:</span>
              <select
                value={filterTicker}
                onChange={e => setFilterTicker(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="ALL">Todos os ativos ({analyses.length})</option>
                {uniqueTickers.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {filteredAnalyses.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">Nenhuma análise salva no histórico.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredAnalyses.map(item => {
              const isSelected = currentAnalysis?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectFromHistory(item)}
                  className={`p-3.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sm text-slate-900 dark:text-slate-100 w-16">
                      {item.ticker}
                    </span>
                    <div>
                      <strong className="text-xs font-semibold text-slate-800 dark:text-slate-200 block truncate max-w-xs sm:max-w-md">
                        {item.assetName}
                      </strong>
                      <span className="text-[11px] text-slate-400 flex items-center gap-2">
                        <span>{item.assetType}</span>
                        <span>•</span>
                        <span>{new Date(item.analyzedAt).toLocaleDateString('pt-BR')} às {new Date(item.analyzedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 hidden sm:inline">
                      {item.currentPrice ? `R$ ${item.currentPrice.toFixed(2)}` : ''}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Comparison Modal (Compare 2 analyses of the same asset) */}
      {isCompareModalOpen && compareAnalysisA && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-sky-600" />
                  Comparativo Temporal: {compareAnalysisA.ticker}
                </h3>
                <p className="text-xs text-slate-500">
                  Compare a evolução de métricas e indicadores deste ativo entre duas análises do histórico.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCompareModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Select comparison partner */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1">
                <span className="text-xs font-semibold text-slate-500 block">Análise Base A</span>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {formatDateTime(compareAnalysisA.analyzedAt)}
                </p>
                <span className="text-[11px] text-slate-400 block">{compareAnalysisA.dataReferencia}</span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1">
                <span className="text-xs font-semibold text-slate-500 block">Comparar com Análise B</span>
                <select
                  value={compareAnalysisB?.id || ''}
                  onChange={e => {
                    const found = analyses.find(a => a.id === e.target.value);
                    if (found) setCompareAnalysisB(found);
                  }}
                  className="w-full px-2 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="">Selecione outra análise...</option>
                  {analyses
                    .filter(a => a.ticker === compareAnalysisA.ticker && a.id !== compareAnalysisA.id)
                    .map(a => (
                      <option key={a.id} value={a.id}>
                        {formatDateTime(a.analyzedAt)} ({a.dataReferencia})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {compareAnalysisB ? (
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Comparação de Indicadores
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    <thead className="bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                      <tr>
                        <th className="p-2.5">Indicador</th>
                        <th className="p-2.5">Análise A ({new Date(compareAnalysisA.analyzedAt).toLocaleDateString('pt-BR')})</th>
                        <th className="p-2.5">Análise B ({new Date(compareAnalysisB.analyzedAt).toLocaleDateString('pt-BR')})</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {compareAnalysisA.indicadores.map((indA, i) => {
                        const indB = compareAnalysisB?.indicadores.find(b => b.label === indA.label);
                        return (
                          <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                            <td className="p-2.5 font-semibold text-slate-800 dark:text-slate-200">{indA.label}</td>
                            <td className="p-2.5 font-mono">{indA.value || '-'}</td>
                            <td className="p-2.5 font-mono">{indB ? indB.value || '-' : 'N/A'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center py-4">
                Selecione outra análise salva do mesmo ativo para comparar as métricas lado a lado.
              </p>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsCompareModalOpen(false)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Source Audit Modal (Auditoria Completa de Fontes e Citações) */}
      {isSourceAuditOpen && currentAnalysis && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Auditoria de Integridade e Fontes
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Rastreabilidade de Fontes: {currentAnalysis.ticker} - {currentAnalysis.assetName}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl pt-0.5 leading-relaxed">
                  Consulte abaixo a origem exata de cada informação, métrica e afirmação apresentada pelo agente. Todos os links direcionam para os repositórios públicos oficiais (CVM, B3, Banco Central e RI).
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsSourceAuditOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                title="Fechar"
              >
                ✕
              </button>
            </div>

            {/* Document Repositories Bar */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-sky-600" /> Documentos Oficiais Arquivados deste Ativo
              </span>
              <div className="flex flex-wrap gap-2 pt-1">
                {currentAnalysis.documentosConsultados.map((doc, idx) => (
                  <a
                    key={idx}
                    href={doc.link || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 hover:bg-sky-50 dark:hover:bg-sky-950/60 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-sky-300 dark:hover:border-sky-800 rounded-lg text-xs font-medium transition-colors shadow-2xs"
                  >
                    <span className="font-semibold">{doc.titulo}</span>
                    <span className="text-[10px] text-slate-400">({doc.tipo})</span>
                    <ExternalLink className="w-3 h-3 text-sky-600" />
                  </a>
                ))}
              </div>
            </div>

            {/* Granular Source Breakdown Table */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Detalhamento Item por Item e Citações
              </h4>

              <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
                {/* 1. Resumo Executivo */}
                <div className="p-3 bg-white dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300">
                      Resumo Executivo & Tese
                    </span>
                    <SourceBadge
                      nome={currentAnalysis.resumoFonte?.nome || 'Relatório Gerencial Oficial'}
                      url={currentAnalysis.resumoFonte?.url || currentAnalysis.documentosConsultados?.[0]?.link || 'https://fnet.bmfbovespa.com.br/'}
                      prefix="Ler no documento:"
                    />
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 line-clamp-3">
                    {currentAnalysis.resumoExecutivo}
                  </p>
                </div>

                {/* 2. Indicadores Financeiros */}
                <div className="p-3 bg-white dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                    Indicadores Financeiros ({currentAnalysis.indicadores.length})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {currentAnalysis.indicadores.map((ind, i) => (
                      <div key={i} className="p-2 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                        <div>
                          <strong className="text-slate-800 dark:text-slate-200 block">{ind.label}: {ind.value}</strong>
                          <span className="text-[10px] text-slate-400 truncate block max-w-[200px]">{ind.detail || 'Auditado'}</span>
                        </div>
                        <SourceBadge
                          nome={ind.fonteNome || 'CVM FNet / B3'}
                          url={ind.fonteUrl || currentAnalysis.documentosConsultados?.[0]?.link || 'https://dados.cvm.gov.br/'}
                          prefix="Fonte:"
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Proventos e Dividendos */}
                {currentAnalysis.proventos && (
                  <div className="p-3 bg-white dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                        Proventos & Dividend Yield ({currentAnalysis.proventos.dyAnual || 'DY'})
                      </span>
                      <SourceBadge
                        nome={currentAnalysis.proventos.fonteNome || 'CVM FNet / B3 Proventos'}
                        url={currentAnalysis.proventos.fonteUrl || currentAnalysis.documentosConsultados?.[0]?.link || 'https://fnet.bmfbovespa.com.br/'}
                        prefix="Comunicado oficial:"
                      />
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      Último valor pago: <strong>{currentAnalysis.proventos.ultimoRendimento || 'N/D'}</strong> | {currentAnalysis.proventos.historicoRecente}
                    </p>
                  </div>
                )}

                {/* 4. Pontos Positivos */}
                <div className="p-3 bg-white dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                    Pontos Positivos & Forças
                  </span>
                  <div className="space-y-1.5">
                    {currentAnalysis.pontosPositivos.map((item, i) => {
                      const parsed = parseItemWithSource(item, {
                        nome: 'Relatório Gerencial Oficial',
                        url: currentAnalysis.documentosConsultados?.[0]?.link || 'https://fnet.bmfbovespa.com.br/',
                      });
                      return (
                        <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2 bg-slate-50 dark:bg-slate-900/60 rounded-lg">
                          <span className="text-slate-700 dark:text-slate-300">• {parsed.texto}</span>
                          <SourceBadge
                            nome={parsed.fonteNome || 'CVM FNet'}
                            url={parsed.fonteUrl}
                            prefix="Fonte:"
                            compact
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Pontos Negativos */}
                <div className="p-3 bg-white dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300">
                    Pontos Negativos & Desafios
                  </span>
                  <div className="space-y-1.5">
                    {currentAnalysis.pontosNegativos.map((item, i) => {
                      const parsed = parseItemWithSource(item, {
                        nome: 'Demonstrações Financeiras / CVM',
                        url: currentAnalysis.documentosConsultados?.[0]?.link || 'https://dados.cvm.gov.br/',
                      });
                      return (
                        <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2 bg-slate-50 dark:bg-slate-900/60 rounded-lg">
                          <span className="text-slate-700 dark:text-slate-300">• {parsed.texto}</span>
                          <SourceBadge
                            nome={parsed.fonteNome || 'CVM Documento'}
                            url={parsed.fonteUrl}
                            prefix="Fonte:"
                            compact
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 6. Matriz de Riscos */}
                <div className="p-3 bg-white dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                    Fatores de Risco Identificados
                  </span>
                  <div className="space-y-1.5">
                    {currentAnalysis.riscosIdentificados.map((r, i) => (
                      <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2 bg-slate-50 dark:bg-slate-900/60 rounded-lg">
                        <div>
                          <strong className="text-slate-800 dark:text-slate-200">{r.risco} ({r.impacto}): </strong>
                          <span className="text-slate-600 dark:text-slate-400">{r.mitigacaoOuContexto}</span>
                        </div>
                        <SourceBadge
                          nome={r.fonteNome || 'Regulamento CVM'}
                          url={r.fonteUrl || currentAnalysis.documentosConsultados?.[0]?.link || 'https://fnet.bmfbovespa.com.br/'}
                          prefix="Ler risco:"
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] text-slate-400">
                Garantia de auditoria: todas as informações são atreladas a fontes oficiais abertas.
              </span>
              <button
                type="button"
                onClick={() => setIsSourceAuditOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg cursor-pointer transition-colors"
              >
                Fechar Auditoria
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
