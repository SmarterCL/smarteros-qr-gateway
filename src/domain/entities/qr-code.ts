/**
 * Entidad: QRCode
 * Representa un código QR del sistema EcoCupon
 */
export interface QRCodeEntity {
  id: string
  code: string
  type: 'cupon' | 'access' | 'tracking' | 'payment'
  status: 'active' | 'used' | 'expired' | 'blocked'
  createdAt: Date
  expiresAt?: Date
  usedAt?: Date
  metadata: QRCodeMetadata
}

export interface QRCodeMetadata {
  userId?: string
  campaignId?: string
  value?: number
  description?: string
  scanCount: number
  lastScannedAt?: Date
  source?: string
}

/**
 * Value Object: ScanResult
 * Resultado de un escaneo de QR
 */
export interface ScanResult {
  success: boolean
  qrCode?: QRCodeEntity
  message: string
  action?: 'grant_access' | 'apply_discount' | 'track_event' | 'error'
  errorCode?: 'INVALID' | 'EXPIRED' | 'ALREADY_USED' | 'BLOCKED' | 'NOT_FOUND' | 'NETWORK_ERROR' | 'SERVER_ERROR'
}

/**
 * Value Object: ScanEvent
 * Evento de escaneo para trazabilidad
 */
export interface ScanEvent {
  id: string
  qrCodeId: string
  scannedAt: Date
  location?: ScanLocation
  device?: ScanDevice
  result: 'success' | 'failure'
  errorCode?: string
  metadata: Record<string, unknown>
}

export interface ScanLocation {
  lat?: number
  lng?: number
  address?: string
  source: 'web' | 'mobile' | 'whatsapp' | 'telegram'
}

export interface ScanDevice {
  userAgent?: string
  platform?: string
  deviceId?: string
}
