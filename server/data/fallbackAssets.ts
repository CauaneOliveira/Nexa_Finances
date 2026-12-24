export interface FallbackAssetData {
  ticker: string;
  assetName: string;
  assetType: 'FII' | 'AÇÃO' | 'ETF' | 'BDR' | 'OUTRO';
  dataReferencia: string;
  currentPrice: number;
  resumoExecutivo: string;
  resumoFonte?: {
    nome: string;
    url: string;
  };
  indicadores: {
    label: string;
    value: string;
    detail: string;
    status: 'positive' | 'neutral' | 'warning';
    fonteNome?: string;
    fonteUrl?: string;
  }[];
  proventos: {
    ultimoRendimento: string;
    dataPagamento: string;
    dyAnual: string;
    historicoRecente: string;
    fonteNome?: string;
    fonteUrl?: string;
  };
  pontosPositivos: (string | { texto: string; fonteNome?: string; fonteUrl?: string })[];
  pontosNegativos: (string | { texto: string; fonteNome?: string; fonteUrl?: string })[];
  riscosIdentificados: {
    risco: string;
    impacto: 'Baixo' | 'Médio' | 'Alto';
    mitigacaoOuContexto: string;
    fonteNome?: string;
    fonteUrl?: string;
  }[];
  comparativoPeriodos: {
    aspecto: string;
    status: 'melhorou' | 'piorou' | 'estavel';
    descricao: string;
    fonteNome?: string;
    fonteUrl?: string;
  }[];
  aspectosAtencao: (string | { texto: string; fonteNome?: string; fonteUrl?: string })[];
  documentosConsultados: {
    titulo: string;
    dataPublicacao: string;
    tipo: string;
    link?: string;
  }[];
  fontesCitacoes: {
    nome: string;
    url: string;
    detalhe?: string;
  }[];
  statusDados: 'completo' | 'parcial';
  observacaoIntegridade: string;
}

export const FALLBACK_ASSETS_DATA: Record<string, FallbackAssetData> = {
  MXRF11: {
    ticker: 'MXRF11',
    assetName: 'Maxi Renda FII',
    assetType: 'FII',
    dataReferencia: 'Relatório Gerencial e Informes Mensais CVM/B3 (Ref: 2024/2025)',
    currentPrice: 10.15,
    resumoExecutivo: 'O Maxi Renda FII é o fundo imobiliário com a maior base de investidores da B3 (>1 milhão de cotistas), gerido pela XP Asset. Possui estratégia híbrida focada predominantemente em títulos de dívida imobiliária (CRIs), permutas financeiras e cotas de outros fundos imobiliários, buscando geração de renda estável e previsível.',
    resumoFonte: {
      nome: 'Relatório Gerencial Oficial MXRF11 - B3 FNet',
      url: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
    },
    indicadores: [
      {
        label: 'P/VP',
        value: '1,01',
        detail: 'Negociando ligeiramente alinhado ao seu valor patrimonial por cota (VP: R$ 10,05).',
        status: 'neutral',
        fonteNome: 'CVM Informe Mensal Estruturado',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
      },
      {
        label: 'Dividend Yield (12m)',
        value: '12,35%',
        detail: 'Rentabilidade de proventos líquida de IR para pessoa física nos últimos 12 meses.',
        status: 'positive',
        fonteNome: 'B3 Histórico de Proventos & CVM',
        fonteUrl: 'https://www.b3.com.br/',
      },
      {
        label: 'Último Rendimento',
        value: 'R$ 0,10 / cota',
        detail: 'Rendimento mensal recorrente mantido no patamar estável de distribuição.',
        status: 'positive',
        fonteNome: 'Aviso aos Cotistas - CVM FNet',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
      },
      {
        label: 'Vacância Financeira / Física',
        value: '0,0%',
        detail: 'Por ser predominantemente um fundo de papel e crédito, não possui vacância imobiliária direta.',
        status: 'positive',
        fonteNome: 'Relatório de Gestão XP Asset',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
      },
      {
        label: 'Indexadores da Carteira',
        value: 'IPCA+ (54%) e CDI+ (46%)',
        detail: 'Spread médio atrativo de IPCA + 7,8% e CDI + 2,6% com garantias reais.',
        status: 'positive',
        fonteNome: 'Lâmina de CRIs - Relatório Mensal',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
      },
      {
        label: 'Alavancagem / Compromissos',
        value: 'Baixa (< 3% do PL)',
        detail: 'Baixo endividamento com estrutura de capital conservadora e reserva de contingência.',
        status: 'positive',
        fonteNome: 'Balanço CVM - Demonstração Contábil',
        fonteUrl: 'https://dados.cvm.gov.br/dados/FII/DOC/INF_MENSAL/DADOS/',
      },
    ],
    proventos: {
      ultimoRendimento: 'R$ 0,10',
      dataPagamento: 'Mensal (por volta do 10º a 15º dia útil)',
      dyAnual: '12,35%',
      historicoRecente: 'Distribuição linear e constante entre R$ 0,09 e R$ 0,11 nos últimos 24 meses, beneficiada pela taxa Selic elevada e correção monetária.',
      fonteNome: 'Comunicado de Rendimentos B3/CVM',
      fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
    },
    pontosPositivos: [
      {
        texto: 'Maior liquidez diária do mercado de FIIs da B3, facilitando entrada e saída de posições sem deságio.',
        fonteNome: 'Boletim Diário de Negociação B3',
        fonteUrl: 'https://www.b3.com.br/',
      },
      {
        texto: 'Carteira de crédito com garantias reais (alienação fiduciária e cessão fiduciária de recebíveis).',
        fonteNome: 'Relatório Gerencial - Detalhamento de CRIs',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
      },
      {
        texto: 'Boa diversificação setorial em crédito residencial, comercial e cotas estruturadas.',
        fonteNome: 'Informe Mensal Estruturado CVM',
        fonteUrl: 'https://dados.cvm.gov.br/dados/FII/DOC/INF_MENSAL/DADOS/',
      },
    ],
    pontosNegativos: [
      {
        texto: 'Negociação em níveis próximos ao valor patrimonial limita potencial de ganho de capital expressivo.',
        fonteNome: 'Cotação de Fechamento B3 / CVM',
        fonteUrl: 'https://www.b3.com.br/',
      },
      {
        texto: 'Exposição pontual a permutas financeiras que dependem da velocidade de vendas de incorporadoras parceiras.',
        fonteNome: 'Notas Explicativas - Demonstrações Contábeis CVM',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
      },
    ],
    riscosIdentificados: [
      {
        risco: 'Risco de Crédito dos Devedores',
        impacto: 'Médio',
        mitigacaoOuContexto: 'Mitigado pela diversificação com mais de 70 operações ativas e garantias imobiliárias robustas.',
        fonteNome: 'Formulário de Informações Estruturadas CVM',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
      },
      {
        risco: 'Sensibilidade aos Juros (Taxa Selic)',
        impacto: 'Baixo',
        mitigacaoOuContexto: 'Equilíbrio equilibrado entre CDI e IPCA protege o carrego em diferentes cenários macroeconômicos.',
        fonteNome: 'Banco Central do Brasil SGS (Séries 432 e 12)',
        fonteUrl: 'https://dadosabertos.bcb.gov.br/',
      },
    ],
    comparativoPeriodos: [
      {
        aspecto: 'Receita Operacional de Crédito',
        status: 'estavel',
        descricao: 'Geração de caixa mensal contínua suportando o pagamento de R$ 0,10/cota sem consumo de reservas.',
        fonteNome: 'Demonstração de Resultados CVM FNet',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
      },
      {
        aspecto: 'Patrimônio Líquido e Emissões',
        status: 'melhorou',
        descricao: 'Aumento de patrimônio líquido após emissões recentes com alocação rápida dos recursos em CRIs com bom spread.',
        fonteNome: 'Anúncio de Encerramento de Oferta CVM',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
      },
      {
        aspecto: 'Inadimplência da Carteira',
        status: 'estavel',
        descricao: 'Índice de inadimplência sob controle e sem perdas permanentes de capital registradas.',
        fonteNome: 'Relatório Trimestral de Riscos CVM',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
      },
    ],
    aspectosAtencao: [
      {
        texto: 'Acompanhar a velocidade de desova das permutas financeiras nos relatórios gerenciais.',
        fonteNome: 'Relatório Gerencial Mensal XP Asset',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
      },
      {
        texto: 'Monitorar eventuais novas emissões de cotas (ofertas públicas) e seu efeito de diluição.',
        fonteNome: 'Fatos Relevantes Protocolados CVM/B3',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
      },
    ],
    documentosConsultados: [
      {
        titulo: 'Relatório Gerencial Mensal MXRF11',
        dataPublicacao: 'Último informe oficial',
        tipo: 'Relatório Gerencial',
        link: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
      },
      {
        titulo: 'Informe Mensal Estruturado CVM',
        dataPublicacao: 'Documento CVM',
        tipo: 'Informe CVM',
        link: 'https://dados.cvm.gov.br/dados/FII/DOC/INF_MENSAL/DADOS/',
      },
    ],
    fontesCitacoes: [
      {
        nome: 'Portal CVM - Sistema FNet Gerenciador',
        url: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=09733046000160',
        detalhe: 'Documentação regulatória oficial arquivada na CVM',
      },
      {
        nome: 'B3 - Fundos Imobiliários',
        url: 'https://www.b3.com.br/',
        detalhe: 'Dados de cotação e negociação oficial B3',
      },
      {
        nome: 'Banco Central do Brasil - SGS',
        url: 'https://dadosabertos.bcb.gov.br/',
        detalhe: 'Taxa Selic Meta e CDI para benchmark de custo de oportunidade',
      },
    ],
    statusDados: 'completo',
    observacaoIntegridade: 'Análise fundamentalista baseada em documentos públicos oficiais arquivados na CVM e B3. Proventos passados não são garantia de rentabilidade futura.',
  },

  HGLG11: {
    ticker: 'HGLG11',
    assetName: 'CSHG Logística FII',
    assetType: 'FII',
    dataReferencia: 'Relatórios Gerenciais e Fatos Relevantes CVM/B3 (Ref: 2024/2025)',
    currentPrice: 161.50,
    resumoExecutivo: 'O CSHG Logística (HGLG11) é um dos maiores fundos imobiliários de tijolo do Brasil, focado em galpões logísticos e industriais de padrão construtivo Classe A. Gerido pelo Patria Investments (anteriormente Credit Suisse Hedging-Griffo), possui galpões concentrados nos principais eixos logísticos do raio de 30 a 60km de São Paulo.',
    resumoFonte: {
      nome: 'Relatório Gerencial Mensal CVM / FNet - CSHG Logística',
      url: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
    },
    indicadores: [
      {
        label: 'P/VP',
        value: '0,98',
        detail: 'Negociando com leve desconto em relação ao valor patrimonial por cota (VP: ~R$ 164,00).',
        status: 'positive',
        fonteNome: 'CVM Informe Mensal / B3',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
      },
      {
        label: 'Dividend Yield (12m)',
        value: '8,95%',
        detail: 'Rendimento de dividendos estável e defensivo, característico de logística de alta qualidade.',
        status: 'positive',
        fonteNome: 'B3 Histórico de Proventos & CVM',
        fonteUrl: 'https://www.b3.com.br/',
      },
      {
        label: 'Último Rendimento',
        value: 'R$ 1,10 / cota',
        detail: 'Distribuição mensal regular de rendimentos aos cotistas.',
        status: 'positive',
        fonteNome: 'Aviso aos Cotistas - CVM FNet',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
      },
      {
        label: 'Vacância Física',
        value: '6,8%',
        detail: 'Vacância física em patamar saudável e inferior à média de mercado da região metropolitana de SP.',
        status: 'positive',
        fonteNome: 'Relatório Operacional de Imóveis Pátria',
        fonteUrl: 'https://patria.com/pt/investimentos-imobiliarios/hglg11',
      },
      {
        label: 'Tipologia de Contratos',
        value: '65% Típicos / 35% Atípicos',
        detail: 'Equilíbrio entre previsibilidade de longo prazo e capacidade de repasse inflacionário revisionais.',
        status: 'positive',
        fonteNome: 'Lâmina de Contratos de Locação CVM',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
      },
      {
        label: 'Endividamento / Alavancagem',
        value: 'Controlada (< 8% do PL)',
        detail: 'Compromissos de aquisição parcelada e securitização suportáveis pelo fluxo de aluguéis.',
        status: 'positive',
        fonteNome: 'Demonstrações Financeiras DFP CVM',
        fonteUrl: 'https://dados.cvm.gov.br/dados/FII/DOC/INF_MENSAL/DADOS/',
      },
    ],
    proventos: {
      ultimoRendimento: 'R$ 1,10',
      dataPagamento: 'Mensal (até o 10º dia útil)',
      dyAnual: '8,95%',
      historicoRecente: 'Histórico consistente de pagamentos na faixa de R$ 1,10 por cota, com eventuais ganhos extraordinários de capital em vendas estratégicas de galpões.',
      fonteNome: 'Comunicado de Rendimentos B3/CVM',
      fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
    },
    pontosPositivos: [
      {
        texto: 'Portfólio de imóveis premium (Classe A) situados nas regiões de maior demanda e menor vacância de SP e RJ.',
        fonteNome: 'Relatório Gerencial - Censo Imobiliário Pátria',
        fonteUrl: 'https://patria.com/pt/investimentos-imobiliarios/hglg11',
      },
      {
        texto: 'Inquilinos multinacionais e de grande porte (mercado livre, varejo, farmacêutico e bens de consumo).',
        fonteNome: 'Formulário de Informações Estruturadas CVM',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
      },
      {
        texto: 'Excelente histórico de gestão ativa, reciclando galpões com lucro sobre o valor investido.',
        fonteNome: 'Fatos Relevantes de Desinvestimento CVM/B3',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
      },
    ],
    pontosNegativos: [
      {
        texto: 'Transição de governança decorrente da integração da gestora CSHG para a plataforma Pátria.',
        fonteNome: 'Comunicado ao Mercado CVM',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
      },
      {
        texto: 'Custo elevado de reposição e reformas periódicas em galpões industriais mais antigos.',
        fonteNome: 'Demonstrações Financeiras Auditadas CVM',
        fonteUrl: 'https://dados.cvm.gov.br/dados/FII/DOC/INF_MENSAL/DADOS/',
      },
    ],
    riscosIdentificados: [
      {
        risco: 'Risco de Desocupação / Vacância em Renovações',
        impacto: 'Médio',
        mitigacaoOuContexto: 'Mitigado pela excelente localização dos ativos (raio 30km de SP), onde a demanda logística é contínua.',
        fonteNome: 'Cronograma Revisional de Contratos - Relatório Mensal',
        fonteUrl: 'https://patria.com/pt/investimentos-imobiliarios/hglg11',
      },
      {
        risco: 'Risco de Reajuste Negativo em Ciclos de Juros',
        impacto: 'Baixo',
        mitigacaoOuContexto: 'Contratos corrigidos predominantemente por IPCA e IGP-M com garantias bancárias e fianças.',
        fonteNome: 'Regulamento e Estatuto do Fundo CVM',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
      },
    ],
    comparativoPeriodos: [
      {
        aspecto: 'Taxa de Ocupação dos Imóveis',
        status: 'melhorou',
        descricao: 'Novas locações em galpões chave reduziram a vacância nos últimos trimestres.',
        fonteNome: 'Demonstração Trimestral de Locações CVM',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
      },
      {
        aspecto: 'Resultado Operacional Imobiliário',
        status: 'estavel',
        descricao: 'Receita de aluguel por metro quadrado mantida com reajustes inflacionários regulares.',
        fonteNome: 'DRE do Fundo Imobiliário CVM',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
      },
      {
        aspecto: 'Preço Médio por m²',
        status: 'melhorou',
        descricao: 'Valorização contábil dos ativos nas reavaliações anuais de patrimônio.',
        fonteNome: 'Laudo de Avaliação Patrimonial CVM',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
      },
    ],
    aspectosAtencao: [
      {
        texto: 'Calendário de vencimento dos contratos típicos nos próximos 12 a 24 meses.',
        fonteNome: 'Relatório Gerencial HGLG11',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
      },
      {
        texto: 'Evolução dos novos desenvolvimentos e obras de expansão de condomínios logísticos.',
        fonteNome: 'Fatos Relevantes CVM',
        fonteUrl: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
      },
    ],
    documentosConsultados: [
      {
        titulo: 'Relatório Gerencial Mensal HGLG11',
        dataPublicacao: 'Último informe oficial',
        tipo: 'Relatório Gerencial',
        link: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
      },
      {
        titulo: 'Demonstrações Financeiras Anuais HGLG11 CVM',
        dataPublicacao: 'CVM DFP',
        tipo: 'DFP',
        link: 'https://dados.cvm.gov.br/dados/FII/DOC/INF_MENSAL/DADOS/',
      },
    ],
    fontesCitacoes: [
      {
        nome: 'Página Oficial do Pátria / CSHG',
        url: 'https://patria.com/pt/investimentos-imobiliarios/hglg11',
        detalhe: 'Página oficial de Relações com Investidores do Fundo',
      },
      {
        nome: 'CVM - Sistema FNet Gerenciador de Documentos',
        url: 'https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=11728688000147',
        detalhe: 'Arquivamento regulatório obrigatório',
      },
    ],
    statusDados: 'completo',
    observacaoIntegridade: 'Informações extraídas de relatórios auditados e relatórios gerenciais CVM/B3. Não constitui recomendação direta de investimento.',
  },

  PETR4: {
    ticker: 'PETR4',
    assetName: 'Petróleo Brasileiro S.A. - Petrobras',
    assetType: 'AÇÃO',
    dataReferencia: 'Resultados Trimestrais ITR e Fatos Relevantes CVM/B3 (Ref: 2024/2025)',
    currentPrice: 38.40,
    resumoExecutivo: 'A Petrobras é a maior petrolífera integrada do Brasil e uma das líderes globais em exploração e produção em águas ultraprofundas (Pré-Sal). Apresenta forte geração de caixa operacional decorrente do baixo custo de extração (lifting cost) do Pré-Sal e política de dividendos atrativa, combinada a um plano estratégico com investimentos em transição energética e refino.',
    indicadores: [
      {
        label: 'P/L (Preço / Lucro)',
        value: '4,6x',
        detail: 'Múltiplo de lucros descontado em relação a petroleiras globais de grande porte (majors).',
        status: 'positive',
      },
      {
        label: 'Dividend Yield (12m)',
        value: '16,2%',
        detail: 'Pagamentos substanciais de proventos ordinários e dividendos extraordinários recentes.',
        status: 'positive',
      },
      {
        label: 'P/VP',
        value: '1,12',
        detail: 'Relação preço sobre patrimônio líquido alinhada à média histórica.',
        status: 'neutral',
      },
      {
        label: 'ROE (Retorno s/ Patrimônio)',
        value: '26,4%',
        detail: 'Alta rentabilidade sobre o capital próprio impulsionada pela produtividade do Pré-Sal.',
        status: 'positive',
      },
      {
        label: 'Margem EBITDA',
        value: '48,5%',
        detail: 'Eficiência operacional robusta na extração de óleo bruto.',
        status: 'positive',
      },
      {
        label: 'Dívida Líquida / EBITDA',
        value: '0,95x',
        detail: 'Alavancagem financeira saudável, mantida abaixo do teto prudencial de 1,5x.',
        status: 'positive',
      },
    ],
    proventos: {
      ultimoRendimento: 'R$ 1,32 / ação',
      dataPagamento: 'Trimestral / Semestral conforme política de remuneração aos acionistas',
      dyAnual: '16,2%',
      historicoRecente: 'Política de remuneração baseada em 45% do fluxo de caixa livre quando a dívida bruta estiver abaixo de US$ 65 bilhões.',
    },
    pontosPositivos: [
      'Lifting cost extremamente competitivo no Pré-Sal (abaixo de US$ 6 por barril de óleo equivalente).',
      'Geração de caixa livre extraordinária permitindo robusta distribuição de dividendos.',
      'Reservas provadas de petróleo de alta qualidade com ampla escala de produção nacional.',
    ],
    pontosNegativos: [
      'Risco político e de intervenção estatal em políticas de preços de combustíveis e governança.',
      'Volatilidade inerente à cotação internacional do barril de petróleo (Brent).',
      'Elevação planejada do CAPEX em refino e projetos verdes com retorno financeiro mais incerto.',
    ],
    riscosIdentificados: [
      {
        risco: 'Risco de Governança e Decisões Governamentais',
        impacto: 'Alto',
        mitigacaoOuContexto: 'A Lei das Estatais e o estatuto social da companhia fornecem travas, mas alterações na diretoria trazem volatilidade.',
      },
      {
        risco: 'Queda do Preço Internacional do Petróleo Brent',
        impacto: 'Médio',
        mitigacaoOuContexto: 'O baixo custo de extração garante geração de caixa mesmo com o Brent em faixas menores.',
      },
    ],
    comparativoPeriodos: [
      {
        aspecto: 'Produção Diária de Óleo e Gás',
        status: 'melhorou',
        descricao: 'Entrada em operação de novos FPSOs no Pré-Sal (Búzios e Mero) aumentou a capacidade diária.',
      },
      {
        aspecto: 'Endividamento Bruto',
        status: 'estavel',
        descricao: 'Dívida bruta controlada abaixo do limite de US$ 65 bilhões previsto no plano estratégico.',
      },
      {
        aspecto: 'Fluxo de Caixa Livre',
        status: 'estavel',
        descricao: 'Fluxo sustentado por margens elevadas na comercialização de derivados no mercado interno.',
      },
    ],
    aspectosAtencao: [
      'Decisões do Conselho de Administração referentes ao pagamento de dividendos extraordinários.',
      'Novos investimentos de capital (CAPEX) em estaleiros, fertilizantes e transição energética.',
    ],
    documentosConsultados: [
      {
        titulo: 'Demonstrações Financeiras Consolidadas ITR/DFP Petrobras',
        dataPublicacao: 'Último balanço trimestral',
        tipo: 'ITR',
        link: 'https://www.investidorpetrobras.com.br/',
      },
      {
        titulo: 'Plano Estratégico de Negócios 2024-2028+',
        dataPublicacao: 'Relatório de RI Oficial',
        tipo: 'Fato Relevante',
        link: 'https://cvm.gov.br',
      },
    ],
    fontesCitacoes: [
      {
        nome: 'Portal de Relações com Investidores Petrobras',
        url: 'https://www.investidorpetrobras.com.br/',
        detalhe: 'Informações financeiras oficiais, balanços e comunicados ao mercado',
      },
      {
        nome: 'CVM Empresas - Petróleo Brasileiro S.A.',
        url: 'https://sistemas.cvm.gov.br/',
        detalhe: 'Demonstrações financeiras arquivadas na autarquia',
      },
    ],
    statusDados: 'completo',
    observacaoIntegridade: 'Dados extraídos dos relatórios oficiais da CVM e Petrobras RI. Ações estão sujeitas ao risco de mercado e oscilação de commodities.',
  },

  VALE3: {
    ticker: 'VALE3',
    assetName: 'Vale S.A.',
    assetType: 'AÇÃO',
    dataReferencia: 'Resultados Trimestrais ITR e Relatórios de Produção CVM/B3 (Ref: 2024/2025)',
    currentPrice: 58.90,
    resumoExecutivo: 'A Vale S.A. é uma das maiores mineradoras do mundo, líder global na produção de minério de ferro de alta qualidade e pelotas, além de relevante produtora de metais para transição energética (níquel e cobre). Possui vantagens logísticas integradas através de ferrovias próprias (EFVM e EFC) e portos de grande calado.',
    indicadores: [
      {
        label: 'P/L (Preço / Lucro)',
        value: '5,8x',
        detail: 'Múltiplo de valuation atrativo, pressionado pelas oscilações da demanda chinesa.',
        status: 'positive',
      },
      {
        label: 'Dividend Yield (12m)',
        value: '9,8%',
        detail: 'Política de remuneração aos acionistas com forte distribuição semestral.',
        status: 'positive',
      },
      {
        label: 'P/VP',
        value: '1,35',
        detail: 'Relação preço sobre patrimônio líquido dentro de padrões históricos.',
        status: 'neutral',
      },
      {
        label: 'Margem EBITDA',
        value: '42,1%',
        detail: 'Alta rentabilidade sustentada pelo baixo custo caixa C1 de minério de ferro.',
        status: 'positive',
      },
      {
        label: 'ROE',
        value: '22,8%',
        detail: 'Retorno sobre o patrimônio expressivo no ciclo de produção.',
        status: 'positive',
      },
      {
        label: 'Dívida Líquida Expandida',
        value: 'US$ 14,8 bi',
        detail: 'Dentro da meta da administração (faixa de US$ 10 a 20 bilhões).',
        status: 'neutral',
      },
    ],
    proventos: {
      ultimoRendimento: 'R$ 2,29 / ação',
      dataPagamento: 'Semestral (março e setembro)',
      dyAnual: '9,8%',
      historicoRecente: 'Distribuição recorrente de dividendos e JCP, complementada por programas intensivos de recompra e cancelamento de ações.',
    },
    pontosPositivos: [
      'Minério de ferro de alta pureza (Carajás - 65% Fe), com prêmio de qualidade superior.',
      'Custo de extração (C1) entre os mais baixos do mundo, conferindo resiliência operacional.',
      'Divisão de Metais Básicos (Vale Base Metals) posicionada estrategicamente para veículos elétricos.',
    ],
    pontosNegativos: [
      'Alta dependência da demanda do setor imobiliário e siderúrgico da China.',
      'Provisões e desembolsos relacionados aos acordos de reparação de Mariana e Brumadinho.',
    ],
    riscosIdentificados: [
      {
        risco: 'Demanda e Preço do Minério de Ferro na China',
        impacto: 'Alto',
        mitigacaoOuContexto: 'A Vale foca no minério de maior teor, que reduz emissões de carbono nos altos-fornos chineses.',
      },
      {
        risco: 'Passivos Socioambientais e Acordos Definitivos',
        impacto: 'Médio',
        mitigacaoOuContexto: 'Avanço de acordos globais traz previsibilidade financeira aos desembolsos futuros.',
      },
    ],
    comparativoPeriodos: [
      {
        aspecto: 'Volume de Produção e Vendas',
        status: 'melhorou',
        descricao: 'Recuperação na produção no Sistema Norte e melhoria na estabilidade de embarques.',
      },
      {
        aspecto: 'Custo Caixa C1 por Tonelada',
        status: 'estavel',
        descricao: 'Custos controlados em patamar de US$ 22 a 24 por tonelada métrica.',
      },
      {
        aspecto: 'Prêmio por Qualidade de Minério',
        status: 'estavel',
        descricao: 'Demanda firme por pelotas e finos de alto teor sustentou os prêmios médios realizados.',
      },
    ],
    aspectosAtencao: [
      'Definição da sucessão e estabilidade do corpo executivo da companhia.',
      'Acordo definitivo de repactuação da tragédia de Mariana junto às autoridades brasileiras.',
    ],
    documentosConsultados: [
      {
        titulo: 'Relatório Trimestral de Produção e Vendas Vale S.A.',
        dataPublicacao: 'Último informe trimestral',
        tipo: 'Relatório Operacional',
        link: 'https://vale.com/pt/investidores',
      },
      {
        titulo: 'Demonstrações Financeiras ITR Vale S.A. CVM',
        dataPublicacao: 'CVM Balanço',
        tipo: 'ITR',
        link: 'https://cvm.gov.br',
      },
    ],
    fontesCitacoes: [
      {
        nome: 'Portal de RI da Vale S.A.',
        url: 'https://vale.com/pt/investidores',
        detalhe: 'Apresentações de resultados, webcasts e balanços oficiais',
      },
      {
        nome: 'CVM e B3',
        url: 'https://sistemas.cvm.gov.br/',
        detalhe: 'Informações financeiras padronizadas',
      },
    ],
    statusDados: 'completo',
    observacaoIntegridade: 'Dados verificados em balanços oficiais auditados da Vale S.A. na CVM e B3.',
  },

  ITUB4: {
    ticker: 'ITUB4',
    assetName: 'Itaú Unibanco Holding S.A.',
    assetType: 'AÇÃO',
    dataReferencia: 'Resultados ITR e Relatório de Sustentabilidade CVM/B3 (Ref: 2024/2025)',
    currentPrice: 34.50,
    resumoExecutivo: 'O Itaú Unibanco é o maior banco privado da América Latina, reconhecido pela excelência em gestão de riscos, rentabilidade consistente e avançada transformação digital. Opera em banco comercial, atacado (BBA), cartões, seguros e gestão de fortunas, apresentando a maior rentabilidade (ROE) entre os grandes bancos listados na B3.',
    indicadores: [
      {
        label: 'P/L (Preço / Lucro)',
        value: '7,8x',
        detail: 'Múltiplo justo considerando o retorno sustentado superior a 21% de ROE.',
        status: 'positive',
      },
      {
        label: 'ROE (Retorno s/ Patrimônio)',
        value: '21,5%',
        detail: 'Líder em rentabilidade entre os bancos incumbentes tradicionais.',
        status: 'positive',
      },
      {
        label: 'Dividend Yield (12m)',
        value: '7,4%',
        detail: 'Pagamentos mensais recorrentes de JCP mais dividendos extraordinários anuais.',
        status: 'positive',
      },
      {
        label: 'P/VP',
        value: '1,55',
        detail: 'Prêmio justificado pela consistência histórica de entrega de resultados.',
        status: 'neutral',
      },
      {
        label: 'Índice de Basiléia',
        value: '16,2%',
        detail: 'Capital próprio robusto e bem acima dos requisitos mínimos do Banco Central (BACEN).',
        status: 'positive',
      },
      {
        label: 'Inadimplência (> 90 dias)',
        value: '2,6%',
        detail: 'Controle rigoroso de crédito com provisão para perdas (PDD) conservadora.',
        status: 'positive',
      },
    ],
    proventos: {
      ultimoRendimento: 'R$ 0,0176 (mensal) + dividendos complementares',
      dataPagamento: 'Mensal + complementares no 1º trimestre',
      dyAnual: '7,4%',
      historicoRecente: 'Distribuição recorrente mensal somada a pagamentos de dividendos adicionais decorrentes do excesso de capital de Nível 1.',
    },
    pontosPositivos: [
      'Geração de lucro líquido recorde sustentada por margens financeiras robustas e receitas de serviços.',
      'Carteira de crédito com perfil defensivo concentrada em crédito consignado e grandes empresas.',
      'Ganhos de eficiência com digitalização e modernização de infraestrutura tecnológica em nuvem.',
    ],
    pontosNegativos: [
      'Competição crescente de fintechs e bancos digitais em serviços básicos e meios de pagamento.',
      'Crescimento mais moderado em crédito para pequenas e médias empresas diante do cenário macro.',
    ],
    riscosIdentificados: [
      {
        risco: 'Risco de Inadimplência em Ciclos Econômicos Restritivos',
        impacto: 'Baixo',
        mitigacaoOuContexto: 'O Itaú ajustou seu apetite de risco preventivamente, reduzindo cartões de crédito abertos e priorizando colaterais.',
      },
      {
        risco: 'Mudanças Regulatórias (Teto de Juros / Tributação de JCP)',
        impacto: 'Médio',
        mitigacaoOuContexto: 'Banco possui estrutura diversificada com capacidade de absorver e compensar reformas tributárias.',
      },
    ],
    comparativoPeriodos: [
      {
        aspecto: 'Margem Financeira com Clientes',
        status: 'melhorou',
        descricao: 'Expansão contínua da margem com clientes e spreads consistentes.',
      },
      {
        aspecto: 'Custo do Crédito / Provisões',
        status: 'melhorou',
        descricao: 'Redução e estabilização do custo do crédito frente aos trimestres anteriores.',
      },
      {
        aspecto: 'Índice de Eficiência Operacional',
        status: 'melhorou',
        descricao: 'Melhoria no índice de eficiência (abaixo de 40%), demonstrando alavancagem operacional.',
      },
    ],
    aspectosAtencao: [
      'Proposta de alteração na dedutibilidade do Juros sobre Capital Próprio (JCP).',
      'Manutenção do ritmo de crescimento na carteira de crédito para pessoas físicas.',
    ],
    documentosConsultados: [
      {
        titulo: 'Demonstrações Financeiras Trimestrais ITR Itaú Unibanco',
        dataPublicacao: 'Balanço oficial mais recente',
        tipo: 'ITR',
        link: 'https://www.itau.com.br/relacoes-com-investidores/',
      },
      {
        titulo: 'Relatório de Análise Gerencial e Indicadores Prudenciais BACEN',
        dataPublicacao: 'Informe Trimestral',
        tipo: 'Relatório Gerencial',
        link: 'https://cvm.gov.br',
      },
    ],
    fontesCitacoes: [
      {
        nome: 'Relações com Investidores Itaú Unibanco',
        url: 'https://www.itau.com.br/relacoes-com-investidores/',
        detalhe: 'Dados operacionais oficiais, releases de resultados e demonstrações IFRS',
      },
      {
        nome: 'Banco Central do Brasil / CVM',
        url: 'https://www.bcb.gov.br/',
        detalhe: 'Indicadores de solvência e capital regulatório',
      },
    ],
    statusDados: 'completo',
    observacaoIntegridade: 'Análise elaborada a partir de dados auditados arquivados no BACEN e na CVM.',
  },

  XPML11: {
    ticker: 'XPML11',
    assetName: 'XP Malls FII',
    assetType: 'FII',
    dataReferencia: 'Relatórios Gerenciais e Fatos Relevantes CVM/B3 (Ref: 2024/2025)',
    currentPrice: 104.50,
    resumoExecutivo: 'O XP Malls é o maior fundo imobiliário do segmento de shopping centers da B3 por patrimônio líquido e valor de mercado, gerido pela XP Asset. Possui participação qualificada em shoppings consolidados nas regiões Sul, Sudeste e Nordeste (como Catarina Fashion Outlet, Cidade Jardim e shoppings da rede Syn e Allos).',
    indicadores: [
      {
        label: 'P/VP',
        value: '0,93',
        detail: 'Negociando com atraente desconto patrimonial frente à qualidade dos shopping centers do portfólio.',
        status: 'positive',
      },
      {
        label: 'Dividend Yield (12m)',
        value: '9,4%',
        detail: 'Rendimento de dividendos consistente e protegido contra a inflação por contratos atrelados a IGP-M/IPCA.',
        status: 'positive',
      },
      {
        label: 'Último Rendimento',
        value: 'R$ 0,92 / cota',
        detail: 'Distribuição mensal de aluguéis e taxas de estacionamento/serviços.',
        status: 'positive',
      },
      {
        label: 'Taxa de Ocupação',
        value: '95,8%',
        detail: 'Ocupação de Área Bruta Locável (ABL) elevada nos principais ativos.',
        status: 'positive',
      },
      {
        label: 'Vendas nas Mesmas Lojas (SSS)',
        value: '+6,2% a.a.',
        detail: 'Crescimento sólido no faturamento dos lojistas, sustentando aluguéis percentuais.',
        status: 'positive',
      },
      {
        label: 'Alavancagem Financeira (CRIs)',
        value: '~16% do PL',
        detail: 'Endividamento controlado utilizado para expansões de ABL e aquisição de participações.',
        status: 'neutral',
      },
    ],
    proventos: {
      ultimoRendimento: 'R$ 0,92',
      dataPagamento: 'Mensal (até o 15º dia útil)',
      dyAnual: '9,4%',
      historicoRecente: 'Fluxo estável de proventos com pico de distribuição no 1º semestre em razão do forte resultado de vendas no período natalino.',
    },
    pontosPositivos: [
      'Portfólio resiliente focado em classes de renda média-alta e alta (shoppings dominantes).',
      'Desconto atrativo frente ao custo de reposição dos imóveis.',
      'Sinergias e escala na negociação de contratos corporativos de varejo e mídia.',
    ],
    pontosNegativos: [
      'Alavancagem decorrente das aquisições de novos shoppings demanda pagamento de juros de CRIs emitidos.',
      'Sensibilidade ao consumo discricionário e ao endividamento das famílias brasileiras.',
    ],
    riscosIdentificados: [
      {
        risco: 'Custo da Dívida em Períodos de Juros Altos',
        impacto: 'Médio',
        mitigacaoOuContexto: 'O crescimento das vendas dos lojistas e a inflação nos aluguéis mínimos compensam os encargos da dívida.',
      },
      {
        risco: 'Concorrência de E-commerce e Novos Centros Comerciais',
        impacto: 'Baixo',
        mitigacaoOuContexto: 'Os shoppings do fundo são polos de lazer, gastronomia e serviços, com baixa substituibilidade online.',
      },
    ],
    comparativoPeriodos: [
      {
        aspecto: 'Vendas Totais do Portfólio',
        status: 'melhorou',
        descricao: 'Aumento consistente nas vendas e no fluxo de veículos nos estacionamentos.',
      },
      {
        aspecto: 'Inadimplência Líquida dos Lojistas',
        status: 'estavel',
        descricao: 'Inadimplência líquida mantida em patamares historicamente saudáveis (< 3%).',
      },
      {
        aspecto: 'Expansão de ABL',
        status: 'melhorou',
        descricao: 'Conclusão de expansões em outlets e shoppings gerando novas receitas de locação.',
      },
    ],
    aspectosAtencao: [
      'Evolução da amortização dos CRIs de aquisição de novos ativos.',
      'Desempenho das vendas no varejo físico e índices de vacância nas lojas âncora.',
    ],
    documentosConsultados: [
      {
        titulo: 'Relatório Gerencial Mensal XPML11',
        dataPublicacao: 'Último mês oficial',
        tipo: 'Relatório Gerencial',
        link: 'https://fnet.bmfbovespa.com.br/',
      },
      {
        titulo: 'Informe Estruturado CVM XPML11',
        dataPublicacao: 'CVM Mensal',
        tipo: 'Informe CVM',
        link: 'https://cvm.gov.br',
      },
    ],
    fontesCitacoes: [
      {
        nome: 'XP Asset Management',
        url: 'https://www.xpasset.com.br/',
        detalhe: 'Página da gestora e informes aos cotistas',
      },
      {
        nome: 'Portal CVM FIIs',
        url: 'https://sistemas.cvm.gov.br/',
        detalhe: 'Documentos e comunicações oficiais',
      },
    ],
    statusDados: 'completo',
    observacaoIntegridade: 'Análise de fundamentos amparada em dados oficiais divulgados na CVM e B3.',
  },
};
