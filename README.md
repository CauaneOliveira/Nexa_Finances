# Nexa Finances

**Gestão financeira pessoal e distribuição inteligente de saldo para metas.**

Nexa Finances é um aplicativo web que ajuda você a organizar receitas e despesas mensais e, principalmente, a **distribuir automaticamente o saldo que sobra** entre suas metas financeiras, seguindo regras de percentual fixo e prioridade que você define.

> Todos os dados ficam salvos localmente no navegador (`localStorage`) — nenhuma informação financeira é enviada para servidores externos.

---

## Principais funcionalidades

- **Dashboard** com visão consolidada de receitas, despesas, saldo disponível e progresso das metas
- **Receitas**: cadastro de entradas fixas e variáveis (salário, freelas, etc.), com marcação de recorrência
- **Despesas**: controle de gastos por categoria, vencimento e status (Pago/Pendente)
- **Metas (Alocações)**: criação de metas financeiras com duas estratégias de distribuição de saldo:
  - **Percentual fixo** — a meta recebe sempre X% do saldo disponível do mês
  - **Prioridade** — o saldo restante é dividido proporcionalmente entre as metas por peso de prioridade
- **Fechamento mensal**: consolida o mês, gera um snapshot histórico e avança automaticamente para o próximo mês
- **Histórico**: consulta de meses anteriores com receita, despesas, valor alocado e saldo final
- **Modo escuro** com preferência persistida
- **Exportar / Importar dados** em JSON (backup manual)

---

## Stack técnica

| Camada | Tecnologia |
|---|---|
| Framework | React 19 + TypeScript |
| Build tool | Vite |
| Estilo | Tailwind CSS 4 |
| Gráficos | Recharts |
| Ícones | Lucide React |
| Persistência | `localStorage` (client-side, sem backend) |

---

## Como rodar o projeto

Pré-requisitos: **Node.js 20.19+** (ou 22+)

```bash
# instalar dependências
npm install

# rodar em modo desenvolvimento (http://localhost:3000)
npm run dev

# gerar build de produção
npm run build

# pré-visualizar o build de produção
npm run preview
```

Não é necessário configurar banco de dados ou variáveis de ambiente — os dados são inicializados automaticamente no primeiro acesso (com exemplos fictícios) e persistidos no `localStorage` do navegador.

### Rodando no celular (Termux / Android)

```bash
# 1. baixar o projeto (na pasta do Termux, não em /sdcard)
pkg install -y git
cd ~
git clone https://github.com/CauaneOliveira/Nexa_Finances.git
cd Nexa_Finances

# 2. instalar tudo (Node.js, dependências e build)
bash scripts/instalar.sh

# 3. ligar o servidor
bash scripts/iniciar.sh
```

Depois abra **http://localhost:3000** no navegador do celular. O `scripts/iniciar.sh` também mostra o endereço para acessar de outros aparelhos na mesma rede.

| Script | O que faz |
|---|---|
| `bash scripts/instalar.sh` | Instala Node.js e Git (no Termux), as dependências e gera o build |
| `bash scripts/iniciar.sh` | Liga o servidor na porta 3000 (versão final, mais leve) |
| `bash scripts/iniciar.sh dev` | Liga em modo desenvolvimento (recarrega ao editar) |
| `bash scripts/atualizar.sh` | Baixa a versão mais nova do GitHub e refaz o build |

Os scripts também funcionam em Linux/macOS e no Git Bash do Windows (nesses, instale o Node.js 20.19+ antes).

> Dica: os dados ficam no navegador em que você abriu o app. Use **Configurações → Exportar** para levar seus dados de um aparelho para outro (e **Importar** do outro lado).

---

## Estrutura do projeto

Organizado **por funcionalidade**: cada aba do app tem sua própria pasta em `src/features/`, e o que é usado por mais de uma fica em `src/shared/`.

```
Nexa_Finances/
├── scripts/                    # instalar.sh, iniciar.sh, atualizar.sh (Termux/Linux)
├── public/                     # Arquivos estáticos (favicon)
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
    │   ├── dashboard/
    │   │   ├── DashboardPage.tsx
    │   │   └── components/     # EvolutionChart, ExpensesByCategory, PendingExpenses
    │   ├── income/             # IncomePage
    │   ├── expenses/           # ExpensesPage
    │   ├── goals/
    │   │   ├── GoalsPage.tsx
    │   │   └── components/     # CloseMonthCard
    │   ├── history/            # HistoryPage
    │   └── settings/           # SettingsPage
    └── shared/                 # Usado por várias abas
        ├── components/         # StatCard, GoalProgress
        ├── hooks/              # useTheme (modo claro/escuro)
        ├── services/           # storage.ts (localStorage) e financeService.ts (regras de negócio)
        ├── data/               # seed.ts (dados de exemplo do primeiro acesso)
        ├── constants/          # categories.ts (categorias e cores)
        ├── types/              # Income, Expense, Goal, MonthlySnapshot...
        ├── utils/              # currency.ts (R$), month.ts (nome do mês)
        └── styles/             # index.css (Tailwind)
```

**Convenções**

- Imports internos usam o alias `@/` (ex.: `import { getGoals } from '@/shared/services/financeService'`).
- Algo usado só por uma aba fica dentro de `features/<aba>/`; se passar a ser usado por outra, vai para `shared/`.
- Uma feature não importa de outra feature — só de `shared/`.
- Acesso a dados só pelos `shared/services/` — as páginas não usam `localStorage` direto.
- `npm run typecheck` verifica os tipos e acusa imports sem uso.

---

## Documentação completa (Wiki)

Para entender o produto em profundidade, consulte as páginas da Wiki:

- [Visão Geral do Produto](https://github.com/CauaneOliveira/Nexa_Finances/wiki/Visão-Geral-do-Produto)


---

<p align="center">Nexa Finances &bull; Gestão Financeira Pessoal</p>
