// Dados de exemplo carregados no primeiro acesso.
import type { Income, Expense, Goal, MonthlySnapshot, InvestmentPortfolio, AssetAnalysis } from '@/shared/types';

export const INITIAL_INCOMES: Income[] = [
  { id: 1, name: 'Salário Mensal', source: 'Salário', value: 5000, recurring: 1, date: new Date().toISOString() },
  { id: 2, name: 'Projeto Freelance', source: 'Freelance', value: 1200, recurring: 0, date: new Date().toISOString() }
];

export const INITIAL_EXPENSES: Expense[] = [
  { id: 1, name: 'Aluguel & Condomínio', category: 'Moradia', value: 1800, dueDate: '2026-08-05', recurring: 1, status: 'Pago' },
  { id: 2, name: 'Supermercado', category: 'Alimentação', value: 900, dueDate: '2026-08-10', recurring: 1, status: 'Pendente' },
  { id: 3, name: 'Internet & Celular', category: 'Serviços', value: 200, dueDate: '2026-08-15', recurring: 1, status: 'Pago' },
  { id: 4, name: 'Lazer e Assinaturas', category: 'Lazer', value: 150, dueDate: '2026-08-20', recurring: 1, status: 'Pendente' }
];

export const INITIAL_GOALS: Goal[] = [
  { id: 1, name: 'Reserva de emergência', targetValue: 15000, accumulated: 6750, priority: 5, percent: 40, isCumulative: true },
  { id: 2, name: 'Viagem de Férias', targetValue: 10000, accumulated: 1200, priority: 3, percent: 30, isCumulative: true },
  { id: 3, name: 'Troca de Notebook', targetValue: 6000, accumulated: 800, priority: 2, percent: 20, isCumulative: true }
];

export const INITIAL_SNAPSHOTS: MonthlySnapshot[] = [
  { id: 1, month: '2026-02', totalReceita: 4800, totalDespesas: 2900, totalAlocado: 1200, saldoFinal: 700 },
  { id: 2, month: '2026-03', totalReceita: 5000, totalDespesas: 3050, totalAlocado: 1400, saldoFinal: 550 },
  { id: 3, month: '2026-04', totalReceita: 5200, totalDespesas: 2800, totalAlocado: 1800, saldoFinal: 600 },
  { id: 4, month: '2026-05', totalReceita: 5500, totalDespesas: 3100, totalAlocado: 1900, saldoFinal: 500 },
  { id: 5, month: '2026-06', totalReceita: 5800, totalDespesas: 3000, totalAlocado: 2200, saldoFinal: 600 },
  { id: 6, month: '2026-07', totalReceita: 6200, totalDespesas: 3050, totalAlocado: 2200, saldoFinal: 950 }
];

export const EMPTY_INVESTMENTS: InvestmentPortfolio = {
  valorAplicado: 0,
  patrimonioAtual: 0,
  quantoAportar: 0,
  categories: []
};

export const INITIAL_INVESTMENTS: InvestmentPortfolio = {
  valorAplicado: 12876.77,
  patrimonioAtual: 13597.85,
  quantoAportar: 1400.00,
  categories: [
    { id: 1, name: 'Ações', currentValue: 3513.68, idealPercent: 30.0, customApportion: 763.73 },
    { id: 2, name: 'BDRs', currentValue: 1706.53, idealPercent: 10.0, customApportion: 0.00 },
    { id: 3, name: 'ETFs', currentValue: 2266.76, idealPercent: 15.0, customApportion: 0.00 },
    { id: 4, name: 'FIIs', currentValue: 4589.27, idealPercent: 35.0, customApportion: 412.48 },
    { id: 5, name: 'Renda Fixa', currentValue: 995.36, idealPercent: 5.0, customApportion: 223.79 },
    { id: 6, name: 'Criptomoedas', currentValue: 526.25, idealPercent: 5.0, customApportion: 0.00 },
  ]
};

export const INITIAL_ASSET_ANALYSES: AssetAnalysis[] = [
  {
    id: 'sample-mxrf11',
    ticker: 'MXRF11',
    assetName: 'Maxi Renda Fundo de Investimento Imobiliário',
    assetType: 'FII',
    analyzedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    dataReferencia: 'Relatório Gerencial Oficial - Jan/2025 & Informes CVM/B3',
    currentPrice: 10.15,
    resumoExecutivo: 'O Maxi Renda (MXRF11) é o maior FII em número de cotistas na B3 (+1 milhão). Atua predominantemente no segmento de recebíveis imobiliários (CRIs), com alocações complementares em permutas financeiras e cotas de outros FIIs. A carteira de CRIs mantém indexação balanceada entre IPCA+ e CDI+, com histórico consistente de distribuição mensal e liquidez ímpar.',
    indicadores: [
      { label: 'P/VP', value: '1,02', detail: 'Negociando ligeiramente com ágio de 2%', status: 'neutral' },
      { label: 'Dividend Yield (12m)', value: '12,45%', detail: 'Proventos isentos de IR para pessoa física', status: 'positive' },
      { label: 'Último Rendimento', value: 'R$ 0,09 / cota', detail: 'Distribuído no 10º dia útil do mês', status: 'positive' },
      { label: 'Valor Patrimonial / Cota', value: 'R$ 9,95', detail: 'Base contábil CVM/B3', status: 'neutral' },
      { label: 'Liquidez Média Diária', value: 'R$ 11,2 mi', detail: 'Altíssima liquidez no mercado secundário', status: 'positive' },
      { label: 'Vacância Financeira', value: '0,00%', detail: 'Fundo de papel/recebíveis imobiliários', status: 'positive' }
    ],
    proventos: {
      ultimoRendimento: 'R$ 0,09',
      dataPagamento: '14/02/2025',
      dyAnual: '12,45%',
      historicoRecente: 'Média de R$ 0,09 a R$ 0,10 por cota nos últimos 12 meses.'
    },
    pontosPositivos: [
      'Maior base de cotistas e alta liquidez na B3, facilitando negociação com spread mínimo.',
      'Carteira diversificada em dezenas de operações de crédito imobiliário e garantias reais.',
      'Indexação mista equilibrada entre IPCA e CDI, oferecendo proteção inflacionária e ganho na Selic alta.',
      'Gestão consolidada pela XP Asset Management com comitê de crédito regular.'
    ],
    pontosNegativos: [
      'Frequente negociação no mercado secundário com ágio sobre o VP (P/VP > 1,00).',
      'Exposição pontual a devedores que demandam acompanhamento próximo e reestruturações.',
      'Sensibilidade ao ciclo macroeconômico de juros altos sobre o custo de captação dos tomadores.'
    ],
    riscosIdentificados: [
      { risco: 'Risco de Crédito dos Devedores dos CRIs', impacto: 'Médio', mitigacaoOuContexto: 'Mitigado por alienação fiduciária de imóveis e cessão fiduciária de fluxos de recebíveis.' },
      { risco: 'Flutuação da Taxa Básica de Juros (Selic)', impacto: 'Médio', mitigacaoOuContexto: 'Estrutura híbrida (CDI e IPCA) amortece as oscilações da política monetária.' },
      { risco: 'Risco de Diluição em Emissões de Cotas', impacto: 'Baixo', mitigacaoOuContexto: 'Emissões costumam respeitar direito de preferência dos cotistas.' }
    ],
    comparativoPeriodos: [
      { aspecto: 'Resultado Financeiro Distribuído', status: 'estavel', descricao: 'Manteve estabilidade em R$ 0,09 por cota, em linha com o trimestre anterior.' },
      { aspecto: 'Qualidade da Carteira de CRIs', status: 'melhorou', descricao: 'Amortizações pontuais e reforço de garantias em ativos monitorados.' },
      { aspecto: 'Patrimônio Líquido', status: 'estavel', descricao: 'Estável em aproximadamente R$ 3,3 bilhões após a última oferta pública.' }
    ],
    aspectosAtencao: [
      'Monitorar nos relatórios gerenciais o percentual de reservas acumuladas para sustentação de dividendos.',
      'Verificar o patamar do P/VP para evitar compras com ágio excessivo.'
    ],
    documentosConsultados: [
      { titulo: 'Relatório Gerencial Mensal Maxi Renda', dataPublicacao: 'Janeiro/2025', tipo: 'Relatório Gerencial Oficial', link: 'https://fnet.bmfbovespa.com.br' },
      { titulo: 'Informe Mensal Estruturado CVM', dataPublicacao: 'Dezembro/2024', tipo: 'Informe Oficial CVM', link: 'https://cvm.gov.br' },
      { titulo: 'Aviso aos Cotistas sobre Rendimentos', dataPublicacao: 'Janeiro/2025', tipo: 'Comunicado B3', link: 'https://b3.com.br' }
    ],
    fontesCitacoes: [
      { nome: 'Sistema FNET B3 / CVM', url: 'https://fnet.bmfbovespa.com.br', detalhe: 'Documentação regulatória oficial arquivada na CVM' },
      { nome: 'XP Asset Management - RI', url: 'https://xpasset.com.br', detalhe: 'Página oficial de Relações com Investidores' },
      { nome: 'B3 - Brasil, Bolsa, Balcão', url: 'https://www.b3.com.br', detalhe: 'Cotações, negociação e avisos oficiais' }
    ],
    statusDados: 'completo',
    observacaoIntegridade: 'Dados extraídos de relatórios oficiais CVM/B3 e documentos gerenciais da gestora. Proventos passados não representam garantia de rentabilidade futura.'
  }
];
