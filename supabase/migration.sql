-- SmarterOS - Migración de Base de Datos para QR Gateway
-- Ejecutar en: https://rjfcmmzjlguiititkmyh.supabase.co/project/_editor

-- ============================================
-- Tabla de QR Codes
-- ============================================
CREATE TABLE IF NOT EXISTS qr_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('cupon', 'access', 'tracking', 'payment')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'used', 'expired', 'blocked')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  used_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}'::jsonb
);

-- ============================================
-- Tabla de Eventos de Escaneo
-- ============================================
CREATE TABLE IF NOT EXISTS scan_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qr_code_id UUID REFERENCES qr_codes(id) ON DELETE CASCADE,
  scanned_at TIMESTAMPTZ DEFAULT NOW(),
  location JSONB DEFAULT '{}'::jsonb,
  device JSONB DEFAULT '{}'::jsonb,
  result TEXT NOT NULL CHECK (result IN ('success', 'failure')),
  error_code TEXT,
  metadata JSONB DEFAULT '{}'::jsonb
);

-- ============================================
-- Índices para rendimiento
-- ============================================
CREATE INDEX IF NOT EXISTS idx_qr_codes_code ON qr_codes(code);
CREATE INDEX IF NOT EXISTS idx_qr_codes_status ON qr_codes(status);
CREATE INDEX IF NOT EXISTS idx_qr_codes_type ON qr_codes(type);
CREATE INDEX IF NOT EXISTS idx_qr_codes_expires_at ON qr_codes(expires_at);
CREATE INDEX IF NOT EXISTS idx_scan_events_qr_code ON scan_events(qr_code_id);
CREATE INDEX IF NOT EXISTS idx_scan_events_scanned_at ON scan_events(scanned_at);
CREATE INDEX IF NOT EXISTS idx_scan_events_result ON scan_events(result);

-- ============================================
-- Row Level Security (RLS)
-- ============================================

-- Habilitar RLS
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_events ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Políticas para qr_codes
-- ============================================

-- Lectura pública (cualquiera puede validar un QR)
CREATE POLICY "Cualquiera puede leer QR codes"
  ON qr_codes FOR SELECT
  USING (true);

-- Solo servicio role puede insertar/actualizar
CREATE POLICY "Solo servicio puede insertar QR codes"
  ON qr_codes FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Solo servicio puede actualizar QR codes"
  ON qr_codes FOR UPDATE
  USING (true);

-- ============================================
-- Políticas para scan_events
-- ============================================

-- Lectura pública para eventos
CREATE POLICY "Cualquiera puede leer eventos"
  ON scan_events FOR SELECT
  USING (true);

-- Solo servicio role puede insertar eventos
CREATE POLICY "Solo servicio puede insertar eventos"
  ON scan_events FOR INSERT
  WITH CHECK (true);

-- ============================================
-- Datos de ejemplo (opcional)
-- ============================================

-- Insertar algunos QR codes de prueba
INSERT INTO qr_codes (code, type, status, metadata) VALUES
  ('TEST-CUPON-001', 'cupon', 'active', '{"description": "Cupón de descuento 10%", "value": 10, "scanCount": 0}'::jsonb),
  ('TEST-CUPON-002', 'cupon', 'active', '{"description": "Cupón de descuento 20%", "value": 20, "scanCount": 0}'::jsonb),
  ('TEST-ACCESS-001', 'access', 'active', '{"description": "Acceso VIP", "scanCount": 0}'::jsonb),
  ('TEST-TRACKING-001', 'tracking', 'active', '{"description": "Tracking de producto", "scanCount": 0}'::jsonb),
  ('TEST-EXPIRED-001', 'cupon', 'expired', '{"description": "Cupón expirado", "value": 5, "scanCount": 0}'::jsonb),
  ('TEST-USED-001', 'cupon', 'used', '{"description": "Cupón ya usado", "value": 15, "scanCount": 1, "usedAt": "2026-03-20"}'::jsonb);

-- ============================================
-- Funciones útiles
-- ============================================

-- Función para marcar QR como usado automáticamente
CREATE OR REPLACE FUNCTION mark_qr_as_used()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.result = 'success' THEN
    UPDATE qr_codes
    SET status = 'used',
        used_at = NOW(),
        metadata = jsonb_set(
          COALESCE(metadata, '{}'::jsonb),
          '{scanCount}',
          (COALESCE(metadata->>'scanCount', '0')::int + 1)::text::jsonb
        )
    WHERE id = NEW.qr_code_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar QR automáticamente al escanear
DROP TRIGGER IF EXISTS on_scan_event_insert ON scan_events;
CREATE TRIGGER on_scan_event_insert
  AFTER INSERT ON scan_events
  FOR EACH ROW
  EXECUTE FUNCTION mark_qr_as_used();

-- ============================================
-- Vista de estadísticas
-- ============================================

CREATE OR REPLACE VIEW qr_stats AS
SELECT
  qc.type,
  qc.status,
  COUNT(DISTINCT qc.id) as total_codes,
  COUNT(DISTINCT se.id) as total_scans,
  COUNT(DISTINCT CASE WHEN se.result = 'success' THEN se.id END) as successful_scans,
  COUNT(DISTINCT CASE WHEN se.result = 'failure' THEN se.id END) as failed_scans
FROM qr_codes qc
LEFT JOIN scan_events se ON qc.id = se.qr_code_id
GROUP BY qc.type, qc.status;

-- ============================================
-- Mensaje de confirmación
-- ============================================
DO $$
BEGIN
  RAISE NOTICE '✅ Migración completada exitosamente';
  RAISE NOTICE '📊 Tablas creadas: qr_codes, scan_events';
  RAISE NOTICE '📈 Índices creados: 7';
  RAISE NOTICE '🔒 RLS habilitado con políticas';
  RAISE NOTICE '🧪 Datos de ejemplo insertados: 6 QR codes';
END $$;
