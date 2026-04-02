#!/bin/bash
# Verificar estado de la migración de Supabase

SUPABASE_URL="https://rjfcmmzjlguiititkmyh.supabase.co"
ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJqZmNtbXpqbGd1aWl0aXRrbXloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE3OTk3MzUsImV4cCI6MjA3NzM3NTczNX0.IRj4EXZErrxcHetZNu5onhDTR3iEe5lMA--ireaR19A"

echo "========================================"
echo "  🦞 QR EcoCupon - Verificación"
echo "========================================"
echo ""

# Verificar tabla qr_codes
echo "📊 Verificando tabla qr_codes..."
QR_COUNT=$(curl -s "$SUPABASE_URL/rest/v1/qr_codes?select=count" \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $ANON_KEY" | python3 -c "import sys, json; print(json.load(sys.stdin)[0]['count'])" 2>/dev/null || echo "0")

if [ "$QR_COUNT" -gt "0" ] 2>/dev/null; then
  echo "✅ qr_codes: $QR_COUNT registros"
else
  echo "❌ qr_codes: No disponible (ejecuta la migración)"
fi

# Verificar tabla scan_events
echo "📊 Verificando tabla scan_events..."
EVENT_COUNT=$(curl -s "$SUPABASE_URL/rest/v1/scan_events?select=count" \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $ANON_KEY" | python3 -c "import sys, json; print(json.load(sys.stdin)[0]['count'])" 2>/dev/null || echo "0")

if [ "$EVENT_COUNT" -gt "0" ] 2>/dev/null; then
  echo "✅ scan_events: $EVENT_COUNT registros"
else
  echo "⚠️  scan_events: 0 registros (normal si no hay scans aún)"
fi

echo ""
echo "=== QR Codes de Ejemplo ==="
curl -s "$SUPABASE_URL/rest/v1/qr_codes?select=code,type,status&limit=5" \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $ANON_KEY" | python3 -m json.tool 2>/dev/null || echo "No hay datos"

echo ""
echo "=== Estado del Servidor ==="
docker ps --filter name=openclaw-autonomous-worker --format "Worker: {{.Status}}"

echo ""
echo "=== Test de API ==="
curl -s -X POST "http://localhost:3003/api/scan" \
  -H "Content-Type: application/json" \
  -d '{"code":"TEST-CUPON-001"}' | python3 -m json.tool 2>/dev/null || echo "Error en la respuesta"

echo ""
echo "========================================"
