# 🗄️ Migración de Base de Datos - QR EcoCupon

**Importante:** Supabase no permite ejecutar migraciones SQL directamente desde la API por seguridad.

---

## 📋 Instrucciones Paso a Paso

### 1. Abrir SQL Editor de Supabase

Haz clic en este enlace:
👉 **https://rjfcmmzjlguiititkmyh.supabase.co/project/_editor**

### 2. Copiar el SQL de Migración

Ejecuta este comando para copiar el contenido al portapapeles:

```bash
cat /Users/mac/dev/2026/qr.ecocupon.cl/supabase/migration.sql | pbcopy
```

O abre el archivo y copia todo el contenido:
- **Archivo:** `/Users/mac/dev/2026/qr.ecocupon.cl/supabase/migration.sql`

### 3. Pegar y Ejecutar

1. Pega el SQL en el editor
2. Haz clic en **RUN** (o presiona Cmd+Enter / Ctrl+Enter)
3. Espera la confirmación

### 4. Verificar Resultado

Deberías ver un mensaje como:

```
✅ Migración completada exitosamente
📊 Tablas creadas: qr_codes, scan_events
📈 Índices creados: 7
🔒 RLS habilitado con políticas
🧪 Datos de ejemplo insertados: 6 QR codes
```

---

## ✅ Verificación

### Ver las tablas creadas

En el dashboard de Supabase, ve a:
**Table Editor** → Deberías ver:
- `qr_codes`
- `scan_events`

### Ver datos de ejemplo

Ejecuta esta query en el SQL Editor:

```sql
SELECT code, type, status, metadata->>'description' as description
FROM qr_codes
LIMIT 10;
```

Deberías ver 6 QR codes de prueba:
- TEST-CUPON-001 (10% descuento)
- TEST-CUPON-002 (20% descuento)
- TEST-ACCESS-001 (Acceso VIP)
- TEST-TRACKING-001 (Tracking)
- TEST-EXPIRED-001 (Expirado)
- TEST-USED-001 (Usado)

---

## 🧪 Probar la API

Después de ejecutar la migración, prueba el endpoint:

```bash
# Desde tu terminal
curl -X POST http://localhost:3003/api/scan \
  -H "Content-Type: application/json" \
  -d '{"code":"TEST-CUPON-001"}'
```

**Respuesta esperada:**

```json
{
  "success": true,
  "qrCode": {
    "id": "uuid...",
    "code": "TEST-CUPON-001",
    "type": "cupon",
    "status": "used",
    "metadata": {
      "description": "Cupón de descuento 10%",
      "value": 10,
      "scanCount": 1
    }
  },
  "message": "¡Cupón aplicado con éxito!",
  "action": "apply_discount"
}
```

---

## 🔧 Solución de Problemas

### Error: "Could not find table"

Si la API sigue mostrando el error:
```
Could not find the table 'public.scan_events' in the schema cache
```

**Solución:**
1. Asegúrate de haber ejecutado TODO el SQL
2. Reinicia el servidor Next.js:
   ```bash
   docker restart openclaw-autonomous-worker
   ```

### Error: "Invalid API key"

Verifica que las variables de entorno estén correctas:

```bash
cat /Users/mac/dev/2026/qr.ecocupon.cl/.env.local
```

Debería mostrar:
- `NEXT_PUBLIC_SUPABASE_URL=https://rjfcmmzjlguiititkmyh.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...` (key válida)

---

## 📊 Ver Estadísticas

Después de hacer varios scans, ejecuta:

```sql
SELECT * FROM qr_stats;
```

Verás estadísticas de:
- Total de QR codes por tipo y estado
- Total de scans
- Scans exitosos vs fallidos

---

## 🎯 Resumen

| Paso | Estado |
|------|--------|
| 1. Abrir SQL Editor | ⏳ Pendiente |
| 2. Copiar migration.sql | ✅ Listo |
| 3. Ejecutar SQL | ⏳ Pendiente |
| 4. Verificar tablas | ⏳ Pendiente |
| 5. Testear API | ⏳ Pendiente |

---

**Una vez completada la migración, ¡tu aplicación QR EcoCupon estará 100% operativa!** 🦞
