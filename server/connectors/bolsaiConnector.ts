import { MetricWithSource, DataPointProvenance } from './types';

export async function fetchBolsaiData(ticker: string, timeoutMs = 3500): Promise<{
  indicators: Record<string, MetricWithSource>;
  provenance: DataPointProvenance;
}> {
  const cleanTicker = ticker.trim().toUpperCase();
  const apiKey = process.env.BOLSAI_API_KEY;
  const targetUrl = `https://api.usebolsai.com/v1/indicators/${cleanTicker}`;

  if (!apiKey) {
    return {
      indicators: {},
      provenance: {
        source: 'Bolsai API (usebolsai.com)',
        sourceType: 'Secundária',
        originalUrl: 'https://usebolsai.com/docs',
        status: 'sem_chave',
        notes: 'Chave BOLSAI_API_KEY não configurada no backend (gratuita até 200 req/dia no usebolsai.com).',
      },
    };
  }

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'User-Agent': 'InvestimentoIA-Bolsai/1.0',
      },
    });

    if (res.ok) {
      const data = await res.json();
      const indicators: Record<string, MetricWithSource> = {};

      if (data && typeof data === 'object') {
        for (const [k, v] of Object.entries(data)) {
          if (v !== null && v !== undefined) {
            indicators[k] = {
              value: String(v),
              label: k,
              source: 'Bolsai API (usebolsai.com)',
              originalUrl: targetUrl,
            };
          }
        }
      }

      return {
        indicators,
        provenance: {
          source: 'Bolsai API (usebolsai.com)',
          sourceType: 'Secundária',
          originalUrl: targetUrl,
          status: 'ok',
          notes: 'Dados TTM e histórico ajustado obtidos com sucesso',
        },
      };
    }

    return {
      indicators: {},
      provenance: {
        source: 'Bolsai API (usebolsai.com)',
        sourceType: 'Secundária',
        originalUrl: targetUrl,
        status: res.status === 429 ? 'limite_atingido' : 'falha',
        notes: `Resposta HTTP ${res.status}`,
      },
    };
  } catch (err: any) {
    return {
      indicators: {},
      provenance: {
        source: 'Bolsai API (usebolsai.com)',
        sourceType: 'Secundária',
        originalUrl: targetUrl,
        status: 'falha',
        notes: `Erro de conexão: ${err?.message || 'timeout'}`,
      },
    };
  } finally {
    clearTimeout(id);
  }
}
