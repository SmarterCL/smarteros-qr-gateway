import { NextRequest, NextResponse } from 'next/server'
import { ScanQRCodeUseCase } from '@/application/usecases'
import { SupabaseQRCodeRepository, SupabaseScanEventRepository } from '@/infrastructure/repositories/all'
import { QRValidatorImpl } from '@/application/services'

/**
 * POST /api/scan
 * Procesa el escaneo de un código QR
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { code } = body

    if (!code) {
      return NextResponse.json(
        { success: false, message: 'Código QR requerido', errorCode: 'INVALID' },
        { status: 400 }
      )
    }

    // Obtener headers para contexto
    const userAgent = request.headers.get('user-agent') || undefined
    const deviceId = request.headers.get('x-device-id') || undefined

    // Inicializar repositorios y caso de uso
    const qrCodeRepo = new SupabaseQRCodeRepository()
    const scanEventRepo = new SupabaseScanEventRepository()
    const validator = new QRValidatorImpl()

    const useCase = new ScanQRCodeUseCase(qrCodeRepo, scanEventRepo, validator)

    // Ejecutar caso de uso
    const result = await useCase.execute(code, {
      source: 'web',
      userAgent,
      deviceId
    })

    // Determinar status code
    const statusCode = result.success ? 200 : 400

    return NextResponse.json(result, { status: statusCode })

  } catch (error) {
    console.error('[API/scan] Error processing QR:', error)
    
    return NextResponse.json(
      {
        success: false,
        message: 'Error interno del servidor',
        errorCode: 'SERVER_ERROR'
      },
      { status: 500 }
    )
  }
}
