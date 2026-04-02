import { NextRequest, NextResponse } from 'next/server'
import { SupabaseScanEventRepository } from '@/infrastructure/repositories/scan-event-repository'

/**
 * POST /api/webhook
 * Webhook para recibir eventos de Builderbot/WhatsApp u otros sistemas
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { event, qrCode, userId, metadata } = body

    // Validar tipo de evento
    const supportedEvents = ['scan', 'validate', 'error']
    if (!event || !supportedEvents.includes(event.type)) {
      return NextResponse.json(
        { success: false, message: 'Tipo de evento no soportado' },
        { status: 400 }
      )
    }

    // Registrar evento
    const scanEventRepo = new SupabaseScanEventRepository()
    
    await scanEventRepo.record({
      id: crypto.randomUUID(),
      qrCodeId: qrCode?.id || 'unknown',
      scannedAt: new Date(),
      location: {
        source: metadata?.source || 'whatsapp'
      },
      device: {
        platform: metadata?.platform
      },
      result: event.type === 'error' ? 'failure' : 'success',
      errorCode: event.type === 'error' ? event.errorCode : undefined,
      metadata: {
        userId,
        ...metadata
      }
    })

    // Aquí podrías añadir lógica para responder por WhatsApp
    // usando Builderbot o enviar notificaciones

    return NextResponse.json({
      success: true,
      message: 'Evento registrado correctamente'
    })

  } catch (error) {
    console.error('[API/webhook] Error:', error)
    
    return NextResponse.json(
      {
        success: false,
        message: 'Error procesando webhook'
      },
      { status: 500 }
    )
  }
}
