import { QRCodeEntity, ScanResult } from '../../domain/entities'
import { QRValidator } from '../ports'

/**
 * Implementación del validador de QR codes
 */
export class QRValidatorImpl implements QRValidator {
  async validate(code: string): Promise<ScanResult> {
    // La validación completa se hace con la entidad en el repositorio
    return {
      success: true,
      message: 'QR válido'
    }
  }

  isExpired(qrCode: QRCodeEntity): boolean {
    if (!qrCode.expiresAt) return false
    return new Date() > qrCode.expiresAt
  }

  isAlreadyUsed(qrCode: QRCodeEntity): boolean {
    return qrCode.status === 'used' || !!qrCode.usedAt
  }

  isBlocked(qrCode: QRCodeEntity): boolean {
    return qrCode.status === 'blocked'
  }
}
