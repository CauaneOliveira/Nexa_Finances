export interface DataPointProvenance {
  source: string;
  sourceType: 'Oficial' | 'Secundária';
  referenceDate?: string;
  publishDate?: string;
  originalUrl?: string;
  status: 'ok' | 'falha' | 'sem_chave' | 'limite_atingido' | 'nao_disponivel';
  notes?: string;
}

export interface MetricWithSource<T = string | number | null> {
  value: T;
  label: string;
  detail?: string;
  referenceDate?: string;
  publishDate?: string;
  source: string;
  originalUrl?: string;
}

export interface MacroIndicator {
  name: string;
  codeSGS?: number;
  value: number | null;
  unit: string;
  referenceDate: string;
  source: string;
  originalUrl: string;
}

export interface AssetQuoteData {
  ticker: string;
  name?: string;
  assetType: 'FII' | 'AÇÃO' | 'ETF' | 'BDR';
  price: number | null;
  changePercent?: number | null;
  high52w?: number | null;
  low52w?: number | null;
  volume24h?: number | null;
  marketCap?: number | null;
  referenceDate?: string;
  publishDate?: string;
  source: string;
  originalUrl?: string;
}

export interface OfficialDocumentItem {
  titulo: string;
  tipo: 'Relatório Gerencial' | 'ITR' | 'DFP' | 'Fato Relevante' | 'Informe CVM' | 'Aviso aos Cotistas' | 'Outro';
  dataPublicacao: string;
  dataReferencia?: string;
  link: string;
  fonte: string;
  descricao?: string;
}

export interface NewsHeadlineItem {
  titulo: string;
  dataPublicacao: string;
  fonte: string;
  link?: string;
  resumo?: string;
}

export interface AggregatedFinancialData {
  ticker: string;
  assetName: string;
  assetType: 'FII' | 'AÇÃO' | 'ETF' | 'BDR';
  quote: AssetQuoteData;
  multiples: {
    pl?: MetricWithSource;
    pvp?: MetricWithSource;
    evebitda?: MetricWithSource;
    dividendYield12m?: MetricWithSource;
    roe?: MetricWithSource;
    roic?: MetricWithSource;
    margemLiquida?: MetricWithSource;
    dividaLiquidaEbitda?: MetricWithSource;
    vacanciaFisica?: MetricWithSource;
    vacanciaFinanceira?: MetricWithSource;
    capRate?: MetricWithSource;
    payout?: MetricWithSource;
  };
  dividends: {
    ultimoRendimento?: string;
    dataPagamento?: string;
    dataCom?: string;
    dyAnual?: string;
    historicoRecente?: string;
    source: string;
    originalUrl?: string;
  };
  macroBenchmarks: {
    selicMeta?: MacroIndicator;
    cdi?: MacroIndicator;
    ipca12m?: MacroIndicator;
    dolarPtax?: MacroIndicator;
  };
  demonstrativos: {
    patrimonioLiquido?: MetricWithSource;
    receitaLiquida?: MetricWithSource;
    lucroLiquido?: MetricWithSource;
    dividaLiquida?: MetricWithSource;
    ebitda?: MetricWithSource;
    vpCota?: MetricWithSource;
    numeroCotistas?: MetricWithSource;
  };
  documentosOficiais: OfficialDocumentItem[];
  noticias: NewsHeadlineItem[];
  fontesConsultadas: DataPointProvenance[];
  coletadoEm: string;
}
