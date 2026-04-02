import { NextRequest, NextResponse } from 'next/server'
import { SupabaseQRCodeRepository } from '@/infrastructure/repositories/qr-code-repository'
import { QRValidatorImpl } from '@/application/services'

/**
 * GET /api/validate/:code
 * Valida un código QR sin marcarlo como usado
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params

    if (!code) {
      return NextResponse.json(
        { valid: false, message: 'Código requerido' },
        { status: 400 }
      )
    }

    const repo = new SupabaseQRCodeRepository()
    const validator = new QRValidatorImpl()

    const qrCode = await repo.findByCode(code)

    if (!qrCode) {
      return NextResponse.json(
        {
          valid: false,
          message: 'Código QR no encontrado',
          errorCode: 'NOT_FOUND'
        },
        { status: 404 }
      )
    }

    // Validaciones
    if (validator.isBlocked(qrCode)) {
      return NextResponse.json(
        {
          valid: false,
          message: 'Código QR bloqueado',
          errorCode: 'BLOCKED'
        },
        { status: 403 }
      )
    }

    if (validator.isExpired(qrCode)) {
      return NextResponse.json(
        {
          valid: false,
          message: 'Código QR expirado',
          errorCode: 'EXPIRED'
        },
        { status: 400 }
      )
    }

    if (validator.isAlreadyUsed(qrCode)) {
      return NextResponse.json(
        {
          valid: false,
          message: 'Código QR ya utilizado',
          errorCode: 'ALREADY_USED'
        },
        { status: 400 }
      )
    }

    // QR válido
    return NextResponse.json({
      valid: true,
      message: 'Código QR válido',
      type: qrCode.type,
      metadata: {
        description: qrCode.metadata.description,
        value: qrCode.metadata.value
      }
    })

  } catch (error) {
    console.error('[API/validate] Error:', error)
    
    return NextResponse.json(
      {
        valid: false,
        message: 'Error interno del servidor'
      },
      { status: 500 }
    )
  }
}
