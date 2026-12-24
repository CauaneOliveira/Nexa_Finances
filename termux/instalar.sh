#!/usr/bin/env bash
# Instala o Nexa Finances (Termux/Android ou Linux).
# Uso: bash termux/instalar.sh
set -euo pipefail

cd "$(dirname "$0")/.."

info()  { printf '\033[1;36m==>\033[0m %s\n' "$1"; }
erro()  { printf '\033[1;31mERRO:\033[0m %s\n' "$1" >&2; exit 1; }

# O npm não funciona no armazenamento compartilhado do Android (/sdcard).
case "$PWD" in
  /sdcard/*|/storage/*)
    erro "O projeto está em $PWD. Mova para a pasta do Termux: cd ~ && git clone https://github.com/CauaneOliveira/Nexa_Finances.git" ;;
esac

if [ -n "${PREFIX:-}" ] && [ -d "/data/data/com.termux" ]; then
  info "Termux detectado: instalando Node.js e Git"
  pkg update -y
  pkg install -y nodejs-lts git
else
  command -v node >/dev/null 2>&1 || erro "Node.js não encontrado. Instale o Node 20.19+ (https://nodejs.org) e rode de novo."
fi

# Vite 8 precisa de Node 20.19+.
NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]')
NODE_MINOR=$(node -p 'process.versions.node.split(".")[1]')
if [ "$NODE_MAJOR" -lt 20 ] || { [ "$NODE_MAJOR" -eq 20 ] && [ "$NODE_MINOR" -lt 19 ]; }; then
  erro "Node $(node -v) é antigo demais. Precisa do 20.19 ou mais novo."
fi
info "Node $(node -v) / npm $(npm -v)"

info "Instalando dependências"
if [ -f package-lock.json ]; then npm ci; else npm install; fi

if [ ! -f .env ]; then
  cp .env.example .env
  info "Criei o arquivo .env. Para usar a análise de ativos com IA, coloque sua GEMINI_API_KEY nele."
fi

info "Gerando a versão final do site"
npm run build

chmod +x termux/*.sh 2>/dev/null || true

info "Pronto! Para ligar o servidor: bash termux/iniciar.sh"
