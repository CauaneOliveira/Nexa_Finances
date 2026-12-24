import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { FALLBACK_ASSETS_DATA } from './data/fallbackAssets';
import { aggregateFinancialData } from './connectors/dataAggregator';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Raiz do projeto: no código-fonte é a pasta acima de server/; no pacote do painel
// (server.mjs + dist/ lado a lado) é a própria pasta do arquivo.
const ROOT_DIR = fs.existsSync(path.join(__dirname, 'dist', 'index.html'))
  ? __dirname
  : path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

// Carrega as chaves do arquivo .env (se existir). Ex.: GEMINI_API_KEY=...
try {
  process.loadEnvFile(path.join(ROOT_DIR, '.env'));
} catch {
  // sem .env: segue com as variáveis do sistema
}

// Produção: `npm start` (passa --prod) ou NODE_ENV=production.
const IS_PROD = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');
// O Painel de Apps passa HOST=127.0.0.1 ou 0.0.0.0; sem isso, abre na rede.
const HOST = process.env.HOST || '0.0.0.0';

const HAS_GEMINI_KEY = Boolean(process.env.GEMINI_API_KEY);
if (!HAS_GEMINI_KEY) {
  console.warn('[Nexa] GEMINI_API_KEY não definida: a análise de ativos por IA vai usar só os dados de fallback.');
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// Shared Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// In-memory cache for recent analyses (30 min TTL) to avoid depleting Gemini API quota
interface CacheEntry {
  data: any;
  cachedAt: number;
}
const analysisCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

function isQuotaOrRateLimitError(err: any): boolean {
  if (!err) return false;
  if (err.status === 429) return true;
  const msg = typeof err === 'string' ? err : (err.message || JSON.stringify(err));
  return (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('quota') ||
    msg.includes('rate-limit') ||
    msg.includes('Rate limit')
  );
}

// Endpoint: Raw financial data from all free connectors (CVM, Capital Agora, BCB, Dados B3, Bolsai, RI)
app.get('/api/asset-data/:ticker', async (req, res) => {
  const rawTicker = req.params.ticker;
  if (!rawTicker || typeof rawTicker !== 'string') {
    return res.status(400).json({ error: 'Ticker do ativo é obrigatório.' });
  }

  const ticker = rawTicker.trim().toUpperCase();
  try {
    const { aggregated } = await aggregateFinancialData(ticker);
    return res.json(aggregated);
  } catch (err: any) {
    console.error(`[Data Connectors] Failed to aggregate data for ${ticker}:`, err);
    return res.status(500).json({ error: 'Falha ao consultar conectores financeiros.' });
  }
});

// Endpoint: AI Investment Analysis Agent for Brazilian Stocks and FIIs
app.post('/api/analyze-asset', async (req, res) => {
  const rawTicker = req.body?.ticker;
  if (!rawTicker || typeof rawTicker !== 'string') {
    return res.status(400).json({ error: 'Ticker do ativo é obrigatório (ex: MXRF11, PETR4, HGLG11).' });
  }

  const ticker = rawTicker.trim().toUpperCase();
  const cleanTickerRegex = /^[A-Z0-9]{4,7}$/;
  if (!cleanTickerRegex.test(ticker)) {
    return res.status(400).json({ error: 'Formato de ticker inválido. Exemplos válidos: MXRF11, PETR4, VALE3, HGLG11, ITUB4.' });
  }

  const forceRefresh = Boolean(req.body?.forceRefresh);

  // 1. Check in-memory cache first to avoid exhausting quota on rapid clicks/re-queries
  if (!forceRefresh) {
    const cached = analysisCache.get(ticker);
    if (cached && (Date.now() - cached.cachedAt) < CACHE_TTL_MS) {
      return res.json(cached.data);
    }
  }

  // 2. Query free financial data connectors in parallel (CVM, Capital Agora, BCB SGS, Dados B3, Bolsai, RI)
  let financialData: any = null;
  let connectorsPromptContext = '';
  try {
    const aggResult = await aggregateFinancialData(ticker);
    financialData = aggResult.aggregated;
    connectorsPromptContext = aggResult.promptContext;
  } catch (connErr) {
    console.warn(`[Connectors] Non-fatal error aggregating data for ${ticker}:`, connErr);
  }

  const prompt = `Você é um Agente de IA Especialista em Análise Fundamentalista de Investimentos no mercado brasileiro (B3), focado em Fundos Imobiliários (FIIs, FIAGROs) e Ações de empresas listadas na B3.

SUA MISSÃO:
Analisar a fundo o ativo: ${ticker}, produzindo um relatório executivo fundamentado exclusivamente em dados oficiais e verificados.

DADOS REAIS E OFICIAIS COLETADOS PELOS CONECTORES DESTE SISTEMA:
${connectorsPromptContext || 'Não foi possível obter dados prévios dos conectores; pesquise nas fontes oficiais.'}

FONTES PRIORITÁRIAS A CONSULTAR VIA GOOGLE SEARCH E CONECTORES:
1. Documentos Oficiais da CVM (Comissão de Valores Mobiliários) e B3 (Brasil, Bolsa, Balcão).
2. Séries históricas e taxas do Banco Central do Brasil (SGS Séries 432, 12, 13522). Compare o Dividend Yield do ativo com o CDI e a Selic Meta atuais.
3. Páginas oficiais de Relações com Investidores (RI) da empresa ou gestora do fundo (ex: XP, Kinea, BTG Pactual, Patria, Itaú, etc.).
4. Últimos Relatórios Gerenciais (se for FII), Resultados Trimestrais / Demonstrações Financeiras ITR/DFP (se for Ação), Fatos Relevantes e Comunicados ao Mercado recentes.

REQUISITO CRÍTICO DE AUDITORIA E CITAÇÕES:
O usuário exige que PARA CADA LUGAR E ESCRITA QUE VOCÊ PEGAR DE INFORMAÇÃO DO FUNDO/AÇÃO, SEJA COLOCADA A FONTE DIRETA COM NOME E LINK CLICÁVEL (URL real) caso o investidor queira ler mais sobre o que você comentou no site!
- Para o resumoExecutivo, preencha "resumoFonte": { "nome": "...", "url": "..." }.
- Para CADA indicador em "indicadores", inclua obrigatoriamente "fonteNome" e "fonteUrl" (ex: "CVM FNet", "B3 Proventos", "Capital Agora", "RI Oficial").
- Para "proventos", inclua "fonteNome" e "fonteUrl" oficiais.
- Para CADA ponto em "pontosPositivos" e "pontosNegativos", retorne um objeto: { "texto": "...", "fonteNome": "...", "fonteUrl": "..." } (ou inclua no final do texto a citação [Fonte: Nome](URL)).
- Para CADA risco em "riscosIdentificados", inclua "fonteNome" e "fonteUrl" do documento ou regulamento onde o risco é descrito.
- Para CADA comparativo em "comparativoPeriodos", inclua "fonteNome" e "fonteUrl" do balanço ou informe comparado.
- Para CADA aspecto em "aspectosAtencao", inclua { "texto": "...", "fonteNome": "...", "fonteUrl": "..." }.
- Use sempre as URLs reais fornecidas no contexto dos conectores (ex: CVM FNet, RAD CVM, Banco Central SGS, RI Oficial). NUNCA coloque URLs inventadas ou vazias.

FORMATO DE RESPOSTA OBRIGATÓRIO:
Retorne EXCLUSIVAMENTE um objeto JSON válido, sem texto antes ou depois, seguindo exatamente esta estrutura:

{
  "ticker": "${ticker}",
  "assetName": "Nome completo oficial da empresa ou do fundo",
  "assetType": "FII" ou "AÇÃO" ou "BDR" ou "ETF",
  "dataReferencia": "Data ou período de referência dos documentos (ex: Relatório Gerencial Jan/2025 e 3T24)",
  "currentPrice": número com cotação recente em R$ ou null,
  "resumoExecutivo": "Resumo objetivo e factual do ativo, modelo de negócios/segmento, tese e situação atual (1 a 2 parágrafos).",
  "resumoFonte": {
    "nome": "CVM FNet / Relatório Gerencial de Gestão",
    "url": "https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM"
  },
  "indicadores": [
    {
      "label": "P/VP",
      "value": "ex: 1,02",
      "detail": "Interpretação objetiva do indicador",
      "status": "positive" | "neutral" | "warning",
      "fonteNome": "CVM / B3 Informe Mensal",
      "fonteUrl": "https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM"
    },
    {
      "label": "Dividend Yield (12m)",
      "value": "ex: 12,4%",
      "detail": "Rentabilidade de dividendos nos últimos 12 meses",
      "status": "positive" | "neutral" | "warning",
      "fonteNome": "B3 Proventos Oficiais / Capital Agora",
      "fonteUrl": "https://www.b3.com.br/"
    },
    {
      "label": "Último Rendimento / Dividendo",
      "value": "ex: R$ 0,10 / cota",
      "detail": "Data de corte ou pagamento recente",
      "status": "positive" | "neutral" | "warning",
      "fonteNome": "Aviso aos Cotistas CVM / FNet",
      "fonteUrl": "https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM"
    },
    {
      "label": "Vacância Física / Financeira" (se FII) ou "P/L" (se Ação),
      "value": "ex: 2,5%",
      "detail": "Contexto do indicador",
      "status": "positive" | "neutral" | "warning",
      "fonteNome": "Relatório Gerencial do Fundo",
      "fonteUrl": "https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM"
    },
    {
      "label": "Cap Rate Médio" (se FII) ou "ROE" (se Ação),
      "value": "ex: 18,5%",
      "detail": "Retorno sobre o patrimônio",
      "status": "positive" | "neutral" | "warning",
      "fonteNome": "Demonstrações Financeiras CVM",
      "fonteUrl": "https://dados.cvm.gov.br/"
    },
    {
      "label": "Alavancagem / Endividamento",
      "value": "ex: 1,8x ou Baixa",
      "detail": "Nível de endividamento e compromissos futuros",
      "status": "positive" | "neutral" | "warning",
      "fonteNome": "Balanço Patrimonial CVM Rad",
      "fonteUrl": "https://www.rad.cvm.gov.br/ENET/"
    }
  ],
  "proventos": {
    "ultimoRendimento": "R$ X,XX",
    "dataPagamento": "DD/MM/AAAA",
    "dyAnual": "XX,X%",
    "historicoRecente": "Descrição da regularidade e consistência dos proventos nos últimos períodos.",
    "fonteNome": "B3 Proventos & CVM FNet",
    "fonteUrl": "https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM"
  },
  "pontosPositivos": [
    {
      "texto": "Fato positivo comprovado com dados dos relatórios",
      "fonteNome": "Relatório Gerencial Oficial",
      "fonteUrl": "https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM"
    }
  ],
  "pontosNegativos": [
    {
      "texto": "Ponto fraco ou desafio constatado nos relatórios",
      "fonteNome": "Balanço Auditado CVM / Fatos Relevantes",
      "fonteUrl": "https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM"
    }
  ],
  "riscosIdentificados": [
    {
      "risco": "Nome do risco (ex: Risco de Crédito dos Locatários / Devedores)",
      "impacto": "Baixo" | "Médio" | "Alto",
      "mitigacaoOuContexto": "Como o ativo mitiga esse risco ou qual o contexto real",
      "fonteNome": "Regulamento e Formulário CVM",
      "fonteUrl": "https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM"
    }
  ],
  "comparativoPeriodos": [
    {
      "aspecto": "Receitas / Faturamento",
      "status": "melhorou" | "piorou" | "estavel",
      "descricao": "Explicação comparando com o trimestre ou semestre anterior com números.",
      "fonteNome": "Demonstração de Resultados (DRE) CVM",
      "fonteUrl": "https://dados.cvm.gov.br/"
    }
  ],
  "aspectosAtencao": [
    {
      "texto": "Aspecto crítico que o investidor precisa monitorar atentamente nos próximos relatórios",
      "fonteNome": "Fatos Relevantes CVM / B3",
      "fonteUrl": "https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM"
    }
  ],
  "documentosConsultados": [
    {
      "titulo": "Nome do documento oficial localizado",
      "dataPublicacao": "Mês/Ano ou DD/MM/AAAA",
      "tipo": "Relatório Gerencial" | "ITR" | "DFP" | "Fato Relevante" | "Informe CVM",
      "link": "URL para a página oficial ou portal CVM/B3/RI"
    }
  ],
  "fontesCitacoes": [
    {
      "nome": "Nome da fonte (ex: Portal CVM / B3 / RI Oficial)",
      "url": "https://...",
      "detalhe": "Tipo de dados validados nesta fonte"
    }
  ],
  "statusDados": "completo",
  "observacaoIntegridade": "Declaração de que os dados foram obtidos de relatórios públicos e que proventos passados não garantem lucros futuros."
}`;

  let response: any = null;
  let usedFallback = false;

  // Sem chave do Gemini: pula a IA e monta a análise só com os conectores + arquivo de fallback.
  if (!HAS_GEMINI_KEY) {
    usedFallback = true;
  }

  // Try generating content with retries and fallback
  if (!usedFallback) try {
    // Attempt 1: gemini-3.8-flash with Google Search grounding
    response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.1,
      },
    });
  } catch (err: any) {
    if (isQuotaOrRateLimitError(err)) {
      console.warn(`[Asset Analyzer] Rate limit / quota triggered on primary call for ${ticker}. Retrying with lightweight fallback...`);
      // Brief jitter wait before retry
      await new Promise(resolve => setTimeout(resolve, 1200));

      try {
        // Attempt 2: gemini-3.8-flash without search grounding (consumes less quota)
        response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: {
            temperature: 0.1,
          },
        });
      } catch (err2: any) {
        if (isQuotaOrRateLimitError(err2)) {
          console.warn(`[Asset Analyzer] Rate limit persistent for ${ticker}. Checking resilience fallbacks...`);
          usedFallback = true;
        } else {
          throw err2;
        }
      }
    } else {
      throw err;
    }
  }

  // If rate limit persists, synthesize response from aggregated connector data + curated archive
  if (usedFallback || !response) {
    if (FALLBACK_ASSETS_DATA[ticker] || financialData) {
      const fallbackItem = FALLBACK_ASSETS_DATA[ticker] || {
        ticker,
        assetName: financialData?.assetName || ticker,
        assetType: financialData?.assetType || 'FII',
        dataReferencia: financialData?.quote?.referenceDate || new Date().toISOString().split('T')[0],
        currentPrice: financialData?.quote?.price || null,
        resumoExecutivo: `Análise elaborada a partir dos dados consolidados diretamente das fontes oficiais CVM, B3 e Banco Central do Brasil para o ativo ${ticker}.`,
        indicadores: [],
        proventos: {
          dyAnual: financialData?.multiples?.dividendYield12m?.value || 'N/D',
          historicoRecente: 'Proventos apurados conforme registros de proventos da B3 e CVM.',
        },
        pontosPositivos: [
          `Ativo registrado na CVM sob governança e prestação de contas contínua.`,
          financialData?.quote?.price ? `Cotação recente de R$ ${financialData.quote.price.toFixed(2)} apurada em mercado.` : 'Histórico de negociação ativo na B3.',
        ],
        pontosNegativos: [
          'Necessidade de acompanhamento dos próximos resultados trimestrais e relatórios gerenciais.',
        ],
        riscosIdentificados: [
          {
            risco: 'Sensibilidade à Taxa Selic',
            impacto: 'Médio',
            mitigacaoOuContexto: `Com a Taxa Selic Meta do Banco Central em ${financialData?.macroBenchmarks?.selicMeta?.value || 10.75}%, ativos de renda variável competem com o custo de oportunidade do CDI.`,
          },
        ],
        comparativoPeriodos: [],
        aspectosAtencao: [
          'Acompanhar a divulgação do próximo relatório gerencial e demonstrativos ITR na CVM/B3.',
        ],
        documentosConsultados: financialData?.documentosOficiais || [],
        fontesCitacoes: [],
        statusDados: 'parcial',
        observacaoIntegridade: 'Dados consolidados via conectores diretos CVM, Capital Agora e Banco Central SGS.',
      };

      const fullAnalysis = {
        id: `analysis-${ticker.toLowerCase()}-${Date.now()}`,
        analyzedAt: new Date().toISOString(),
        ...fallbackItem,
        currentPrice: financialData?.quote?.price ?? fallbackItem.currentPrice,
        fontesAuditadas: financialData?.fontesConsultadas || [],
        macroBenchmarks: financialData?.macroBenchmarks,
        documentosConsultados: [
          ...(fallbackItem.documentosConsultados || []),
          ...(financialData?.documentosOficiais || []),
        ],
        statusDados: 'parcial',
        observacaoIntegridade: `${fallbackItem.observacaoIntegridade} (Aviso de alta disponibilidade: dados estruturados com base nos conectores oficiais CVM/B3/BCB devido a limite temporário de requisições na API do Google).`,
      };

      analysisCache.set(ticker, { data: fullAnalysis, cachedAt: Date.now() });
      return res.json(fullAnalysis);
    }

    // Check if we have an older cached analysis in memory
    const olderCached = analysisCache.get(ticker);
    if (olderCached) {
      return res.json(olderCached.data);
    }

    // Return structured 429 error with friendly explanation and retry countdown
    return res.status(429).json({
      code: 'RATE_LIMIT_EXCEEDED',
      error: 'O limite de requisições por minuto da IA do Google foi atingido temporariamente. Por favor, aguarde cerca de 25 segundos antes de tentar novamente.',
      retryAfter: 25,
    });
  }

  try {
    const responseText = response.text || '';
    
    // Extract grounding citations if available
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    const searchChunks = groundingMetadata?.groundingChunks || [];
    const webSources: { nome: string; url: string; detalhe: string }[] = [];

    searchChunks.forEach((chunk: any) => {
      if (chunk.web?.uri) {
        webSources.push({
          nome: chunk.web.title || 'Fonte de Mercado',
          url: chunk.web.uri,
          detalhe: 'Grounding via Google Search de fontes públicas',
        });
      }
    });

    // Parse JSON safely
    let parsedData: any = null;

    try {
      parsedData = JSON.parse(responseText.trim());
    } catch {
      const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (jsonMatch && jsonMatch[1]) {
        try {
          parsedData = JSON.parse(jsonMatch[1].trim());
        } catch {
          // ignore
        }
      }

      if (!parsedData) {
        const firstBrace = responseText.indexOf('{');
        const lastBrace = responseText.lastIndexOf('}');
        if (firstBrace >= 0 && lastBrace > firstBrace) {
          const slice = responseText.slice(firstBrace, lastBrace + 1);
          try {
            parsedData = JSON.parse(slice);
          } catch (e) {
            console.error('Failed to parse slice JSON:', e);
          }
        }
      }
    }

    if (!parsedData || !parsedData.ticker) {
      // If parsing failed but ticker is in fallback, use fallback
      if (FALLBACK_ASSETS_DATA[ticker]) {
        const fallbackItem = FALLBACK_ASSETS_DATA[ticker];
        const fullAnalysis = {
          id: `analysis-${ticker.toLowerCase()}-${Date.now()}`,
          analyzedAt: new Date().toISOString(),
          ...fallbackItem,
        };
        analysisCache.set(ticker, { data: fullAnalysis, cachedAt: Date.now() });
        return res.json(fullAnalysis);
      }

      return res.status(502).json({
        error: 'Não foi possível estruturar os dados do ativo a partir das fontes oficiais consultadas. Tente novamente em instantes.',
      });
    }

    // Merge grounding web sources if present
    if (webSources.length > 0) {
      const existingUrls = new Set((parsedData.fontesCitacoes || []).map((f: any) => f.url));
      webSources.forEach(s => {
        if (!existingUrls.has(s.url)) {
          if (!parsedData.fontesCitacoes) parsedData.fontesCitacoes = [];
          parsedData.fontesCitacoes.push(s);
          existingUrls.add(s.url);
        }
      });
    }

    // Merge verified documents from connectors with any documents returned by Gemini
    const existingDocKeys = new Set((parsedData.documentosConsultados || []).map((d: any) => (d.link || d.titulo).toLowerCase()));
    const mergedDocs = [...(parsedData.documentosConsultados || [])];
    if (financialData?.documentosOficiais) {
      financialData.documentosOficiais.forEach((doc: any) => {
        const key = (doc.link || doc.titulo).toLowerCase();
        if (!existingDocKeys.has(key)) {
          mergedDocs.push(doc);
          existingDocKeys.add(key);
        }
      });
    }

    // Generate unique ID and analysis timestamp
    const fullAnalysis = {
      id: `analysis-${ticker.toLowerCase()}-${Date.now()}`,
      analyzedAt: new Date().toISOString(),
      ...parsedData,
      ticker: ticker,
      currentPrice: (parsedData.currentPrice !== null && parsedData.currentPrice !== undefined) ? parsedData.currentPrice : (financialData?.quote?.price ?? null),
      documentosConsultados: mergedDocs,
      fontesAuditadas: financialData?.fontesConsultadas || [],
      macroBenchmarks: financialData?.macroBenchmarks || null,
    };

    // Store in cache for 30 minutes
    analysisCache.set(ticker, { data: fullAnalysis, cachedAt: Date.now() });

    return res.json(fullAnalysis);
  } catch (error: any) {
    if (isQuotaOrRateLimitError(error)) {
      if (FALLBACK_ASSETS_DATA[ticker] || financialData) {
        const fallbackItem = FALLBACK_ASSETS_DATA[ticker] || {
          ticker,
          assetName: financialData?.assetName || ticker,
          assetType: financialData?.assetType || 'FII',
          dataReferencia: financialData?.quote?.referenceDate || new Date().toISOString().split('T')[0],
          currentPrice: financialData?.quote?.price || null,
          resumoExecutivo: `Análise estruturada diretamente a partir dos dados consolidados das fontes oficiais CVM, B3 e Banco Central do Brasil para o ativo ${ticker}.`,
          indicadores: [],
          proventos: {
            dyAnual: financialData?.multiples?.dividendYield12m?.value || 'N/D',
            historicoRecente: 'Proventos apurados conforme registros de proventos da B3 e CVM.',
          },
          pontosPositivos: [
            `Ativo registrado na CVM sob governança e prestação de contas contínua.`,
            financialData?.quote?.price ? `Cotação recente de R$ ${financialData.quote.price.toFixed(2)} apurada em mercado.` : 'Histórico de negociação ativo na B3.',
          ],
          pontosNegativos: [
            'Necessidade de acompanhamento dos próximos resultados trimestrais e relatórios gerenciais.',
          ],
          riscosIdentificados: [
            {
              risco: 'Sensibilidade à Taxa Selic',
              impacto: 'Médio',
              mitigacaoOuContexto: `Com a Taxa Selic Meta do Banco Central em ${financialData?.macroBenchmarks?.selicMeta?.value || 10.75}%, ativos de renda variável competem com o custo de oportunidade do CDI.`,
            },
          ],
          comparativoPeriodos: [],
          aspectosAtencao: [
            'Acompanhar a divulgação do próximo relatório gerencial e demonstrativos ITR na CVM/B3.',
          ],
          documentosConsultados: financialData?.documentosOficiais || [],
          fontesCitacoes: [],
          statusDados: 'parcial',
          observacaoIntegridade: 'Dados consolidados via conectores diretos CVM, Capital Agora e Banco Central SGS.',
        };

        return res.json({
          id: `analysis-${ticker.toLowerCase()}-${Date.now()}`,
          analyzedAt: new Date().toISOString(),
          ...fallbackItem,
          currentPrice: financialData?.quote?.price ?? fallbackItem.currentPrice,
          fontesAuditadas: financialData?.fontesConsultadas || [],
          macroBenchmarks: financialData?.macroBenchmarks,
          statusDados: 'parcial',
          observacaoIntegridade: `${fallbackItem.observacaoIntegridade} (Aviso de alta disponibilidade: dados estruturados com base nos conectores oficiais CVM/B3/BCB devido a limite temporário de requisições na API do Google).`,
        });
      }
      return res.status(429).json({
        code: 'RATE_LIMIT_EXCEEDED',
        error: 'O limite de requisições por minuto da IA foi atingido. Aguarde cerca de 25 segundos antes de tentar novamente.',
        retryAfter: 25,
      });
    }

    console.error('Error analyzing asset:', error?.message || error);
    return res.status(500).json({
      error: 'Erro interno ao realizar análise com o agente de IA. Tente novamente em instantes.',
    });
  }
});

// Serve frontend in dev (via Vite middleware) or prod (via dist static)
async function start() {
  if (IS_PROD) {
    app.use(express.static(DIST_DIR));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  } else {
    // Import dinâmico: o pacote de produção não leva o Vite.
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: ROOT_DIR,
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`Nexa Finances rodando em http://localhost:${PORT} (${IS_PROD ? 'produção' : 'desenvolvimento'})`);
  });
}

start();
