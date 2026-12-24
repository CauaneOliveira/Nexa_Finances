import { 
  AggregatedFinancialData, 
  DataPointProvenance, 
  OfficialDocumentItem, 
  NewsHeadlineItem,
  MetricWithSource
} from './types';
import { fetchBcbMacroIndicators } from './bcbConnector';
import { fetchCapitalAgoraAsset } from './capitalAgoraConnector';
import { fetchCvmData } from './cvmConnector';
import { fetchDadosB3 } from './dadosB3Connector';
import { fetchBolsaiData } from './bolsaiConnector';
import { fetchRiAndDocuments } from './riAndDocumentsConnector';

export async function aggregateFinancialData(ticker: string): Promise<{
  aggregated: AggregatedFinancialData;
  promptContext: string;
}> {
  const cleanTicker = ticker.trim().toUpperCase();
  const isFii = cleanTicker.endsWith('11');

  // Query all connectors concurrently with isolated error boundaries
  const [
    cvmResult,
    capitalAgoraResult,
    bcbResult,
    dadosB3Result,
    bolsaiResult,
    riResult,
  ] = await Promise.allSettled([
    fetchCvmData(cleanTicker),
    fetchCapitalAgoraAsset(cleanTicker),
    fetchBcbMacroIndicators(),
    fetchDadosB3(cleanTicker),
    fetchBolsaiData(cleanTicker),
    fetchRiAndDocuments(cleanTicker),
  ]);

  const fontesConsultadas: DataPointProvenance[] = [];
  const documentosOficiais: OfficialDocumentItem[] = [];
  const noticias: NewsHeadlineItem[] = [];

  // 1. Process CVM results
  let cvmEntry: any = null;
  if (cvmResult.status === 'fulfilled') {
    cvmEntry = cvmResult.value.entry;
    fontesConsultadas.push(cvmResult.value.provenance);
    documentosOficiais.push(...cvmResult.value.documents);
  } else {
    fontesConsultadas.push({
      source: 'Comissão de Valores Mobiliários (CVM)',
      sourceType: 'Oficial',
      status: 'falha',
      originalUrl: 'https://dados.cvm.gov.br/',
      notes: 'Erro no conector CVM',
    });
  }

  // 2. Process Capital Agora
  let caQuote: any = null;
  let caMultiples: Record<string, MetricWithSource> = {};
  if (capitalAgoraResult.status === 'fulfilled') {
    fontesConsultadas.push(capitalAgoraResult.value.provenance);
    caQuote = capitalAgoraResult.value.quote;
    caMultiples = capitalAgoraResult.value.multiples;
    noticias.push(...capitalAgoraResult.value.news);
  } else {
    fontesConsultadas.push({
      source: 'Capital Agora (B3 / CVM)',
      sourceType: 'Secundária',
      status: 'falha',
      originalUrl: 'https://capitalagora.com.br/api',
      notes: 'Erro no conector Capital Agora',
    });
  }

  // 3. Process BCB SGS
  let macroBenchmarks: any = {};
  if (bcbResult.status === 'fulfilled') {
    fontesConsultadas.push(bcbResult.value.provenance);
    macroBenchmarks = bcbResult.value.benchmarks;
  } else {
    fontesConsultadas.push({
      source: 'Banco Central do Brasil (BCB SGS)',
      sourceType: 'Oficial',
      status: 'falha',
      originalUrl: 'https://dadosabertos.bcb.gov.br/',
      notes: 'Erro no conector BCB',
    });
  }

  // 4. Process Dados B3
  if (dadosB3Result.status === 'fulfilled') {
    fontesConsultadas.push(dadosB3Result.value.provenance);
    // Merge any missing indicators from Dados B3
    for (const [k, v] of Object.entries(dadosB3Result.value.indicators)) {
      if (!caMultiples[k]) {
        caMultiples[k] = v;
      }
    }
  } else {
    fontesConsultadas.push({
      source: 'Dados B3 (dadosb3.com)',
      sourceType: 'Secundária',
      status: 'falha',
      originalUrl: 'https://dadosb3.com',
      notes: 'Erro no conector Dados B3',
    });
  }

  // 5. Process Bolsai
  if (bolsaiResult.status === 'fulfilled') {
    fontesConsultadas.push(bolsaiResult.value.provenance);
    for (const [k, v] of Object.entries(bolsaiResult.value.indicators)) {
      if (!caMultiples[k]) {
        caMultiples[k] = v;
      }
    }
  } else {
    fontesConsultadas.push({
      source: 'Bolsai API (usebolsai.com)',
      sourceType: 'Secundária',
      status: 'falha',
      originalUrl: 'https://usebolsai.com',
      notes: 'Erro no conector Bolsai',
    });
  }

  // 6. Process RI & Documentos
  if (riResult.status === 'fulfilled') {
    fontesConsultadas.push(riResult.value.provenance);
    documentosOficiais.push(...riResult.value.documents);
  }

  // Deduplicate documents by link / title
  const seenDocs = new Set<string>();
  const uniqueDocuments = documentosOficiais.filter(doc => {
    const key = (doc.link || doc.titulo).toLowerCase();
    if (seenDocs.has(key)) return false;
    seenDocs.add(key);
    return true;
  });

  const assetName = cvmEntry?.nomeOficial || caQuote?.name || (isFii ? `Fundo Imobiliário ${cleanTicker}` : `Companhia Aberta ${cleanTicker}`);
  const assetType = cvmEntry?.tipo || caQuote?.assetType || (isFii ? 'FII' : 'AÇÃO');
  const referenceDate = caQuote?.referenceDate || new Date().toISOString().split('T')[0];

  const aggregated: AggregatedFinancialData = {
    ticker: cleanTicker,
    assetName,
    assetType,
    quote: {
      ticker: cleanTicker,
      name: assetName,
      assetType,
      price: caQuote?.price ?? null,
      changePercent: caQuote?.changePercent ?? null,
      high52w: caQuote?.high52w ?? null,
      low52w: caQuote?.low52w ?? null,
      volume24h: caQuote?.volume24h ?? null,
      marketCap: caQuote?.marketCap ?? null,
      referenceDate,
      source: caQuote?.source || 'B3 / Fontes Financeiras',
      originalUrl: caQuote?.originalUrl,
    },
    multiples: {
      pl: caMultiples.pl,
      pvp: caMultiples.pvp,
      evebitda: caMultiples.evebitda,
      dividendYield12m: caMultiples.dividendYield12m,
      roe: caMultiples.roe,
      dividaLiquidaEbitda: caMultiples.dividaLiquidaEbitda,
    },
    dividends: {
      dyAnual: caMultiples.dividendYield12m?.value ? String(caMultiples.dividendYield12m.value) : undefined,
      source: 'Fontes Oficiais CVM / B3 / Capital Agora',
      originalUrl: caQuote?.originalUrl,
    },
    macroBenchmarks,
    demonstrativos: {},
    documentosOficiais: uniqueDocuments,
    noticias,
    fontesConsultadas,
    coletadoEm: new Date().toISOString(),
  };

  // Build grounded markdown prompt context to pass to Gemini
  const promptContext = `
=========================================
DADOS REAIS COLETADOS PELOS CONECTORES INTEGRADOS:
Ativo: ${aggregated.ticker} (${aggregated.assetName})
Tipo: ${aggregated.assetType}
Cotação Atual: ${aggregated.quote.price ? `R$ ${aggregated.quote.price.toFixed(2)}` : 'Não obtida em tempo real'}
Faixa 52 Semanas: ${aggregated.quote.low52w ? `R$ ${aggregated.quote.low52w.toFixed(2)}` : 'N/A'} - ${aggregated.quote.high52w ? `R$ ${aggregated.quote.high52w.toFixed(2)}` : 'N/A'}
Data de Referência dos Dados: ${referenceDate}

INDICADORES / MÚLTIPLOS OBTIDOS:
- P/VP: ${aggregated.multiples.pvp?.value || 'Não disponível'} (Fonte: ${aggregated.multiples.pvp?.source || 'CVM/B3'})
- Dividend Yield (12m): ${aggregated.multiples.dividendYield12m?.value || 'Não disponível'} (Fonte: ${aggregated.multiples.dividendYield12m?.source || 'B3'})
- P/L: ${aggregated.multiples.pl?.value || (isFii ? 'Não aplicável para FII' : 'Não disponível')}
- EV/EBITDA: ${aggregated.multiples.evebitda?.value || 'Não disponível'}
- ROE: ${aggregated.multiples.roe?.value || 'Não disponível'}
- Dívida Líq./EBITDA: ${aggregated.multiples.dividaLiquidaEbitda?.value || 'Não disponível'}

BENCHMARKS MACROECONÔMICOS OFICIAIS (BANCO CENTRAL DO BRASIL):
- Taxa Selic Meta (Copom): ${aggregated.macroBenchmarks.selicMeta?.value}% a.a. (Ref: ${aggregated.macroBenchmarks.selicMeta?.referenceDate}, Fonte: SGS Série 432)
- Taxa CDI: ${aggregated.macroBenchmarks.cdi?.value}% a.a. (Ref: ${aggregated.macroBenchmarks.cdi?.referenceDate}, Fonte: SGS Série 12)
- Inflação IPCA (Acumulado 12m): ${aggregated.macroBenchmarks.ipca12m?.value}% (Ref: ${aggregated.macroBenchmarks.ipca12m?.referenceDate}, Fonte: SGS Série 13522)

CADASTRO E GOVERNANÇA (CVM):
- CNPJ: ${cvmEntry?.cnpj || 'Consulte CVM Dados Abertos'}
- Código CVM: ${cvmEntry?.codigoCvm || 'Registrado'}
- Administrador / RI Oficial: ${cvmEntry?.administradorOuRI || 'Consulte página de RI'}
- Segmento: ${cvmEntry?.segmento || 'Consulte relatório gerencial'}

DOCUMENTOS E CANAIS OFICIAIS LOCALIZADOS:
${aggregated.documentosOficiais.map(d => `- [${d.tipo}] ${d.titulo} | Data: ${d.dataPublicacao} | Link: ${d.link} (${d.fonte})`).join('\n')}

FONTES AUDITADAS NESTA CONSULTA:
${fontesConsultadas.map(f => `- ${f.source} [${f.sourceType}]: Status=${f.status} (${f.notes || ''})`).join('\n')}
=========================================
`;

  return { aggregated, promptContext };
}
