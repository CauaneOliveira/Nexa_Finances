#!/usr/bin/env bash
# Liga o servidor do Nexa Finances (site + API de investimentos).
# Uso: bash termux/iniciar.sh        (versão final, mais leve)
#      bash termux/iniciar.sh dev    (modo desenvolvimento, recarrega ao editar)
set -euo pipefail

cd "$(dirname "$0")/.."

[ -d node_modules ] || { echo "Dependências não instaladas. Rode primeiro: bash termux/instalar.sh"; exit 1; }

# No Termux, impede o Android de pausar o processo com a tela apagada.
command -v termux-wake-lock >/dev/null 2>&1 && termux-wake-lock || true

IP=$( (ip -4 addr show wlan0 2>/dev/null || ip -4 addr 2>/dev/null) | awk '/inet / && $2 !~ /^127/ {sub(/\/.*/, "", $2); print $2; exit}' || true)
echo
# Porta: variável PORT, senão a do .env, senão 3000.
[ -n "${PORT:-}" ] || PORT=$(grep -E '^PORT=[0-9]+' .env 2>/dev/null | cut -d= -f2 || true)
PORT=${PORT:-3000}
echo "  Neste aparelho:     http://localhost:$PORT"
[ -n "${IP:-}" ] && echo "  Outros na rede:     http://$IP:$PORT"
echo "  Para desligar:      Ctrl + C"
echo

if [ "${1:-}" = "dev" ]; then
  exec npm run dev
fi

[ -d dist ] || npm run build
exec npm start
