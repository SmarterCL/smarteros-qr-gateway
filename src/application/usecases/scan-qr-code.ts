import { QRCodeEntity, ScanResult, ScanEvent } from '../../domain/entities'
import { QRCodeRepository, ScanEventRepository, QRValidator } from '../ports'

/**
 * Caso de Uso: Escanear QR Code
 * Orquesta el proceso completo de escaneo
 */
export class ScanQRCodeUseCase {
  constructor(
    private qrCodeRepo: QRCodeRepository,
    private scanEventRepo: ScanEventRepository,
    private validator: QRValidator
  ) {}

  async execute(
    code: string,
    options: {
      source: 'web' | 'mobile' | 'whatsapp' | 'telegram'
      userAgent?: string
      deviceId?: string
      lat?: number
      lng?: number
    }
  ): Promise<ScanResult> {
    // 1. Buscar QR code
    const qrCode = await this.qrCodeRepo.findByCode(code)
    
    if (!qrCode) {
      await this.recordEvent(code, 'failure', 'NOT_FOUND', options)
      return {
        success: false,
        message: 'Código QR no encontrado',
        errorCode: 'NOT_FOUND'
      }
    }

    // 2. Validar estado
    const validationResult = await this.validator.validate(code)
    if (!validationResult.success) {
      await this.recordEvent(qrCode.id, 'failure', validationResult.errorCode, options)
      return validationResult
    }

    // 3. Marcar como usado
    const updatedQRCode = await this.qrCodeRepo.markAsUsed(qrCode.id)

    // 4. Registrar evento
    await this.recordEvent(qrCode.id, 'success', undefined, options, qrCode)

    // 5. Determinar acción
    let action: ScanResult['action']
    switch (qrCode.type) {
      case 'cupon':
        action = 'apply_discount'
        break
      case 'access':
        action = 'grant_access'
        break
      case 'tracking':
        action = 'track_event'
        break
      default:
        action = 'track_event'
    }

    return {
      success: true,
      qrCode: updatedQRCode,
      message: this.getSuccessMessage(qrCode.type),
      action
    }
  }

  private getSuccessMessage(type: QRCodeEntity['type']): string {
    const messages = {
      cupon: '¡Cupón aplicado con éxito!',
      access: 'Acceso concedido',
      tracking: 'Evento registrado',
      payment: 'Pago procesado'
    }
    return messages[type] || 'QR procesado correctamente'
  }

  private async recordEvent(
    qrCodeIdOrCode: string,
    result: 'success' | 'failure',
    errorCode?: string,
    options?: {
      source: 'web' | 'mobile' | 'whatsapp' | 'telegram'
      userAgent?: string
      deviceId?: string
      lat?: number
      lng?: number
    },
    qrCode?: QRCodeEntity
  ): Promise<void> {
    const event: ScanEvent = {
      id: crypto.randomUUID(),
      qrCodeId: qrCode?.id || qrCodeIdOrCode,
      scannedAt: new Date(),
      location: {
        source: options?.source || 'web'
      },
      device: {
        userAgent: options?.userAgent,
        deviceId: options?.deviceId
      },
      result,
      errorCode,
      metadata: {
        lat: options?.lat,
        lng: options?.lng
      }
    }

    await this.scanEventRepo.record(event)
  }
}
