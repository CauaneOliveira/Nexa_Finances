# Nexa Finances

**Gestão financeira pessoal, distribuição inteligente de saldo para metas e análise de investimentos com IA.**

Nexa Finances é um aplicativo web responsivo que ajuda você a organizar receitas e despesas mensais, **distribuir automaticamente o saldo que sobra** entre suas metas e acompanhar sua carteira de investimentos — com um agente de IA que analisa ativos da B3 a partir de fontes oficiais.

> Seus dados financeiros (receitas, despesas, metas, carteira) ficam salvos só no navegador (`localStorage`). Apenas o **ticker** pesquisado no analisador de ativos é enviado ao servidor, que consulta fontes públicas (CVM, B3, Banco Central) e o Google Gemini.

---

## Principais funcionalidades

- **Dashboard** com visão consolidada de receitas, despesas, saldo disponível e progresso das metas
- **Receitas & Despesas** numa tela só: entradas fixas e variáveis, gastos por categoria, vencimento e status (Pago/Pendente)
- **Metas (Alocações)** com duas estratégias de distribuição de saldo:
  - **Percentual fixo** — a meta recebe sempre X% do saldo disponível do mês
  - **Prioridade** — o saldo restante é dividido proporcionalmente entre as metas por peso de prioridade
- **Investimentos**: carteira por categoria (Ações, FIIs, ETFs, BDRs, Renda Fixa, Cripto), percentual ideal e sugestão de aporte para rebalancear
- **Analisador de ativos com IA**: digite um ticker (ex.: `MXRF11`, `PETR4`) e receba indicadores, proventos, riscos e pontos de atenção com links para as fontes
- **Fechamento mensal** e **Histórico** de meses anteriores
- **Modo escuro** e **Exportar / Importar dados** em JSON (backup manual)

---

## Stack técnica

| Camada | Tecnologia |
|---|---|
| Front-end | React 19 + TypeScript, Vite, Tailwind CSS 4 |
| Gráficos / ícones | Recharts, Lucide React |
| Servidor | Node.js + Express 5 (rodando com `tsx`) |
| IA | Google Gemini (`@google/genai`) |
| Dados de mercado | Conectores CVM, B3, Banco Central (SGS), Capital Agora, RI das empresas |
| Persistência | `localStorage` no navegador |

---

## Como rodar o projeto

Pré-requisitos: **Node.js 20.19+** (ou 22+)

```bash
npm install
cp .env.example .env    # opcional: coloque sua GEMINI_API_KEY

npm run dev             # desenvolvimento, http://localhost:3000
npm run build           # gera a versão final em dist/
npm start               # serve a versão final + API, http://localhost:3000
```

### Variáveis de ambiente (`.env`)

| Variável | Para quê | Obrigatória? |
|---|---|---|
| `GEMINI_API_KEY` | Análise de ativos por IA ([criar chave](https://aistudio.google.com/apikey)) | Não — sem ela, o analisador usa só os dados dos conectores e um arquivo de fallback |
| `DADOSB3_API_KEY`, `BOLSAI_API_KEY` | Conectores extras de dados de mercado | Não |
| `PORT` | Porta do servidor | Não (padrão `3000`) |

O resto do app funciona sem nenhuma chave.

### Rodando no celular (Termux / Android)

```bash
# 1. baixar o projeto (na pasta do Termux, não em /sdcard)
pkg install -y git
cd ~
git clone https://github.com/CauaneOliveira/Nexa_Finances.git
cd Nexa_Finances

# 2. instalar tudo (Node.js, dependências, .env e build)
bash termux/instalar.sh

# 3. ligar o servidor
bash termux/iniciar.sh
```

Depois abra **http://localhost:3000** no navegador do celular. O `termux/iniciar.sh` também mostra o endereço para acessar de outros aparelhos na mesma rede.

| Script | O que faz |
|---|---|
| `bash termux/instalar.sh` | Instala Node.js e Git (no Termux), as dependências, cria o `.env` e gera o build |
| `bash termux/iniciar.sh` | Liga o servidor (site + API) na versão final |
| `bash termux/iniciar.sh dev` | Liga em modo desenvolvimento (recarrega ao editar) |
| `bash termux/atualizar.sh` | Baixa a versão mais nova do GitHub e refaz o build |

Os scripts também funcionam em Linux/macOS e no Git Bash do Windows (nesses, instale o Node.js 20.19+ antes).

> Dica: os dados ficam no navegador em que você abriu o app. Use **Configurações → Exportar** para levar seus dados de um aparelho para outro (e **Importar** do outro lado).

### Hospedar no Painel de Apps

O painel roda `npm install` em apps Node, e isso falha quando o painel está na pasta Download do Android (`ENOSYS ... symlink`). Para evitar isso, gere um pacote **já pronto**, que não precisa de instalação:

```bash
npm run empacotar      # no PC: gera release/nexa_finances.zip
```

1. Passe `release/nexa_finances.zip` para o celular.
2. No painel, escolha o arquivo, dê o nome `nexa_finances` e toque em **Enviar**.
3. (Opcional) Em **Variáveis**, crie `GEMINI_API_KEY` para a análise de ativos com IA.

O zip contém o site compilado (`dist/`), o servidor num arquivo só (`server.mjs`) e um `painel.json` que diz ao painel para rodar `node server.mjs --prod` sem etapa de instalação. No celular só é preciso ter o Node instalado (`pkg install nodejs-lts`).

Para atualizar, gere o zip de novo e envie com o **mesmo nome** — o `.env` do app é mantido.

---

## Estrutura do projeto

Organizado **por funcionalidade**: cada aba do app tem sua própria pasta em `src/features/`, o que é usado por mais de uma fica em `src/shared/`, e a API fica em `server/`.

```
Nexa_Finances/
├── termux/                     # instalar.sh, iniciar.sh, atualizar.sh (Termux/Linux)
├── deploy/                     # empacotar-painel.mjs: gera o zip para o Painel de Apps
├── server/                     # API (Express)
│   ├── index.ts                # Servidor: rotas /api, serve o site (dev via Vite, prod via dist/)
│   ├── connectors/             # CVM, B3, Banco Central, Capital Agora, RI + agregador
│   └── data/fallbackAssets.ts  # Análises prontas usadas quando a IA não está disponível
├── public/                     # Arquivos estáticos (favicon)
├── .env.example                # Modelo das variáveis de ambiente
├── index.html
├── vite.config.ts              # Vite + React + Tailwind, alias @ -> src
├── tsconfig.json
├── package.json
└── src/
    ├── main.tsx                # Ponto de entrada
    ├── app/                    # Casca do app
    │   ├── App.tsx             # Layout e troca de abas
    │   ├── navigation.ts       # Itens do menu
    │   └── layout/             # Header (menu desktop + mobile) e Footer
    ├── features/               # Uma pasta por aba
    │   ├── dashboard/          # DashboardPage + components/ (gráficos e cards)
    │   ├── transactions/       # TransactionsPage (receitas e despesas)
    │   ├── goals/              # GoalsPage + components/ (CloseMonthCard)
    │   ├── investments/        # InvestmentsPage + components/ (AssetAnalyzer)
    │   ├── history/            # HistoryPage
    │   └── settings/           # SettingsPage
    └── shared/                 # Usado por várias abas
        ├── components/         # StatCard, GoalProgress
        ├── hooks/              # useTheme (modo claro/escuro)
        ├── services/           # storage.ts, financeService.ts, investmentService.ts
        ├── data/               # seed.ts (dados de exemplo do primeiro acesso)
        ├── constants/          # categories.ts (categorias e cores)
        ├── types/              # Income, Expense, Goal, InvestmentPortfolio, AssetAnalysis...
        ├── utils/              # currency.ts (R$), date.ts (mês e data/hora)
        └── styles/             # index.css (Tailwind)
```

**Convenções**

- Imports internos do front usam o alias `@/` (ex.: `import { getGoals } from '@/shared/services/financeService'`).
- Algo usado só por uma aba fica dentro de `features/<aba>/`; se passar a ser usado por outra, vai para `shared/`.
- Uma feature não importa de outra feature — só de `shared/`.
- Acesso a dados só pelos `shared/services/` — as páginas não usam `localStorage` direto.
- Chaves e segredos só no `.env` (que não vai para o Git).
- `npm run typecheck` verifica os tipos (front e servidor) e acusa imports sem uso.

---

## Documentação completa (Wiki)

Para entender o produto em profundidade, consulte as páginas da Wiki:

- [Visão Geral do Produto](https://github.com/CauaneOliveira/Nexa_Finances/wiki/Visão-Geral-do-Produto)


---

<p align="center">Nexa Finances &bull; Gestão Financeira Pessoal & Investimentos</p>
