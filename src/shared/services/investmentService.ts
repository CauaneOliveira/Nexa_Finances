// Carteira de investimentos e histórico de análises de ativos feitas pela IA.
import type { InvestmentPortfolio, AssetAnalysis } from '@/shared/types';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from './storage';
import { INITIAL_INVESTMENTS } from '@/shared/data/seed';

export async function getInvestments(): Promise<InvestmentPortfolio> {
  return loadFromStorage<InvestmentPortfolio>(STORAGE_KEYS.INVESTMENTS, INITIAL_INVESTMENTS);
}

export async function saveInvestments(data: InvestmentPortfolio): Promise<void> {
  saveToStorage(STORAGE_KEYS.INVESTMENTS, data);
}

export async function getAssetAnalyses(): Promise<AssetAnalysis[]> {
  const analyses = loadFromStorage<AssetAnalysis[]>(STORAGE_KEYS.ASSET_ANALYSES, []);
  return analyses.sort((a, b) => new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime());
}

export async function getAssetAnalysesByTicker(ticker: string): Promise<AssetAnalysis[]> {
  const all = await getAssetAnalyses();
  return all.filter(a => a.ticker.toUpperCase() === ticker.toUpperCase());
}

export async function saveAssetAnalysis(analysis: AssetAnalysis): Promise<void> {
  const analyses = await getAssetAnalyses();
  const existingIndex = analyses.findIndex(a => a.id === analysis.id);
  if (existingIndex >= 0) {
    analyses[existingIndex] = analysis;
  } else {
    analyses.unshift(analysis);
  }
  saveToStorage(STORAGE_KEYS.ASSET_ANALYSES, analyses);
}

export async function deleteAssetAnalysis(id: string): Promise<void> {
  const analyses = (await getAssetAnalyses()).filter(a => a.id !== id);
  saveToStorage(STORAGE_KEYS.ASSET_ANALYSES, analyses);
}
