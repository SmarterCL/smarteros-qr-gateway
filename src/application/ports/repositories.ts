import { QRCodeEntity, ScanResult, ScanEvent } from '../../domain/entities'

/**
 * Puerto: Repositorio de QR Codes
 * Define la interfaz para persistencia de QR codes
 */
export interface QRCodeRepository {
  findByCode(code: string): Promise<QRCodeEntity | null>
  findById(id: string): Promise<QRCodeEntity | null>
  create(qrCode: QRCodeEntity): Promise<QRCodeEntity>
  update(id: string, updates: Partial<QRCodeEntity>): Promise<QRCodeEntity>
  markAsUsed(id: string): Promise<QRCodeEntity>
  findByUserId(userId: string): Promise<QRCodeEntity[]>
}

/**
 * Puerto: Repositorio de Eventos de Escaneo
 */
export interface ScanEventRepository {
  record(event: ScanEvent): Promise<ScanEvent>
  findByQRCode(qrCodeId: string): Promise<ScanEvent[]>
  findByLocation(source: string, limit?: number): Promise<ScanEvent[]>
}

/**
 * Puerto: Servicio de Validación
 */
export interface QRValidator {
  validate(code: string): Promise<ScanResult>
  isExpired(qrCode: QRCodeEntity): boolean
  isAlreadyUsed(qrCode: QRCodeEntity): boolean
  isBlocked(qrCode: QRCodeEntity): boolean
}

/**
 * Puerto: Servicio de Notificaciones
 */
export interface NotificationService {
  sendScanResult(result: ScanResult, userId?: string): Promise<void>
  sendWebhook(event: ScanEvent): Promise<void>
}
