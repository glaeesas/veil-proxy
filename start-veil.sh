#!/bin/bash
# Run Veil at http://localhost:3000 on Linux: ./start-veil.sh
# Uses your own internet connection, so sites see your own address.
cd "$(dirname "$0")" || exit 1

if ! command -v node >/dev/null 2>&1; then
  echo "Veil needs Node.js first (one free install)."
  echo "Install it from https://nodejs.org/en/download, then run this again."
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "First run: downloading what Veil needs (a minute or two)..."
  npm install --no-audit --no-fund || exit 1
fi

if command -v xdg-open >/dev/null 2>&1; then ( sleep 4; xdg-open "http://localhost:3000" ) & fi
npm start
