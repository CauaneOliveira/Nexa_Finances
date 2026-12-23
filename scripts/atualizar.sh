#!/usr/bin/env bash
# Baixa a versão mais recente do GitHub e reinstala.
# Uso: bash scripts/atualizar.sh
set -euo pipefail

cd "$(dirname "$0")/.."

echo "==> Baixando atualizações"
git pull --ff-only

echo "==> Atualizando dependências"
if [ -f package-lock.json ]; then npm ci; else npm install; fi

echo "==> Gerando a versão final do site"
npm run build

echo "Atualizado! Ligue com: bash scripts/iniciar.sh"
