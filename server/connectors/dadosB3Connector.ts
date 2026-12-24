import { MetricWithSource, DataPointProvenance } from './types';

export async function fetchDadosB3(ticker: string, timeoutMs = 3500): Promise<{
  indicators: Record<string, MetricWithSource>;
  provenance: DataPointProvenance;
}> {
  const cleanTicker = ticker.trim().toUpperCase();
  const apiKey = process.env.DADOSB3_API_KEY;
  const targetUrl = `https://dadosb3.com/empresas/${cleanTicker}`;

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'User-Agent': 'InvestimentoIA-DadosB3/1.0',
    };
    if (apiKey) {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }

    const res = await fetch(targetUrl, {
      signal: controller.signal,
      headers,
    });

    if (res.ok) {
      const data = await res.json();
      const indicators: Record<string, MetricWithSource> = {};

      if (data.indicadores) {
        for (const [key, val] of Object.entries(data.indicadores)) {
          indicators[key] = {
            value: String(val),
            label: key,
            source: 'Dados B3 (dadosb3.com)',
            originalUrl: targetUrl,
          };
        }
      }

      return {
        indicators,
        provenance: {
          source: 'Dados B3 (dadosb3.com)',
          sourceType: 'Secundária',
          originalUrl: targetUrl,
          status: 'ok',
          notes: apiKey ? 'Consulta via API Key autenticada (Plano Pro/Gratuito)' : 'Consulta via endpoint público',
        },
      };
    }

    // Handled non-200 or missing key
    return {
      indicators: {},
      provenance: {
        source: 'Dados B3 (dadosb3.com)',
        sourceType: 'Secundária',
        originalUrl: targetUrl,
        status: apiKey ? 'falha' : 'sem_chave',
        notes: apiKey ? `Resposta HTTP ${res.status}` : 'Chave DADOSB3_API_KEY não configurada no backend (opcional).',
      },
    };
  } catch (err: any) {
    return {
      indicators: {},
      provenance: {
        source: 'Dados B3 (dadosb3.com)',
        sourceType: 'Secundária',
        originalUrl: targetUrl,
        status: apiKey ? 'falha' : 'sem_chave',
        notes: `Conexão não estabelecida: ${err?.message || 'timeout'}`,
      },
    };
  } finally {
    clearTimeout(id);
  }
}
