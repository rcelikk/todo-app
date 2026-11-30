#!/usr/bin/env bash
# Demo personellerine izin ekler (ücretli ve ücretsiz karışık).
# Önce scripts/seed-demo-data.sh çalışmış olmalı. API açıkken:
#   bash scripts/seed-leaves.sh
# Aynı betiği ikinci kez çalıştırırsan çakışan izinler API tarafından reddedilir, çift kayıt oluşmaz.
set -uo pipefail

API="${API:-http://localhost:5178}"

# Bugünden N gün sonrası (Mac ve Linux ile uyumlu), N: +2 ya da -5 gibi
day() {
  date -v"${1}d" +%F 2>/dev/null || date -d "${1} days" +%F
}

employees=$(curl -sS --fail-with-body "$API/api/employees") || exit 1

# API Türkçe harfleri \uXXXX olarak döndürdüğü için isimleri ASCII kısımlarıyla arıyoruz
find_id() {
  echo "$employees" | grep -oE "\"id\":[0-9]+,\"fullName\":\"$1\"" | head -1 | grep -oE '[0-9]+' | head -1
}

ok=0
skipped=0

# kişi_adı  id  başlangıç  bitiş  ücretli_mi(true/false)
add_leave() {
  local label="$1" id="$2" start="$3" end="$4" paid="$5" body code
  if [ -z "$id" ]; then
    echo "ATLANDI  $label: personel bulunamadı"
    skipped=$((skipped + 1))
    return
  fi
  body=$(mktemp)
  code=$(curl -sS -o "$body" -w "%{http_code}" -X POST "$API/api/employees/$id/leaves" \
    -H "Content-Type: application/json" \
    -d "{\"startDate\":\"$start\",\"endDate\":\"$end\",\"isPaid\":$paid}")
  if [ "$code" = "200" ]; then
    echo "EKLENDİ  $label: $start -> $end (ücretli: $paid)"
    ok=$((ok + 1))
  else
    echo "ATLANDI  $label: $start -> $end ($(cat "$body"))"
    skipped=$((skipped + 1))
  fi
  rm -f "$body"
}

ayse=$(find_id 'Ay[^"]*lmaz')
mehmet=$(find_id 'Mehmet Kaya')
elif_id=$(find_id 'Elif Demir')
burak=$(find_id 'Burak[^"]*')
zeynep=$(find_id 'Zeynep Arslan')

# Ayşe Yılmaz
add_leave "Ayşe Yılmaz"   "$ayse"    2026-08-10 2026-08-14 true
add_leave "Ayşe Yılmaz"   "$ayse"    2026-12-01 2026-12-03 false
add_leave "Ayşe Yılmaz"   "$ayse"    2026-12-24 2026-12-25 true

# Mehmet Kaya (biri bugünü kapsıyor: Özet'te "Bugün izinde" dolu görünür)
add_leave "Mehmet Kaya"   "$mehmet"  2026-09-21 2026-09-22 false
add_leave "Mehmet Kaya"   "$mehmet"  "$(day +0)" "$(day +1)" true
add_leave "Mehmet Kaya"   "$mehmet"  2026-12-10 2026-12-11 true

# Elif Demir
add_leave "Elif Demir"    "$elif_id" 2026-10-05 2026-10-09 false
add_leave "Elif Demir"    "$elif_id" 2026-12-28 2027-01-01 true

# Burak Şahin (işe girişinden sonra)
add_leave "Burak Şahin"   "$burak"   2026-12-15 2026-12-16 true

# Zeynep Arslan (ayrılmadan önce)
add_leave "Zeynep Arslan" "$zeynep"  2026-07-13 2026-07-17 true

echo
echo "Tamam: $ok izin eklendi, $skipped atlandı."
