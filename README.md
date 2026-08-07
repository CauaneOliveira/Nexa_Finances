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

Pré-requisitos: **Node.js 18+**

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

---

## Estrutura do projeto

```
Nexa_Finances/
├── src/
│   ├── App.tsx              # Shell da aplicação: navegação, header, dark mode
│   ├── main.tsx              # Entry point
│   ├── index.css
│   ├── types.ts               # Modelos: Income, Expense, Goal, Allocation, MonthlySnapshot
│   ├── db/
│   │   └── db.ts               # Camada de dados + lógica de alocação (localStorage)
│   ├── components/
│   │   └── GoalProgress.tsx    # Indicador de progresso de metas
│   └── screens/
│       ├── Dashboard.tsx       # Visão geral e gráficos
│       ├── Income.tsx          # Cadastro de receitas
│       ├── Expenses.tsx        # Cadastro de despesas
│       ├── Goals.tsx           # Gestão de metas e alocação
│       ├── History.tsx         # Histórico mensal
│       └── Settings.tsx        # Configurações e dados
├── index.html
├── package.json
├── vite.config.ts
└── metadata.json
```

---

## Documentação completa (Wiki)

Para entender o produto em profundidade, consulte as páginas da Wiki:

- [Visão Geral do Produto](./wiki/Visao-Geral.md)
- [Funcionalidades Detalhadas](./wiki/Funcionalidades.md)
- [Algoritmo de Alocação de Saldo](./wiki/Algoritmo-de-Alocacao.md)
- [Arquitetura Técnica](./wiki/Arquitetura-Tecnica.md)
- [Guia de Instalação e Uso](./wiki/Guia-de-Instalacao.md)
- [Roadmap](./wiki/Roadmap.md)

---

<p align="center">Nexa Finances &bull; Gestão Financeira Pessoal</p>
