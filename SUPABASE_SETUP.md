# 🗄️ Setup de Base de Datos Supabase

## Instrucciones

### 1. Abrir el Dashboard de Supabase

Ve a: **https://rjfcmmzjlguiititkmyh.supabase.co/project/_editor**

### 2. Ejecutar la Migración

1. Copia el contenido de `supabase/migration.sql`
2. Pégalo en el SQL Editor de Supabase
3. Haz clic en **Run**

### 3. Verificar

Después de ejecutar, deberías ver:

```
✅ Migración completada exitosamente
📊 Tablas creadas: qr_codes, scan_events
📈 Índices creados: 7
🔒 RLS habilitado con políticas
🧪 Datos de ejemplo insertados: 6 QR codes
```

### 4. Verificar Datos de Ejemplo

```sql
-- Ver QR codes creados
SELECT * FROM qr_codes;

-- Ver estadísticas
SELECT * FROM qr_stats;
```

Deberías ver 6 QR codes de prueba:
- `TEST-CUPON-001` - Cupón 10% descuento
- `TEST-CUPON-002` - Cupón 20% descuento
- `TEST-ACCESS-001` - Acceso VIP
- `TEST-TRACKING-001` - Tracking de producto
- `TEST-EXPIRED-001` - Cupón expirado
- `TEST-USED-001` - Cupón ya usado

---

## 🔐 Obtener Credenciales

### NEXT_PUBLIC_SUPABASE_ANON_KEY

1. Ve a **Project Settings** → **API**
2. Copia la **anon public** key
3. Pégala en `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### SUPABASE_SERVICE_ROLE_KEY

1. Ve a **Project Settings** → **API**
2. Copia la **service_role** key (¡mantener secreta!)
3. Pégala en `.env.local`:

```env
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 🧪 Probar la API

Después de configurar las credenciales:

```bash
# Iniciar el servidor
cd /Users/mac/dev/2026/qr.ecocupon.cl
pnpm dev

# En otra terminal, probar escaneo
curl -X POST http://localhost:3003/api/scan \
  -H "Content-Type: application/json" \
  -d '{"code": "TEST-CUPON-001"}'
```

Respuesta esperada:

```json
{
  "success": true,
  "qrCode": {
    "id": "...",
    "code": "TEST-CUPON-001",
    "type": "cupon",
    "status": "used",
    ...
  },
  "message": "¡Cupón aplicado con éxito!",
  "action": "apply_discount"
}
```

---

## 📊 Ver Eventos en Supabase

```sql
-- Ver últimos eventos
SELECT * FROM scan_events
ORDER BY scanned_at DESC
LIMIT 10;

-- Ver eventos por QR
SELECT se.*, qc.code
FROM scan_events se
JOIN qr_codes qc ON se.qr_code_id = qc.id
WHERE qc.code = 'TEST-CUPON-001';
```

---

## 🔄 Reiniciar OpenClaw (si es necesario)

```bash
openclaw restart
```

---

**¡Listo! Tu gateway QR está conectado a Supabase 🦞**
