#!/usr/bin/env bash
# Demo verisi ekler: 5 personel ve 8 görev.
# Kullanım (API çalışırken):  bash scripts/seed-demo-data.sh
# Veritabanında zaten personel varsa durur. Yine de eklemek için:
#   FORCE=1 bash scripts/seed-demo-data.sh
set -euo pipefail

API="${API:-http://localhost:5178}"

post() {
  curl -sS --fail-with-body -X POST "$API$1" \
    -H "Content-Type: application/json" -d "$2"
}

action() {
  curl -sS --fail-with-body -X POST "$API$1" > /dev/null
}

id_of() {
  grep -o '"id":[0-9]*' | head -1 | cut -d: -f2
}

# ad, maaş, işe giriş tarihi, (isteğe bağlı) işten ayrılış tarihi
add_employee() {
  local term="null"
  if [ -n "${4:-}" ]; then term="\"$4\""; fi
  post /api/employees \
    "{\"fullName\":\"$1\",\"monthlySalary\":$2,\"hireDate\":\"$3\",\"terminationDate\":$term}" | id_of
}

# başlık, (isteğe bağlı) personel id
add_task() {
  local employee="${2:-null}"
  post /api/todos "{\"title\":\"$1\",\"employeeId\":$employee}" | id_of
}

existing=$(curl -sS --fail-with-body "$API/api/employees")
if [ "$existing" != "[]" ] && [ "${FORCE:-0}" != "1" ]; then
  echo "Veritabanında zaten personel var. Yine de eklemek için: FORCE=1 bash $0"
  exit 1
fi

echo "Personel ekleniyor..."
ayse=$(add_employee "Ayşe Yılmaz" 42000 2024-03-11)
mehmet=$(add_employee "Mehmet Kaya" 35000 2025-01-06)
elif_id=$(add_employee "Elif Demir" 38500 2025-06-02)
burak=$(add_employee "Burak Şahin" 30000 2026-11-16)
add_employee "Zeynep Arslan" 33000 2024-09-02 2026-10-30 > /dev/null

echo "Görevler ekleniyor..."
# Yapılacak
add_task "Giriş ekranı tasarımı" "$elif_id" > /dev/null
add_task "API dokümantasyonu" "$burak" > /dev/null
add_task "Aylık maaş raporu" > /dev/null

# Devam ediyor
t=$(add_task "İzin talep formu" "$mehmet");               action "/api/todos/$t/start"
t=$(add_task "Maaş hesaplama testleri" "$ayse");          action "/api/todos/$t/start"
t=$(add_task "Veritabanı yedekleme planı" "$mehmet");     action "/api/todos/$t/start"

# Tamamlandı
t=$(add_task "Personel listesi sayfası" "$ayse");         action "/api/todos/$t/start"; action "/api/todos/$t/complete"
t=$(add_task "Docker ortamının hazırlanması" "$burak");   action "/api/todos/$t/start"; action "/api/todos/$t/complete"

echo "Tamam: 5 personel ve 8 görev eklendi."
