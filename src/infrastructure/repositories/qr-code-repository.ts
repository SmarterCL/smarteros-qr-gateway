import { QRCodeEntity, QRCodeMetadata } from '../../domain/entities'
import { QRCodeRepository } from '../../application/ports'
import { getSupabaseClient } from '../supabase'

/**
 * Implementación del repositorio de QR Codes usando Supabase
 */
export class SupabaseQRCodeRepository implements QRCodeRepository {
  private readonly TABLE_NAME = 'qr_codes'

  async findByCode(code: string): Promise<QRCodeEntity | null> {
    const supabase = getSupabaseClient()
    
    const { data, error } = await supabase
      .from(this.TABLE_NAME)
      .select('*')
      .eq('code', code)
      .single()

    if (error || !data) return null

    return this.mapToEntity(data)
  }

  async findById(id: string): Promise<QRCodeEntity | null> {
    const supabase = getSupabaseClient()
    
    const { data, error } = await supabase
      .from(this.TABLE_NAME)
      .select('*')
      .eq('id', id)
      .single()

    if (error || !data) return null

    return this.mapToEntity(data)
  }

  async create(qrCode: QRCodeEntity): Promise<QRCodeEntity> {
    const supabase = getSupabaseClient(true)
    
    const { data, error } = await supabase
      .from(this.TABLE_NAME)
      .insert(this.mapToPersistence(qrCode))
      .select()
      .single()

    if (error) throw error

    return this.mapToEntity(data)
  }

  async update(id: string, updates: Partial<QRCodeEntity>): Promise<QRCodeEntity> {
    const supabase = getSupabaseClient(true)
    
    const { data, error } = await supabase
      .from(this.TABLE_NAME)
      .update(this.mapToPersistence(updates))
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return this.mapToEntity(data)
  }

  async markAsUsed(id: string): Promise<QRCodeEntity> {
    return this.update(id, {
      status: 'used',
      usedAt: new Date()
    })
  }

  async findByUserId(userId: string): Promise<QRCodeEntity[]> {
    const supabase = getSupabaseClient()
    
    const { data, error } = await supabase
      .from(this.TABLE_NAME)
      .select('*')
      .eq('metadata->>userId', userId)
      .order('created_at', { ascending: false })

    if (error) throw error

    return data.map(row => this.mapToEntity(row))
  }

  private mapToEntity(row: Record<string, unknown>): QRCodeEntity {
    return {
      id: row.id as string,
      code: row.code as string,
      type: row.type as QRCodeEntity['type'],
      status: row.status as QRCodeEntity['status'],
      createdAt: new Date(row.created_at as string),
      expiresAt: row.expires_at ? new Date(row.expires_at as string) : undefined,
      usedAt: row.used_at ? new Date(row.used_at as string) : undefined,
      metadata: row.metadata as QRCodeMetadata || { scanCount: 0 }
    }
  }

  private mapToPersistence(entity: Partial<QRCodeEntity>): Record<string, unknown> {
    const row: Record<string, unknown> = {}
    
    if (entity.code) row.code = entity.code
    if (entity.type) row.type = entity.type
    if (entity.status) row.status = entity.status
    if (entity.expiresAt) row.expires_at = entity.expiresAt.toISOString()
    if (entity.usedAt) row.used_at = entity.usedAt.toISOString()
    if (entity.metadata) row.metadata = entity.metadata

    return row
  }
}
