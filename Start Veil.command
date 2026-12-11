#!/bin/bash
# Double-click this file on a Mac to run Veil at http://localhost:3000.
# Uses your own internet connection, so sites see your own address.
cd "$(dirname "$0")" || exit 1

if ! command -v node >/dev/null 2>&1; then
  echo "Veil needs Node.js first (one free install)."
  echo "Opening the download page..."
  [ -x /usr/bin/open ] && open "https://nodejs.org/en/download"
  echo
  echo "1. Install Node.js (the LTS version)."
  echo "2. Double-click this file again."
  echo
  read -n 1 -s -r -p "Press any key to close."
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "First run: downloading what Veil needs (a minute or two)..."
  npm install --no-audit --no-fund || { echo "Install failed. Check your internet connection."; read -n 1 -s -r -p "Press any key to close."; exit 1; }
fi

echo "Starting Veil..."
echo "Keep this window open while you browse. Close it to stop Veil."
if [ -x /usr/bin/open ]; then ( sleep 4; open "http://localhost:3000" ) & fi
npm start
echo
echo "Veil stopped."
read -n 1 -s -r -p "Press any key to close."
