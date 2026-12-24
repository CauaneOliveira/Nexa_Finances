export interface Income {
  id: number;
  name: string;
  source: string;
  value: number;
  recurring: number;
  date: string;
}

export interface Expense {
  id: number;
  name: string;
  category: string;
  value: number;
  dueDate: string | null;
  recurring: number;
  status: 'Pendente' | 'Pago';
}

export interface Goal {
  id: number;
  name: string;
  targetValue: number;
  accumulated: number;
  priority: number;
  percent: number | null;
  isCumulative?: boolean;
}

export interface Allocation {
  id: number;
  month: string;
  goalId: number;
  amount: number;
}

export interface GoalSnapshotDetail {
  goalId: number;
  goalName: string;
  amount: number;
  reason?: string;
  targetValue?: number;
  accumulated?: number;
}

export interface MonthlySnapshot {
  id: number;
  month: string;
  totalReceita: number;
  totalDespesas: number;
  totalAlocado: number;
  saldoFinal: number;
  allocationsDetail?: GoalSnapshotDetail[];
}

export interface InvestmentCategory {
  id: number;
  name: string;
  currentValue: number;
  idealPercent: number;
  customApportion?: number | null;
}

export interface InvestmentPortfolio {
  valorAplicado: number;
  patrimonioAtual: number;
  quantoAportar: number;
  categories: InvestmentCategory[];
}

export interface FonteCita {
  nome: string;
  url: string;
  tipo?: 'Oficial' | 'Secundária';
  documento?: string;
  trechoOuRef?: string;
}

export interface PontoAnaliseItem {
  texto: string;
  fonteNome?: string;
  fonteUrl?: string;
  fonteDoc?: string;
}

export interface AssetIndicator {
  label: string;
  value: string;
  detail?: string;
  status?: 'positive' | 'neutral' | 'warning' | 'danger';
  fonteNome?: string;
  fonteUrl?: string;
}

export interface AssetRisk {
  risco: string;
  impacto: 'Baixo' | 'Médio' | 'Alto';
  mitigacaoOuContexto: string;
  fonteNome?: string;
  fonteUrl?: string;
}

export interface PeriodComparison {
  aspecto: string;
  status: 'melhorou' | 'piorou' | 'estavel';
  descricao: string;
  fonteNome?: string;
  fonteUrl?: string;
}

export interface ConsultedDocument {
  titulo: string;
  dataPublicacao: string;
  tipo: string;
  link?: string;
}

export interface EvidenceSource {
  nome: string;
  url: string;
  detalhe?: string;
}

export interface DataPointProvenance {
  source: string;
  sourceType: 'Oficial' | 'Secundária';
  referenceDate?: string;
  publishDate?: string;
  originalUrl?: string;
  status: 'ok' | 'falha' | 'sem_chave' | 'limite_atingido' | 'nao_disponivel';
  notes?: string;
}

export interface AssetAnalysis {
  id: string;
  ticker: string;
  assetName: string;
  assetType: 'FII' | 'AÇÃO' | 'ETF' | 'BDR' | 'OUTRO';
  analyzedAt: string;
  dataReferencia: string;
  currentPrice?: number | null;
  resumoExecutivo: string;
  resumoFonte?: {
    nome: string;
    url: string;
  };
  indicadores: AssetIndicator[];
  proventos?: {
    ultimoRendimento?: string;
    dataPagamento?: string;
    dyAnual?: string;
    historicoRecente?: string;
    fonteNome?: string;
    fonteUrl?: string;
  };
  pontosPositivos: (string | PontoAnaliseItem)[];
  pontosNegativos: (string | PontoAnaliseItem)[];
  riscosIdentificados: AssetRisk[];
  comparativoPeriodos: PeriodComparison[];
  aspectosAtencao: (string | PontoAnaliseItem)[];
  documentosConsultados: ConsultedDocument[];
  fontesCitacoes: EvidenceSource[];
  fontesAuditadas?: DataPointProvenance[];
  macroBenchmarks?: {
    selicMeta?: { value: number; unit: string; referenceDate?: string; source: string; originalUrl?: string };
    cdi?: { value: number; unit: string; referenceDate?: string; source: string; originalUrl?: string };
    ipca12m?: { value: number; unit: string; referenceDate?: string; source: string; originalUrl?: string };
    dolarPtax?: { value: number | null; unit: string; referenceDate?: string; source: string; originalUrl?: string };
  };
  statusDados: 'completo' | 'parcial';
  observacaoIntegridade?: string;
}

export type TabType = 'dashboard' | 'transacoes' | 'receitas' | 'despesas' | 'metas' | 'investimentos' | 'historico' | 'config';

