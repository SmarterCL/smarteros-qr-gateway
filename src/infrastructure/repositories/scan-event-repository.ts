import { ScanEvent } from '../../domain/entities'
import { ScanEventRepository } from '../../application/ports'
import { getSupabaseClient } from '../supabase'

/**
 * Implementación del repositorio de eventos de escaneo usando Supabase
 */
export class SupabaseScanEventRepository implements ScanEventRepository {
  private readonly TABLE_NAME = 'scan_events'

  async record(event: ScanEvent): Promise<ScanEvent> {
    const supabase = getSupabaseClient(true)
    
    const { data, error } = await supabase
      .from(this.TABLE_NAME)
      .insert(this.mapToPersistence(event))
      .select()
      .single()

    if (error) throw error

    return this.mapToEntity(data)
  }

  async findByQRCode(qrCodeId: string): Promise<ScanEvent[]> {
    const supabase = getSupabaseClient()
    
    const { data, error } = await supabase
      .from(this.TABLE_NAME)
      .select('*')
      .eq('qr_code_id', qrCodeId)
      .order('scanned_at', { ascending: false })

    if (error) throw error

    return data.map(row => this.mapToEntity(row))
  }

  async findByLocation(source: string, limit = 100): Promise<ScanEvent[]> {
    const supabase = getSupabaseClient()
    
    const { data, error } = await supabase
      .from(this.TABLE_NAME)
      .select('*')
      .eq('location->>source', source)
      .order('scanned_at', { ascending: false })
      .limit(limit)

    if (error) throw error

    return data.map(row => this.mapToEntity(row))
  }

  private mapToEntity(row: Record<string, unknown>): ScanEvent {
    return {
      id: row.id as string,
      qrCodeId: row.qr_code_id as string,
      scannedAt: new Date(row.scanned_at as string),
      location: row.location as ScanEvent['location'],
      device: row.device as ScanEvent['device'],
      result: row.result as ScanEvent['result'],
      errorCode: row.error_code as string | undefined,
      metadata: row.metadata as Record<string, unknown> || {}
    }
  }

  private mapToPersistence(event: ScanEvent): Record<string, unknown> {
    return {
      id: event.id,
      qr_code_id: event.qrCodeId,
      scanned_at: event.scannedAt.toISOString(),
      location: event.location,
      device: event.device,
      result: event.result,
      error_code: event.errorCode,
      metadata: event.metadata
    }
  }
}
