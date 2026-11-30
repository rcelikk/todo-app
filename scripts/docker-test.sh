#!/usr/bin/env bash
# Tüm uygulamayı Docker ile ayağa kaldırır ve temel kontrolleri yapar.
# Kullanım:  bash scripts/docker-test.sh
# Önce Rider'daki API'yi ve "npm run dev"i durdur (5178 ve 5173 portları boş olmalı).
set -uo pipefail
cd "$(dirname "$0")/.."

COMPOSE="docker compose -f docker-compose.full.yml"
fail=0

check() {
  local name="$1"
  shift
  if "$@" > /dev/null 2>&1; then
    echo "TAMAM  $name"
  else
    echo "HATA   $name"
    fail=1
  fi
}

echo "1) Eski kutular durduruluyor (veritabanı verisi silinmez)..."
docker compose down
$COMPOSE down

for port in 5178 5173; do
  if lsof -iTCP:"$port" -sTCP:LISTEN -t > /dev/null 2>&1; then
    echo "HATA   $port portu dolu. Rider'daki API'yi ve 'npm run dev'i durdurup tekrar çalıştır."
    exit 1
  fi
done

echo "2) İmajlar derlenip başlatılıyor (ilk seferde birkaç dakika sürer)..."
if ! $COMPOSE up --build -d; then
  echo "HATA   docker compose up --build"
  exit 1
fi

echo "3) API'nin açılması bekleniyor..."
for _ in $(seq 1 60); do
  if curl -sf http://localhost:5178/api/employees > /dev/null; then break; fi
  sleep 2
done

echo "4) Kontroller:"
check "API personel listesi" curl -sf http://localhost:5178/api/employees
check "API görev listesi" curl -sf http://localhost:5178/api/todos
check "API özet" curl -sf http://localhost:5178/api/summary
check "Arayüz (5173)" curl -sf http://localhost:5173
check "CORS (5173 -> API)" bash -c \
  'curl -si -H "Origin: http://localhost:5173" http://localhost:5178/api/todos | grep -qi "access-control-allow-origin: http://localhost:5173"'

echo
if [ "$fail" -eq 0 ]; then
  echo "SONUÇ: her şey çalışıyor. Arayüz: http://localhost:5173"
else
  echo "SONUÇ: hata var. Son günlükler:"
  $COMPOSE logs --tail=40
fi
exit "$fail"
