import { AssetQuoteData, MetricWithSource, NewsHeadlineItem, DataPointProvenance } from './types';

interface CapitalAgoraAssetResponse {
  ticker?: string;
  nome?: string;
  tipo?: string; // 'acao' | 'fii' | 'bdr' | etc.
  cotacao?: number | null;
  preco?: number | null;
  variacao_dia?: number | null;
  minima_52s?: number | null;
  maxima_52s?: number | null;
  volume?: number | null;
  valor_mercado?: number | null;
  pl?: number | null;
  pvp?: number | null;
  dy?: number | null;
  dividend_yield?: number | null;
  evebitda?: number | null;
  roe?: number | null;
  roic?: number | null;
  margem_liquida?: number | null;
  divida_liquida_ebitda?: number | null;
  data_balanco?: string | null;
  patrimonio_liquido?: number | null;
  vp_cota?: number | null;
  ultimo_dividendo?: number | null;
  data_ultimo_dividendo?: string | null;
  segmento?: string | null;
  [key: string]: any;
}

export async function fetchCapitalAgoraAsset(ticker: string, timeoutMs = 4500): Promise<{
  quote: Partial<AssetQuoteData> | null;
  multiples: Record<string, MetricWithSource>;
  news: NewsHeadlineItem[];
  provenance: DataPointProvenance;
}> {
  const cleanTicker = ticker.trim().toUpperCase();
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  const defaultUrl = `https://capitalagora.com.br/api/ativo/${cleanTicker}`;

  try {
    const res = await fetch(defaultUrl, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; InvestimentoIA/1.0; +https://capitalagora.com.br/)',
      },
    });

    if (res.status === 429) {
      console.warn(`[Capital Agora] Rate limit 429 hit for ${cleanTicker}`);
      return {
        quote: null,
        multiples: {},
        news: [],
        provenance: {
          source: 'Capital Agora (B3 / CVM)',
          sourceType: 'Secundária',
          originalUrl: defaultUrl,
          status: 'limite_atingido',
          notes: 'Limite de 240 req/min atingido temporariamente.',
        },
      };
    }

    if (!res.ok) {
      console.warn(`[Capital Agora] HTTP ${res.status} for ${cleanTicker}`);
      return {
        quote: null,
        multiples: {},
        news: [],
        provenance: {
          source: 'Capital Agora (B3 / CVM)',
          sourceType: 'Secundária',
          originalUrl: defaultUrl,
          status: res.status === 404 ? 'nao_disponivel' : 'falha',
          notes: `Ativo não localizado na base ou resposta HTTP ${res.status}.`,
        },
      };
    }

    const data: CapitalAgoraAssetResponse = await res.json();
    const isFII = cleanTicker.endsWith('11') || data.tipo?.toLowerCase() === 'fii';
    const referenceDate = data.data_balanco || new Date().toISOString().split('T')[0];

    const quote: Partial<AssetQuoteData> = {
      ticker: cleanTicker,
      name: data.nome,
      assetType: isFII ? 'FII' : 'AÇÃO',
      price: data.cotacao ?? data.preco ?? null,
      changePercent: data.variacao_dia ?? null,
      high52w: data.maxima_52s ?? null,
      low52w: data.minima_52s ?? null,
      volume24h: data.volume ?? null,
      marketCap: data.valor_mercado ?? null,
      referenceDate,
      source: 'Capital Agora / B3',
      originalUrl: defaultUrl,
    };

    const multiples: Record<string, MetricWithSource> = {};

    const dyVal = data.dividend_yield ?? data.dy;
    if (dyVal !== undefined && dyVal !== null) {
      multiples.dividendYield12m = {
        value: typeof dyVal === 'number' ? `${(dyVal > 1 ? dyVal : dyVal * 100).toFixed(2)}%` : String(dyVal),
        label: 'Dividend Yield (12m)',
        detail: 'Rendimento de proventos acumulado nos últimos 12 meses',
        referenceDate,
        source: 'Capital Agora / B3',
        originalUrl: defaultUrl,
      };
    }

    if (data.pvp !== undefined && data.pvp !== null) {
      multiples.pvp = {
        value: typeof data.pvp === 'number' ? data.pvp.toFixed(2) : String(data.pvp),
        label: 'P/VP',
        detail: data.pvp > 1.05 ? 'Negociando com ágio sobre o valor patrimonial' : (data.pvp < 0.95 ? 'Negociando com deságio patrimonial' : 'Próximo ao valor patrimonial justo'),
        referenceDate,
        source: 'Capital Agora / B3',
        originalUrl: defaultUrl,
      };
    }

    if (data.pl !== undefined && data.pl !== null) {
      multiples.pl = {
        value: typeof data.pl === 'number' ? data.pl.toFixed(2) : String(data.pl),
        label: 'P/L',
        detail: 'Preço sobre Lucro líquido por ação',
        referenceDate,
        source: 'Capital Agora / B3',
        originalUrl: defaultUrl,
      };
    }

    if (data.evebitda !== undefined && data.evebitda !== null) {
      multiples.evebitda = {
        value: typeof data.evebitda === 'number' ? data.evebitda.toFixed(2) : String(data.evebitda),
        label: 'EV/EBITDA',
        detail: 'Valor da Firma sobre o EBITDA',
        referenceDate,
        source: 'Capital Agora / B3',
        originalUrl: defaultUrl,
      };
    }

    if (data.roe !== undefined && data.roe !== null) {
      multiples.roe = {
        value: typeof data.roe === 'number' ? `${(data.roe > 1 ? data.roe : data.roe * 100).toFixed(2)}%` : String(data.roe),
        label: 'ROE',
        detail: 'Retorno sobre o Patrimônio Líquido',
        referenceDate,
        source: 'Capital Agora / B3',
        originalUrl: defaultUrl,
      };
    }

    if (data.divida_liquida_ebitda !== undefined && data.divida_liquida_ebitda !== null) {
      multiples.dividaLiquidaEbitda = {
        value: typeof data.divida_liquida_ebitda === 'number' ? `${data.divida_liquida_ebitda.toFixed(2)}x` : String(data.divida_liquida_ebitda),
        label: 'Dívida Líq./EBITDA',
        detail: 'Métrica de alavancagem financeira',
        referenceDate,
        source: 'Capital Agora / B3',
        originalUrl: defaultUrl,
      };
    }

    return {
      quote,
      multiples,
      news: [],
      provenance: {
        source: 'Capital Agora (B3 / CVM)',
        sourceType: 'Secundária',
        referenceDate,
        publishDate: new Date().toISOString().split('T')[0],
        originalUrl: defaultUrl,
        status: 'ok',
        notes: 'API REST pública (240 req/min) com dados de mercado e múltiplos',
      },
    };
  } catch (err: any) {
    console.warn(`[Capital Agora Connector] Error fetching ${cleanTicker}:`, err?.message || err);
    return {
      quote: null,
      multiples: {},
      news: [],
      provenance: {
        source: 'Capital Agora (B3 / CVM)',
        sourceType: 'Secundária',
        originalUrl: defaultUrl,
        status: 'falha',
        notes: `Falha na requisição: ${err?.message || 'timeout'}`,
      },
    };
  } finally {
    clearTimeout(id);
  }
}
